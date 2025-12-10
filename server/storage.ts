import type { Room, Player, GameRound, ChartDataPoint, CoinType, DecisionType, GameResult, CoinReveal } from "@shared/schema";
import { coinTypes } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  createRoom(hostUsername: string, maxPlayers: number): Promise<{ room: Room; player: Player }>;
  getRoom(id: string): Promise<Room | undefined>;
  getAllRooms(): Promise<Room[]>;
  joinRoom(roomId: string, username: string): Promise<{ room: Room; player: Player }>;
  updateRoom(room: Room): Promise<Room>;
  removePlayerFromRoom(roomId: string, playerId: string): Promise<Room | undefined>;
  startGame(roomId: string): Promise<{ room: Room; round: GameRound }>;
  makeDecision(roomId: string, playerId: string, decision: DecisionType): Promise<void>;
  calculateResults(roomId: string): Promise<{ results: GameResult[]; reveal: CoinReveal }>;
  generateChartData(): ChartDataPoint[];
}

function generateHistoricalChartData(): ChartDataPoint[] {
  const days = 30;
  const data: ChartDataPoint[] = [];
  
  const volatility = 0.02 + Math.random() * 0.06;
  const trend = (Math.random() - 0.5) * 0.01;
  
  let price = 100 + Math.random() * 900;
  
  for (let day = 0; day < days; day++) {
    const change = (Math.random() - 0.5) * 2 * volatility + trend;
    const open = price;
    const close = price * (1 + change);
    const high = Math.max(open, close) * (1 + Math.random() * volatility * 0.5);
    const low = Math.min(open, close) * (1 - Math.random() * volatility * 0.5);
    
    data.push({
      day,
      price: close,
      open,
      high,
      low,
      close,
    });
    
    price = close;
  }
  
  return data;
}

function getRandomCoin(): CoinType {
  const coins = coinTypes;
  return coins[Math.floor(Math.random() * coins.length)];
}

function getRandomDateRange(): { startDate: string; endDate: string } {
  const years = [2020, 2021, 2022, 2023, 2024];
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  
  const year = years[Math.floor(Math.random() * years.length)];
  const startMonth = Math.floor(Math.random() * 12);
  const endMonth = startMonth + 1 > 11 ? 0 : startMonth + 1;
  const endYear = endMonth === 0 ? year + 1 : year;
  
  return {
    startDate: `${months[startMonth]} ${year}`,
    endDate: `${months[endMonth]} ${endYear}`,
  };
}

export class MemStorage implements IStorage {
  private rooms: Map<string, Room>;
  private players: Map<string, Player>;
  private gameRounds: Map<string, GameRound>;

  constructor() {
    this.rooms = new Map();
    this.players = new Map();
    this.gameRounds = new Map();
  }

  async createRoom(hostUsername: string, maxPlayers: number): Promise<{ room: Room; player: Player }> {
    const playerId = randomUUID();
    const roomId = randomUUID().slice(0, 8).toUpperCase();
    
    const player: Player = {
      id: playerId,
      username: hostUsername,
      chaebolBalance: 0.4,
      usdcBalance: 99.5,
      isReady: true,
      currentDecision: "NONE",
      profitPercent: 0,
    };
    
    const room: Room = {
      id: roomId,
      hostId: playerId,
      players: [player],
      maxPlayers,
      entryFee: 0.5,
      state: "WAITING",
      currentRound: 0,
      totalRounds: 1,
    };
    
    this.rooms.set(roomId, room);
    this.players.set(playerId, player);
    
    return { room, player };
  }

  async getRoom(id: string): Promise<Room | undefined> {
    return this.rooms.get(id);
  }

  async getAllRooms(): Promise<Room[]> {
    return Array.from(this.rooms.values()).filter(room => room.state === "WAITING");
  }

  async joinRoom(roomId: string, username: string): Promise<{ room: Room; player: Player }> {
    const room = this.rooms.get(roomId);
    if (!room) {
      throw new Error("Room not found");
    }
    
    if (room.players.length >= room.maxPlayers) {
      throw new Error("Room is full");
    }
    
    if (room.state !== "WAITING") {
      throw new Error("Game already in progress");
    }
    
    const playerId = randomUUID();
    const player: Player = {
      id: playerId,
      username,
      chaebolBalance: 0.4,
      usdcBalance: 99.5,
      isReady: true,
      currentDecision: "NONE",
      profitPercent: 0,
    };
    
    room.players.push(player);
    this.rooms.set(roomId, room);
    this.players.set(playerId, player);
    
    return { room, player };
  }

