import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Users, DollarSign, Play } from "lucide-react";
import type { Room } from "@shared/schema";

interface RoomCardProps {
  room: Room;
  onJoin?: () => void;
  isJoining?: boolean;
}

export function RoomCard({ room, onJoin, isJoining }: RoomCardProps) {
  const isFull = room.players.length >= room.maxPlayers;
  const isInProgress = room.state !== "WAITING";

  return (
    <div
      className="p-4 rounded-md bg-card border border-card-border hover-elevate transition-all"
      data-testid={`room-card-${room.id}`}
    >
      <div className="flex items-center justify-between gap-4 mb-4">
        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="text-xs font-bold">
            <Users className="w-3 h-3 mr-1" />
            {room.players.length}/{room.maxPlayers}
          </Badge>
          {isInProgress && (
            <Badge variant="outline" className="text-xs">
              In Progress
            </Badge>
          )}
        </div>
        <div className="flex items-center gap-1 text-sm text-muted-foreground">
          <DollarSign className="w-4 h-4" />
          <span className="font-bold">{room.entryFee} USDC</span>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-4 min-h-[48px]">
        {room.players.map((player) => (
          <Avatar key={player.id} className="h-10 w-10 ring-2 ring-card">
            <AvatarImage src={player.avatarUrl} />
            <AvatarFallback className="text-xs font-bold">
              {player.username.slice(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
        ))}
        {Array.from({ length: room.maxPlayers - room.players.length }).map((_, i) => (
          <div
            key={`empty-${i}`}
            className="h-10 w-10 rounded-full border-2 border-dashed border-muted flex items-center justify-center"
          >
            <Users className="w-4 h-4 text-muted-foreground/50" />
          </div>
        ))}
      </div>

      <Button
        onClick={onJoin}
        disabled={isFull || isInProgress || isJoining}
        className="w-full gap-2"
        data-testid={`button-join-room-${room.id}`}
      >
        {isJoining ? (
          "Joining..."
        ) : isFull ? (
          "Room Full"
        ) : isInProgress ? (
          "In Progress"
        ) : (
          <>
            <Play className="w-4 h-4" />
            Join Game
          </>
        )}
      </Button>
    </div>
  );
}
