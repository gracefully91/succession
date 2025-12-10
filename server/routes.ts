import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { createRoomSchema, joinRoomSchema } from "@shared/schema";
import type { Room, GameRound, DecisionType } from "@shared/schema";

interface GameSession {
  roomId: string;
  playerId: string;
  ws: WebSocket;
}

const sessions: Map<WebSocket, GameSession> = new Map();
const roomConnections: Map<string, Set<WebSocket>> = new Map();

function broadcastToRoom(roomId: string, message: object, excludeWs?: WebSocket) {
  const connections = roomConnections.get(roomId);
  if (!connections) return;
  
  const data = JSON.stringify(message);
  connections.forEach((ws) => {
    if (ws !== excludeWs && ws.readyState === WebSocket.OPEN) {
      ws.send(data);
    }
  });
}

function sendToClient(ws: WebSocket, message: object) {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(message));
  }
}

async function runGameLoop(roomId: string) {
  const room = await storage.getRoom(roomId);
  if (!room) return;
  
  const { round } = await storage.startGame(roomId);
  
  broadcastToRoom(roomId, { type: "GAME_START", payload: {} });
  
  await new Promise((resolve) => setTimeout(resolve, 3000));
  
  broadcastToRoom(roomId, { type: "ROUND_START", payload: { round } });
  
  for (let day = 1; day <= round.chartData.length; day++) {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    
    broadcastToRoom(roomId, {
      type: "CHART_UPDATE",
      payload: { revealedDays: day },
    });
  }
  
  broadcastToRoom(roomId, { type: "DECISION_TIME", payload: {} });
  
  await new Promise((resolve) => setTimeout(resolve, 2500));
  
  const { results, reveal } = await storage.calculateResults(roomId);
  
  broadcastToRoom(roomId, {
    type: "ROUND_RESULTS",
    payload: { results, reveal },
  });
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  const wss = new WebSocketServer({ server: httpServer, path: "/ws" });

  wss.on("connection", (ws) => {
    console.log("WebSocket client connected");

    ws.on("message", async (data) => {
      try {
        const message = JSON.parse(data.toString());
        const { type, payload, roomId, playerId } = message;

        switch (type) {
          case "JOIN_GAME": {
            const session: GameSession = {
              roomId: payload.roomId,
              playerId: payload.playerId,
              ws,
            };
            sessions.set(ws, session);
            
            if (!roomConnections.has(payload.roomId)) {
              roomConnections.set(payload.roomId, new Set());
            }
            roomConnections.get(payload.roomId)!.add(ws);
            
            const room = await storage.getRoom(payload.roomId);
            if (room) {
              sendToClient(ws, { type: "ROOM_UPDATE", payload: room });
            }
            break;
          }

          case "PLAYER_DECISION": {
            await storage.makeDecision(payload.roomId, payload.playerId, payload.decision as DecisionType);
            
            const room = await storage.getRoom(payload.roomId);
            if (room) {
              broadcastToRoom(payload.roomId, { type: "ROOM_UPDATE", payload: room });
            }
            break;
          }

          case "LEAVE_ROOM": {
            const session = sessions.get(ws);
            if (session) {
              const updatedRoom = await storage.removePlayerFromRoom(session.roomId, session.playerId);
              if (updatedRoom) {
                broadcastToRoom(session.roomId, { type: "ROOM_UPDATE", payload: updatedRoom });
              }
              roomConnections.get(session.roomId)?.delete(ws);
              sessions.delete(ws);
            }
            break;
          }
        }
      } catch (error) {
        console.error("WebSocket message error:", error);
        sendToClient(ws, { type: "ERROR", payload: { message: "Invalid message format" } });
      }
    });

    ws.on("close", async () => {
      const session = sessions.get(ws);
      if (session) {
        roomConnections.get(session.roomId)?.delete(ws);
        sessions.delete(ws);
      }
      console.log("WebSocket client disconnected");
    });

    ws.on("error", (error) => {
      console.error("WebSocket error:", error);
    });
  });

  app.get("/api/rooms", async (req, res) => {
    try {
      const rooms = await storage.getAllRooms();
      res.json(rooms);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch rooms" });
    }
  });

  app.get("/api/rooms/:id", async (req, res) => {
    try {
      const room = await storage.getRoom(req.params.id);
      if (!room) {
        return res.status(404).json({ error: "Room not found" });
      }
      res.json(room);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch room" });
    }
  });

  app.post("/api/rooms", async (req, res) => {
    try {
      const data = createRoomSchema.parse(req.body);
      const { room, player } = await storage.createRoom(data.hostUsername, data.maxPlayers);
      res.json({ room, player: { id: player.id, username: player.username } });
    } catch (error) {
      console.error("Create room error:", error);
      res.status(400).json({ error: "Failed to create room" });
    }
  });

  app.post("/api/rooms/:id/join", async (req, res) => {
    try {
      const { username } = req.body;
      if (!username) {
        return res.status(400).json({ error: "Username required" });
      }
      
      const { room, player } = await storage.joinRoom(req.params.id, username);
      
      broadcastToRoom(room.id, { type: "ROOM_UPDATE", payload: room });
      
      res.json({ room, player: { id: player.id, username: player.username } });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Failed to join room";
      res.status(400).json({ error: message });
    }
  });

  app.post("/api/rooms/:id/start", async (req, res) => {
    try {
      const room = await storage.getRoom(req.params.id);
      if (!room) {
        return res.status(404).json({ error: "Room not found" });
      }
      
      if (room.players.length < 2) {
        return res.status(400).json({ error: "Need at least 2 players" });
      }
      
      runGameLoop(req.params.id);
      
      res.json({ success: true });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Failed to start game";
      res.status(400).json({ error: message });
    }
  });

  app.post("/api/rooms/:id/decision", async (req, res) => {
    try {
      const { playerId, decision } = req.body;
      if (!playerId || !decision) {
        return res.status(400).json({ error: "Player ID and decision required" });
      }
      
      await storage.makeDecision(req.params.id, playerId, decision as DecisionType);
      
      const room = await storage.getRoom(req.params.id);
      if (room) {
        broadcastToRoom(room.id, { type: "ROOM_UPDATE", payload: room });
      }
      
      res.json({ success: true });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Failed to make decision";
      res.status(400).json({ error: message });
    }
  });

  return httpServer;
}