  async updateRoom(room: Room): Promise<Room> {
    this.rooms.set(room.id, room);
    return room;
  }

  async removePlayerFromRoom(roomId: string, playerId: string): Promise<Room | undefined> {
    const room = this.rooms.get(roomId);
    if (!room) return undefined;
    
    room.players = room.players.filter(p => p.id !== playerId);
    
    if (room.players.length === 0) {
      this.rooms.delete(roomId);
      return undefined;
    }
    
    if (room.hostId === playerId && room.players.length > 0) {
      room.hostId = room.players[0].id;
    }
    
    this.rooms.set(roomId, room);
    return room;
  }

  async startGame(roomId: string): Promise<{ room: Room; round: GameRound }> {
    const room = this.rooms.get(roomId);
    if (!room) {
      throw new Error("Room not found");
    }
    
    if (room.players.length < 2) {
      throw new Error("Need at least 2 players to start");
    }
    
    const chartData = generateHistoricalChartData();
    const { startDate, endDate } = getRandomDateRange();
    const coinType = getRandomCoin();
    
    const round: GameRound = {
      roundNumber: 1,
      coinType,
      startDate,
      endDate,
      chartData,
      revealedDays: 0,
      playerDecisions: {},
      playerProfits: {},
    };
    
    room.state = "PLAYING";
    room.currentRound = 1;
    room.players = room.players.map(p => ({
      ...p,
      currentDecision: "NONE",
      profitPercent: 0,
    }));
    
    this.rooms.set(roomId, room);
    this.gameRounds.set(roomId, round);
    
    return { room, round };
  }

  async makeDecision(roomId: string, playerId: string, decision: DecisionType): Promise<void> {
    const round = this.gameRounds.get(roomId);
    if (!round) {
      throw new Error("Game round not found");
    }
    
    round.playerDecisions[playerId] = decision;
    this.gameRounds.set(roomId, round);
    
    const room = this.rooms.get(roomId);
    if (room) {
      room.players = room.players.map(p => 
        p.id === playerId ? { ...p, currentDecision: decision } : p
      );
      this.rooms.set(roomId, room);
    }
  }

  async calculateResults(roomId: string): Promise<{ results: GameResult[]; reveal: CoinReveal }> {
    const room = this.rooms.get(roomId);
    const round = this.gameRounds.get(roomId);
    
    if (!room || !round) {
      throw new Error("Game not found");
    }
    
    const startPrice = round.chartData[0].close;
    const endPrice = round.chartData[round.chartData.length - 1].close;
    const actualChange = ((endPrice - startPrice) / startPrice) * 100;
    
    const results: GameResult[] = room.players.map(player => {
      const decision = round.playerDecisions[player.id] || "NONE";
      let profitPercent = 0;
      
      if (decision === "BUY") {
        profitPercent = actualChange;
      } else if (decision === "SELL") {
        profitPercent = -actualChange;
      }
      
      return {
        playerId: player.id,
        username: player.username,
        avatarUrl: player.avatarUrl,
        decision,
        profitPercent,
        rank: 0,
        isWinner: false,
      };
    });
    
    results.sort((a, b) => b.profitPercent - a.profitPercent);
    results.forEach((result, index) => {
      result.rank = index + 1;
      result.isWinner = index === 0;
    });
    
    room.state = "RESULTS";
    room.players = room.players.map(p => {
      const result = results.find(r => r.playerId === p.id);
      return {
        ...p,
        profitPercent: result?.profitPercent || 0,
        rank: result?.rank,
      };
    });
    this.rooms.set(roomId, room);
    
    const reveal: CoinReveal = {
      coinType: round.coinType,
      startDate: round.startDate,
      endDate: round.endDate,
      startPrice,
      endPrice,
      actualChange,
    };
    
    return { results, reveal };
  }

  generateChartData(): ChartDataPoint[] {
    return generateHistoricalChartData();
  }
}

export const storage = new MemStorage();
