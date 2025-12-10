import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TokenBalance } from "@/components/game/TokenBalance";
import { RoomCard } from "@/components/game/RoomCard";
import { useGame } from "@/lib/gameContext";
import { Users, Plus, Zap, Trophy, TrendingUp, Flame, DollarSign } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Room, RoomSize } from "@shared/schema";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

const roomSizes: RoomSize[] = [2, 4, 8];

export default function LobbyPage() {
  const [, setLocation] = useLocation();
  const [username, setUsername] = useState("");
  const [selectedSize, setSelectedSize] = useState<RoomSize>(2);
  const [isCreating, setIsCreating] = useState(false);
  const { player, setPlayer, connect, isConnected, sendMessage } = useGame();
  const { toast } = useToast();

  const { data: rooms = [], isLoading: isLoadingRooms } = useQuery<Room[]>({
    queryKey: ["/api/rooms"],
    refetchInterval: 3000,
  });

  const createRoomMutation = useMutation({
    mutationFn: async (data: { hostUsername: string; maxPlayers: number }) => {
      const res = await apiRequest("POST", "/api/rooms", data);
      return res.json();
    },
    onSuccess: (data: { room: Room; player: { id: string; username: string } }) => {
      setPlayer({
        id: data.player.id,
        username: data.player.username,
        chaebolBalance: 0.4,
        usdcBalance: 99.5,
        isReady: true,
        currentDecision: "NONE",
        profitPercent: 0,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/rooms"] });
      setLocation(`/game/${data.room.id}`);
    },
    onError: (error) => {
      toast({
        title: "Failed to create room",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const joinRoomMutation = useMutation({
    mutationFn: async (data: { roomId: string; username: string }) => {
      const res = await apiRequest("POST", `/api/rooms/${data.roomId}/join`, { username: data.username });
      return res.json();
    },
    onSuccess: (data: { room: Room; player: { id: string; username: string } }, variables) => {
      setPlayer({
        id: data.player.id,
        username: data.player.username,
        chaebolBalance: 0.4,
        usdcBalance: 99.5,
        isReady: true,
        currentDecision: "NONE",
        profitPercent: 0,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/rooms"] });
      setLocation(`/game/${variables.roomId}`);
    },
    onError: (error) => {
      toast({
        title: "Failed to join room",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  useEffect(() => {
    connect();
  }, [connect]);

  const handleCreateRoom = () => {
    if (!username.trim()) {
      toast({
        title: "Username required",
        description: "Please enter a username to create a room",
        variant: "destructive",
      });
      return;
    }
    createRoomMutation.mutate({
      hostUsername: username.trim(),
      maxPlayers: selectedSize,
    });
  };

  const handleJoinRoom = (roomId: string) => {
    if (!username.trim()) {
      toast({
        title: "Username required",
        description: "Please enter a username to join a room",
        variant: "destructive",
      });
      return;
    }
    joinRoomMutation.mutate({
      roomId,
      username: username.trim(),
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <header className="text-center mb-8 animate-slide-up">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Flame className="w-8 h-8 text-game-loss" />
            <h1 className="text-4xl md:text-5xl font-black tracking-tight">
              CHART BATTLE
            </h1>
            <Flame className="w-8 h-8 text-game-loss" />
          </div>
          <p className="text-lg text-muted-foreground font-medium">
            Time-Slip Trading Battle
          </p>
          <div className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-game-gold/10 border border-game-gold/20">
            <Zap className="w-4 h-4 text-game-gold" />
            <span className="text-sm font-bold text-game-gold">
              1 second = 1 day of chart
            </span>
          </div>
        </header>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="space-y-6 animate-slide-up" style={{ animationDelay: "100ms" }}>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between gap-4 pb-2">
                <CardTitle className="text-lg font-bold">Create Game</CardTitle>
                <Badge variant="secondary" className="gap-1">
                  <DollarSign className="w-3 h-3" />
                  0.5 USDC Entry
                </Badge>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm text-muted-foreground mb-2 block">
                    Your Name
                  </label>
                  <Input
                    placeholder="Enter username..."
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="text-lg"
                    data-testid="input-username"
                  />
                </div>

                <div>
                  <label className="text-sm text-muted-foreground mb-2 block">
                    Players
                  </label>
                  <div className="flex gap-2">
                    {roomSizes.map((size) => (
                      <Button
                        key={size}
                        variant={selectedSize === size ? "default" : "outline"}
                        className={cn(
                          "flex-1 gap-1",
                          selectedSize === size && "ring-2 ring-primary/30"
                        )}
                        onClick={() => setSelectedSize(size)}
                        data-testid={`button-size-${size}`}
                      >
                        <Users className="w-4 h-4" />
                        {size}
                      </Button>
                    ))}
                  </div>
                </div>

                <Button
                  onClick={handleCreateRoom}
                  disabled={createRoomMutation.isPending || !username.trim()}
                  className="w-full h-14 text-lg font-bold gap-2"
                  data-testid="button-create-room"
                >
                  {createRoomMutation.isPending ? (
                    "Creating..."
                  ) : (
                    <>
                      <Plus className="w-5 h-5" />
                      Create Battle Room
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-full bg-game-gold/20 flex items-center justify-center flex-shrink-0">
                    <Trophy className="w-6 h-6 text-game-gold" />
                  </div>
                  <div>
                    <h3 className="font-bold mb-1">Winner Takes All</h3>
                    <p className="text-sm text-muted-foreground">
                      The player with the highest profit wins 80% of the prize pool.
                      0.5 USDC entry converts to CHAEBOL tokens automatically.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                    <TrendingUp className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-bold mb-1">How to Play</h3>
                    <p className="text-sm text-muted-foreground">
                      Watch the mystery chart unfold. When it pauses, you have 2 seconds to decide: 
                      BUY or SELL. After 30 days pass, the coin identity is revealed and profits are calculated.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-4 animate-slide-up" style={{ animationDelay: "200ms" }}>
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <Users className="w-5 h-5" />
                Open Rooms
              </h2>
              {isConnected && (
                <Badge variant="outline" className="text-xs text-game-profit border-game-profit/30">
                  Live
                </Badge>
              )}
            </div>

            {isLoadingRooms ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="h-32 rounded-md bg-card border border-card-border animate-pulse"
                  />
                ))}
              </div>
            ) : rooms.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <Users className="w-12 h-12 text-muted-foreground/50 mx-auto mb-4" />
                  <p className="text-muted-foreground">
                    No open rooms yet. Create one to start!
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {rooms.map((room) => (
                  <RoomCard
                    key={room.id}
                    room={room}
                    onJoin={() => handleJoinRoom(room.id)}
                    isJoining={joinRoomMutation.isPending}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        <footer className="mt-12 text-center text-sm text-muted-foreground animate-slide-up" style={{ animationDelay: "300ms" }}>
          <p className="font-medium">
            Skill-based trading game. No luck, no gambling.
          </p>
          <p className="mt-1 opacity-70">
            Chart patterns from real historical data.
          </p>
        </footer>
      </div>
    </div>
  );
}
