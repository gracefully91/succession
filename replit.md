# Chart Battle - Time-Slip Trading Game

## Overview
A Farcaster mini-app where players compete in fast-paced crypto chart trading battles. Players analyze accelerated historical crypto charts (1 second = 1 day) and make BUY/SELL decisions within 2 seconds. The player with the highest profit wins the prize pool.

## Current State
- MVP Complete: Lobby, multiplayer game, real-time WebSocket sync, results with coin reveal
- Frontend: React + Tailwind + Shadcn UI components
- Backend: Express + WebSocket server for real-time multiplayer
- In-memory storage for game state

## Key Features
1. **Accelerated Chart Playback**: 30 days of historical chart data plays in 30 seconds
2. **2-Second Decision Timer**: Players must choose BUY or SELL within 2 seconds
3. **Multiplayer Rooms**: Support for 2, 4, or 8 player battles
4. **Real-time Sync**: WebSocket-based game synchronization
5. **Coin Reveal**: Mystery chart identity revealed after each round
6. **Mock Token Economy**: 0.5 USDC entry fee → CHAEBOL token conversion

## Project Architecture

### Frontend (`client/src/`)
- `pages/lobby.tsx` - Room creation and joining
- `pages/game.tsx` - Main game screen with chart, timer, decisions
- `components/game/` - Reusable game components
  - `ChartDisplay.tsx` - SVG-based animated chart
  - `DecisionButtons.tsx` - BUY/SELL buttons with timer
  - `GameTimer.tsx` - Countdown display
  - `PlayerCard.tsx` - Player info and ranking
  - `CoinRevealCard.tsx` - Post-game coin identity reveal
  - `ResultsLeaderboard.tsx` - Final rankings
  - `TokenBalance.tsx` - CHAEBOL/USDC balance display
  - `RoomCard.tsx` - Room listing card

### Backend (`server/`)
- `routes.ts` - REST API + WebSocket server
- `storage.ts` - In-memory game state management

### Shared (`shared/`)
- `schema.ts` - TypeScript types and Zod schemas

## API Endpoints
- `GET /api/rooms` - List all waiting rooms
- `GET /api/rooms/:id` - Get room details
- `POST /api/rooms` - Create new room
- `POST /api/rooms/:id/join` - Join existing room
- `POST /api/rooms/:id/start` - Start game (host only)
- `POST /api/rooms/:id/decision` - Submit BUY/SELL decision

## WebSocket Events
- `JOIN_GAME` - Player connects to game room
- `ROOM_UPDATE` - Room state changed
- `GAME_START` - Game countdown begins
- `ROUND_START` - New round with chart data
- `CHART_UPDATE` - New day revealed
- `DECISION_TIME` - 2-second decision window
- `ROUND_RESULTS` - Results with coin reveal
- `PLAYER_DECISION` - Player made choice

## Design System
- Primary: Green (#22c55e) for profit/buy
- Destructive: Red for loss/sell
- Gold: Timer and CHAEBOL token
- Font: Montserrat (bold gaming style)
- Animations: Pulse, slide-up, pop-in, glow

## Running the App
```bash
npm run dev
```
Starts Express server with Vite on port 5000.

## Next Phase Features
- Real Farcaster Frame SDK integration
- On-chain USDC payment
- CHAEBOL token smart contract
- Real historical crypto price data API
- Tournament mode
- Player statistics dashboard
