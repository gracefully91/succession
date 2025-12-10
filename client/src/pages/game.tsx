import { useEffect, useState, useCallback, useRef } from "react";
import { useParams, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { GameTimer } from "@/components/game/GameTimer";
import { ChartDisplay } from "@/components/game/ChartDisplay";
import { DecisionButtons } from "@/components/game/DecisionButtons";
import { PlayerCard } from "@/components/game/PlayerCard";
import { TokenBalance } from "@/components/game/TokenBalance";
import { CoinRevealCard } from "@/components/game/CoinRevealCard";
import { ResultsLeaderboard } from "@/components/game/ResultsLeaderboard";
import { useGame } from "@/lib/gameContext";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { Users, Clock, ArrowLeft, Play, Loader2 } from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Room, GameRound, DecisionType, GameResult, CoinReveal, ChartDataPoint, Player } from "@shared/schema";

export default function GamePage() {
  const { id: roomId } = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const {
    player,
    setPlayer,
    gameState,
    setGameState,
    setRoom,
    room,
    currentRound,
    setCurrentRound,
    timer,
    setTimer,
    results,
    setResults,
    coinReveal,
    setCoinReveal,
    connect,
    isConnected,
    sendMessage,
  } = useGame();

  const [revealedDays, setRevealedDays] = useState(0);
  const [isDecisionTime, setIsDecisionTime] = useState(false);
  const [decisionTimer, setDecisionTimer] = useState(2);
  const [playerDecision, setPlayerDecision] = useState<DecisionType>("NONE");
  const [countdown, setCountdown] = useState(3);
  const chartIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const wsRef = useRef<WebSocket | null>(null);

  const { data: roomData, isLoading: isLoadingRoom } = useQuery<Room>({
    queryKey: ["/api/rooms", roomId],
    enabled: !!roomId,
    refetchInterval: gameState === "WAITING" ? 2000 : false,
  });

  useEffect(() => {
    if (roomData) {
      setRoom(roomData);
      if (roomData.state !== "WAITING" && gameState === "WAITING") {
        setGameState(roomData.state);
      }
    }
  }, [roomData, setRoom, gameState, setGameState]);

  useEffect(() => {
    if (!roomId) return;
    
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    const ws = new WebSocket(wsUrl);
    
    ws.onopen = () => {
      ws.send(JSON.stringify({ type: "JOIN_GAME", payload: { roomId, playerId: player?.id } }));
    };
    
    ws.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data);
        handleWSMessage(message);
      } catch (e) {
        console.error("Failed to parse WS message:", e);
      }
    };
    
    ws.onerror = (error) => {
      console.error("WebSocket error:", error);
    };
    
    wsRef.current = ws;
    
    return () => {
      ws.close();
    };
  }, [roomId, player?.id]);

  const handleWSMessage = useCallback((message: { type: string; payload: unknown }) => {
    switch (message.type) {
      case "ROOM_UPDATE":
        setRoom(message.payload as Room);
        break;
      case "GAME_START":
        setGameState("COUNTDOWN");
        setCountdown(3);
        break;
      case "ROUND_START":
        const roundData = message.payload as { round: GameRound };
        setCurrentRound(roundData.round);
        setRevealedDays(0);
        setPlayerDecision("NONE");
        setGameState("PLAYING");
        break;
      case "CHART_UPDATE":
        const chartUpdate = message.payload as { revealedDays: number };
        setRevealedDays(chartUpdate.revealedDays);
        break;
      case "DECISION_TIME":
        setIsDecisionTime(true);
        setDecisionTimer(2);
        setGameState("DECISION_TIME");
        break;
      case "ROUND_RESULTS":
        const resultPayload = message.payload as { results: GameResult[]; reveal: CoinReveal };
        setResults(resultPayload.results);
        setCoinReveal(resultPayload.reveal);
        setIsDecisionTime(false);
        setGameState("RESULTS");
        break;
      case "PLAYER_UPDATE":
        if (player && message.payload) {
          const updated = message.payload as Player;
          if (updated.id === player.id) {
            setPlayer(updated);
          }
        }
        break;
    }
  }, [setRoom, setGameState, setCurrentRound, setResults, setCoinReveal, player, setPlayer]);

  const startGameMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", `/api/rooms/${roomId}/start`, {});
      return res.json();
    },
    onSuccess: () => {
      setGameState("COUNTDOWN");
      setCountdown(3);
    },
    onError: (error) => {
      toast({
        title: "Failed to start game",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const makeDecisionMutation = useMutation({
    mutationFn: async (decision: DecisionType) => {
      const res = await apiRequest("POST", `/api/rooms/${roomId}/decision`, {
        playerId: player?.id,
        decision,
      });
      return res.json();
    },
    onError: (error) => {
      toast({
        title: "Failed to submit decision",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleDecision = (decision: DecisionType) => {
    setPlayerDecision(decision);
    makeDecisionMutation.mutate(decision);
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type: "PLAYER_DECISION",
        payload: { roomId, playerId: player?.id, decision },
      }));
    }
  };

  const handleStartGame = () => {
    startGameMutation.mutate();
  };

  const handleRematch = () => {
    setGameState("WAITING");
    setRevealedDays(0);
    setPlayerDecision("NONE");
    setResults([]);
    setCoinReveal(null);
    queryClient.invalidateQueries({ queryKey: ["/api/rooms", roomId] });
  };

  const handleShare = () => {
    const text = `I just played Chart Battle! ${
      results.find((r) => r.playerId === player?.id)?.profitPercent.toFixed(1)
    }% profit. Can you beat me?`;
    if (navigator.share) {
      navigator.share({ title: "Chart Battle Results", text });
    } else {
      navigator.clipboard.writeText(text);
      toast({ title: "Copied to clipboard!" });
    }
  };

  useEffect(() => {
    if (gameState === "COUNTDOWN" && countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [gameState, countdown]);

  useEffect(() => {
    if (isDecisionTime && decisionTimer > 0) {
      const timer = setTimeout(() => setDecisionTimer(decisionTimer - 1), 1000);
      return () => clearTimeout(timer);
    } else if (isDecisionTime && decisionTimer === 0 && playerDecision === "NONE") {
      handleDecision("NONE");
    }
  }, [isDecisionTime, decisionTimer, playerDecision]);

  if (isLoadingRoom) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading game...</p>
        </div>
      </div>
    );
  }

  if (!roomData && !room) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card>
          <CardContent className="p-8 text-center">
            <p className="text-lg mb-4">Room not found</p>
            <Button onClick={() => setLocation("/")} data-testid="button-back-lobby">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Lobby
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const displayRoom = room || roomData;
  const isHost = displayRoom?.hostId === player?.id;
  const canStart = displayRoom && displayRoom.players.length >= 2 && isHost && gameState === "WAITING";

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="flex items-center justify-between gap-4 p-4 border-b">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setLocation("/")}
          data-testid="button-back"
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="gap-1">
            <Users className="w-3 h-3" />
            {displayRoom?.players.length}/{displayRoom?.maxPlayers}
          </Badge>
          {player && <TokenBalance chaebolBalance={player.chaebolBalance} compact />}
        </div>
      </header>

      <main className="flex-1 flex flex-col overflow-hidden">
        {gameState === "WAITING" && displayRoom && (
          <div className="flex-1 p-4 flex flex-col">
            <div className="flex-1 flex flex-col items-center justify-center max-w-md mx-auto w-full">
              <h2 className="text-2xl font-bold mb-6 text-center">Waiting for Players</h2>
              
              <div className="w-full space-y-2 mb-6">
                {displayRoom.players.map((p, index) => (
                  <div
                    key={p.id}
                    className="animate-slide-up"
                    style={{ animationDelay: `${index * 50}ms` }}
                  >
                    <PlayerCard
                      player={p}
                      isCurrentPlayer={p.id === player?.id}
                      compact
                    />
                  </div>
                ))}
                {Array.from({ length: displayRoom.maxPlayers - displayRoom.players.length }).map((_, i) => (
                  <div
                    key={`empty-${i}`}
                    className="flex items-center gap-2 px-3 py-2 rounded-md border-2 border-dashed border-muted"
                  >
                    <div className="w-6 h-6 rounded-full bg-muted" />
                    <span className="text-sm text-muted-foreground">Waiting...</span>
                  </div>
                ))}
              </div>

              {canStart ? (
                <Button
                  onClick={handleStartGame}
                  disabled={startGameMutation.isPending}
                  className="w-full h-14 text-lg font-bold gap-2"
                  data-testid="button-start-game"
                >
                  {startGameMutation.isPending ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Starting...
                    </>
                  ) : (
                    <>
                      <Play className="w-5 h-5" />
                      Start Game
                    </>
                  )}
                </Button>
              ) : isHost ? (
                <p className="text-sm text-muted-foreground text-center">
                  Need at least 2 players to start
                </p>
              ) : (
                <p className="text-sm text-muted-foreground text-center">
                  Waiting for host to start the game...
                </p>
              )}
            </div>
          </div>
        )}

        {gameState === "COUNTDOWN" && (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center animate-countdown" key={countdown}>
              <div
                className="text-9xl font-black text-game-timer"
                style={{
                  textShadow: "0 0 60px hsl(var(--game-timer) / 0.6)",
                }}
              >
                {countdown > 0 ? countdown : "GO!"}
              </div>
              <p className="text-xl text-muted-foreground mt-4">
                Get ready to analyze the chart!
              </p>
            </div>
          </div>
        )}

        {(gameState === "PLAYING" || gameState === "DECISION_TIME") && currentRound && (
          <div className="flex-1 flex flex-col">
            <div className="p-4 border-b">
              {isDecisionTime ? (
                <GameTimer
                  seconds={decisionTimer}
                  maxSeconds={2}
                  label="Make Your Decision!"
                  urgent
                />
              ) : (
                <div className="flex items-center justify-center gap-2 text-muted-foreground">
                  <Clock className="w-4 h-4" />
                  <span className="text-sm">
                    Day {revealedDays} of {currentRound.chartData.length}
                  </span>
                </div>
              )}
            </div>

            <div className="flex-1 relative">
              <ChartDisplay
                data={currentRound.chartData}
                revealedDays={revealedDays}
                isAnimating={gameState === "PLAYING"}
                className="h-full"
              />
            </div>

            {displayRoom && (
              <div className="p-2 border-t overflow-x-auto">
                <div className="flex gap-2 min-w-max">
                  {displayRoom.players.map((p) => (
                    <PlayerCard
                      key={p.id}
                      player={p}
                      isCurrentPlayer={p.id === player?.id}
                      showDecision={isDecisionTime}
                      compact
                    />
                  ))}
                </div>
              </div>
            )}

            <div className="border-t">
              <DecisionButtons
                onDecision={handleDecision}
                disabled={!isDecisionTime || playerDecision !== "NONE"}
                timeRemaining={decisionTimer}
                currentDecision={playerDecision}
              />
            </div>
          </div>
        )}

        {gameState === "RESULTS" && (
          <div className="flex-1 p-4 overflow-y-auto">
            <div className="max-w-md mx-auto space-y-6">
              {coinReveal && <CoinRevealCard reveal={coinReveal} />}
              
              <ResultsLeaderboard
                results={results}
                currentPlayerId={player?.id}
                onShare={handleShare}
                onRematch={handleRematch}
              />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
