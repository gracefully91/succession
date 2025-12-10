import { cn } from "@/lib/utils";
import { PlayerCard } from "./PlayerCard";
import { Crown, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { GameResult, Player } from "@shared/schema";

interface ResultsLeaderboardProps {
  results: GameResult[];
  currentPlayerId?: string;
  onShare?: () => void;
  onRematch?: () => void;
}

export function ResultsLeaderboard({
  results,
  currentPlayerId,
  onShare,
  onRematch,
}: ResultsLeaderboardProps) {
  const sortedResults = [...results].sort((a, b) => a.rank - b.rank);
  const winner = sortedResults[0];
  const currentPlayerResult = results.find((r) => r.playerId === currentPlayerId);

  return (
    <div className="flex flex-col gap-6" data-testid="results-leaderboard">
      {winner && (
        <div className="text-center animate-pop-in">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Crown className="w-8 h-8 text-game-gold animate-glow" />
            <span className="text-2xl font-black text-game-gold">WINNER</span>
            <Crown className="w-8 h-8 text-game-gold animate-glow" />
          </div>
          <div className="text-4xl font-black mb-1">{winner.username}</div>
          <div
            className={cn(
              "text-5xl font-black tabular-nums",
              winner.profitPercent >= 0 ? "text-game-profit" : "text-game-loss"
            )}
            style={{
              textShadow: winner.profitPercent >= 0
                ? "0 0 40px hsl(var(--game-profit) / 0.5)"
                : "0 0 40px hsl(var(--game-loss) / 0.5)",
            }}
          >
            {winner.profitPercent >= 0 ? "+" : ""}{winner.profitPercent.toFixed(2)}%
          </div>
        </div>
      )}

      <div className="space-y-2">
        {sortedResults.map((result, index) => (
          <div
            key={result.playerId}
            className="animate-slide-up"
            style={{ animationDelay: `${index * 100}ms` }}
          >
            <PlayerCard
              player={{
                id: result.playerId,
                username: result.username,
                avatarUrl: result.avatarUrl,
                currentDecision: result.decision,
                profitPercent: result.profitPercent,
                rank: result.rank,
                isReady: true,
                chaebolBalance: 0,
                usdcBalance: 0,
              }}
              rank={result.rank}
              showDecision
              showProfit
              isCurrentPlayer={result.playerId === currentPlayerId}
            />
          </div>
        ))}
      </div>

      {currentPlayerResult && (
        <div className="p-4 rounded-md bg-card border border-card-border text-center animate-slide-up">
          <div className="text-sm text-muted-foreground mb-1">Your Result</div>
          <div className="text-lg font-bold">
            Rank #{currentPlayerResult.rank} of {results.length}
          </div>
          <div
            className={cn(
              "text-3xl font-black tabular-nums mt-1",
              currentPlayerResult.profitPercent >= 0 ? "text-game-profit" : "text-game-loss"
            )}
          >
            {currentPlayerResult.profitPercent >= 0 ? "+" : ""}
            {currentPlayerResult.profitPercent.toFixed(2)}%
          </div>
          {currentPlayerResult.isWinner && (
            <div className="mt-2 text-game-gold font-bold">
              You won the prize pool!
            </div>
          )}
        </div>
      )}

      <div className="flex gap-4">
        <Button
          onClick={onShare}
          variant="outline"
          className="flex-1 gap-2"
          data-testid="button-share"
        >
          <Share2 className="w-4 h-4" />
          Share Result
        </Button>
        <Button
          onClick={onRematch}
          className="flex-1"
          data-testid="button-rematch"
        >
          Play Again
        </Button>
      </div>
    </div>
  );
}
