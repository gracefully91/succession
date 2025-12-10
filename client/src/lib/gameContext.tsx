import { createContext, useContext, useState, useCallback, useEffect, useRef } from "react";
import type { Player, Room, GameRound, DecisionType, GameState, CoinReveal, GameResult } from "@shared/schema";

interface GameContextType {
  player: Player | null;
  room: Room | null;
  currentRound: GameRound | null;
  gameState: GameState;
  timer: number;
  isConnected: boolean;
  results: GameResult[];
  coinReveal: CoinReveal | null;
  
  setPlayer: (player: Player | null) => void;
  setRoom: (room: Room | null) => void;
  setCurrentRound: (round: GameRound | null) => void;
  setGameState: (state: GameState) => void;
  setTimer: (time: number) => void;
  setResults: (results: GameResult[]) => void;
  setCoinReveal: (reveal: CoinReveal | null) => void;
  
  sendMessage: (type: string, payload: unknown) => void;
  connect: () => void;
  disconnect: () => void;
}

const GameContext = createContext<GameContextType | null>(null);

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [player, setPlayer] = useState<Player | null>(null);
  const [room, setRoom] = useState<Room | null>(null);
  const [currentRound, setCurrentRound] = useState<GameRound | null>(null);
  const [gameState, setGameState] = useState<GameState>("WAITING");
  const [timer, setTimer] = useState<number>(0);
  const [isConnected, setIsConnected] = useState(false);
  const [results, setResults] = useState<GameResult[]>([]);
  const [coinReveal, setCoinReveal] = useState<CoinReveal | null>(null);
  
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const connect = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) return;
    
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    
    const ws = new WebSocket(wsUrl);
    
    ws.onopen = () => {
      setIsConnected(true);
      console.log("WebSocket connected");
    };
    
    ws.onclose = () => {
      setIsConnected(false);
      console.log("WebSocket disconnected");
      reconnectTimeoutRef.current = setTimeout(() => {
        connect();
      }, 3000);
    };
    
    ws.onerror = (error) => {
      console.error("WebSocket error:", error);
    };
    
    ws.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data);
        handleMessage(message);
      } catch (e) {
        console.error("Failed to parse message:", e);
      }
    };
    
    wsRef.current = ws;
  }, []);

  const disconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
    }
    wsRef.current?.close();
    wsRef.current = null;
  }, []);

  const sendMessage = useCallback((type: string, payload: unknown) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type, payload, playerId: player?.id, roomId: room?.id }));
    }
  }, [player?.id, room?.id]);

  const handleMessage = useCallback((message: { type: string; payload: unknown }) => {
    switch (message.type) {
      case "ROOM_UPDATE":
        setRoom(message.payload as Room);
        break;
      case "PLAYER_UPDATE":
        setPlayer(message.payload as Player);
        break;
      case "GAME_START":
        setGameState("COUNTDOWN");
        break;
      case "CHART_UPDATE":
        setCurrentRound(message.payload as GameRound);
        setGameState("PLAYING");
        break;
      case "DECISION_TIME":
        setGameState("DECISION_TIME");
        setTimer(2);
        break;
      case "ROUND_RESULTS":
        const resultPayload = message.payload as { results: GameResult[]; reveal: CoinReveal };
        setResults(resultPayload.results);
        setCoinReveal(resultPayload.reveal);
        setGameState("RESULTS");
        break;
      case "GAME_END":
        setGameState("RESULTS");
        break;
      case "ERROR":
        console.error("Game error:", message.payload);
        break;
    }
  }, []);

  useEffect(() => {
    return () => {
      disconnect();
    };
  }, [disconnect]);

  return (
    <GameContext.Provider
      value={{
        player,
        room,
        currentRound,
        gameState,
        timer,
        isConnected,
        results,
        coinReveal,
        setPlayer,
        setRoom,
        setCurrentRound,
        setGameState,
        setTimer,
        setResults,
        setCoinReveal,
        sendMessage,
        connect,
        disconnect,
      }}
    >
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error("useGame must be used within a GameProvider");
  }
  return context;
}
