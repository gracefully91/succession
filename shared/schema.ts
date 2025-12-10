import { z } from "zod";

// Coin types available in the game
export const coinTypes = ["BTC", "ETH", "SOL", "PEPE", "DOGE", "AVAX", "MATIC", "LINK"] as const;
export type CoinType = typeof coinTypes[number];

// Player decision types
export const decisionTypes = ["BUY", "SELL", "NONE"] as const;
export type DecisionType = typeof decisionTypes[number];

// Game states
export const gameStates = ["WAITING", "COUNTDOWN", "PLAYING", "DECISION_TIME", "CALCULATING", "RESULTS"] as const;
export type GameState = typeof gameStates[number];

// Room sizes
export const roomSizes = [2, 4, 8] as const;
export type RoomSize = typeof roomSizes[number];

// Chart data point
export interface ChartDataPoint {
  day: number;
  price: number;
  open: number;
  high: number;
  low: number;
  close: number;
}

// Player schema
export const playerSchema = z.object({
  id: z.string(),
  username: z.string(),
  avatarUrl: z.string().optional(),
  chaebolBalance: z.number().default(0),
  usdcBalance: z.number().default(100),
  isReady: z.boolean().default(false),
  currentDecision: z.enum(decisionTypes).default("NONE"),
  profitPercent: z.number().default(0),
  rank: z.number().optional(),
});

export type Player = z.infer<typeof playerSchema>;
export type InsertPlayer = Omit<Player, "id">;

// Room schema
export const roomSchema = z.object({
  id: z.string(),
  hostId: z.string(),
  players: z.array(playerSchema),
  maxPlayers: z.number(),
  entryFee: z.number().default(0.5),
  state: z.enum(gameStates).default("WAITING"),
  currentRound: z.number().default(0),
  totalRounds: z.number().default(3),
});

export type Room = z.infer<typeof roomSchema>;

// Game round data
export const gameRoundSchema = z.object({
  roundNumber: z.number(),
  coinType: z.enum(coinTypes),
  startDate: z.string(),
  endDate: z.string(),
  chartData: z.array(z.object({
    day: z.number(),
    price: z.number(),
    open: z.number(),
    high: z.number(),
    low: z.number(),
    close: z.number(),
  })),
  revealedDays: z.number().default(0),
  decisionDeadline: z.number().optional(),
  playerDecisions: z.record(z.string(), z.enum(decisionTypes)).default({}),
  playerProfits: z.record(z.string(), z.number()).default({}),
});

export type GameRound = z.infer<typeof gameRoundSchema>;

// Game result for display
export interface GameResult {
  playerId: string;
  username: string;
  avatarUrl?: string;
  decision: DecisionType;
  profitPercent: number;
  rank: number;
  isWinner: boolean;
}

// Coin reveal info
export interface CoinReveal {
  coinType: CoinType;
  startDate: string;
  endDate: string;
  startPrice: number;
  endPrice: number;
  actualChange: number;
}

// WebSocket message types
export type WSMessageType = 
  | "JOIN_ROOM"
  | "LEAVE_ROOM"
  | "PLAYER_READY"
  | "GAME_START"
  | "CHART_UPDATE"
  | "DECISION_TIME"
  | "PLAYER_DECISION"
  | "ROUND_RESULTS"
  | "GAME_END"
  | "ROOM_UPDATE"
  | "ERROR";

export interface WSMessage {
  type: WSMessageType;
  payload: unknown;
  roomId?: string;
  playerId?: string;
}

// Create room request
export const createRoomSchema = z.object({
  hostUsername: z.string().min(1),
  maxPlayers: z.number().refine((val) => [2, 4, 8].includes(val)),
});

export type CreateRoomRequest = z.infer<typeof createRoomSchema>;

// Join room request
export const joinRoomSchema = z.object({
  roomId: z.string(),
  username: z.string().min(1),
});

export type JoinRoomRequest = z.infer<typeof joinRoomSchema>;

// Legacy user types for compatibility
export interface User {
  id: string;
  username: string;
  password: string;
}

export interface InsertUser {
  username: string;
  password: string;
}
