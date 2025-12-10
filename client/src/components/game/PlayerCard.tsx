import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, TrendingDown, Minus, Crown, Medal } from "lucide-react";
import type { Player, DecisionType } from "@shared/schema";

interface PlayerCardProps {
  player: Player;
  rank?: number;
  showDecision?: boolean;
  showProfit?: boolean;
  isCurrentPlayer?: boolean;
  compact?: boolean;
}

export function PlayerCard({
  player,
  rank,
  showDecision = false,
  showProfit = false,
  isCurrentPlayer = false,
  compact = false,
}: PlayerCardProps) {
  const getRankIcon = () => {
    if (!rank) return null;
    if (rank === 1) return <Crown className="w-4 h-4 text-game-gold" />;
    if (rank === 2) return <Medal className="w-4 h-4 text-gray-400" />;
    if (rank === 3) return <Medal className="w-4 h-4 text-amber-600" />;
    return <span className="text-xs font-bold text-muted-foreground">#{rank}</span>;
  };

  const getDecisionIcon = () => {
    if (!showDecision) return null;
    if (player.currentDecision === "BUY") {
      return <TrendingUp className="w-4 h-4 text-game-buy" />;
    }
    if (player.currentDecision === "SELL") {
      return <TrendingDown className="w-4 h-4 text-game-sell" />;
    }
    return <Minus className="w-4 h-4 text-muted-foreground" />;
  };

  const getProfitColor = () => {
    if (player.profitPercent > 0) return "text-game-profit";
    if (player.profitPercent < 0) return "text-game-loss";
    return "text-muted-foreground";
  };

  if (compact) {
    return (
      <div
        className={cn(
          "flex items-center gap-2 px-3 py-2 rounded-md transition-all",
          isCurrentPlayer && "bg-primary/10 ring-1 ring-primary/20"
        )}
        data-testid={`player-card-${player.id}`}
      >
        <div className="flex items-center gap-1 w-6">
          {getRankIcon()}
        </div>
        <Avatar className="h-6 w-6">
          <AvatarImage src={player.avatarUrl} />
          <AvatarFallback className="text-xs">
            {player.username.slice(0, 2).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <span className="text-sm font-medium truncate flex-1">{player.username}</span>
        {showDecision && getDecisionIcon()}
        {showProfit && (
          <span className={cn("text-sm font-bold tabular-nums", getProfitColor())}>
            {player.profitPercent > 0 ? "+" : ""}
            {player.profitPercent.toFixed(1)}%
          </span>
        )}
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex items-center gap-4 p-4 rounded-md bg-card border border-card-border animate-slide-up",
        isCurrentPlayer && "ring-2 ring-primary/30 bg-primary/5"
      )}
      data-testid={`player-card-${player.id}`}
    >
      <div className="flex items-center justify-center w-8">
        {getRankIcon()}
      </div>
      <Avatar className="h-12 w-12">
        <AvatarImage src={player.avatarUrl} />
        <AvatarFallback className="text-lg font-bold">
          {player.username.slice(0, 2).toUpperCase()}
        </AvatarFallback>
      </Avatar>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="font-bold truncate">{player.username}</span>
          {isCurrentPlayer && (
            <Badge variant="secondary" className="text-xs">YOU</Badge>
          )}
        </div>
        {showDecision && player.currentDecision !== "NONE" && (
          <div className="flex items-center gap-1 mt-1">
            {getDecisionIcon()}
            <span className={cn(
              "text-sm font-medium",
              player.currentDecision === "BUY" ? "text-game-buy" : "text-game-sell"
            )}>
              {player.currentDecision === "BUY" ? "Bought" : "Sold"}
            </span>
          </div>
        )}
      </div>
      {showProfit && (
        <div className={cn("text-2xl font-black tabular-nums", getProfitColor())}>
          {player.profitPercent > 0 ? "+" : ""}
          {player.profitPercent.toFixed(1)}%
        </div>
      )}
    </div>
  );
}
