import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { TrendingUp, TrendingDown } from "lucide-react";
import type { DecisionType } from "@shared/schema";

interface DecisionButtonsProps {
  onDecision: (decision: DecisionType) => void;
  disabled?: boolean;
  timeRemaining?: number;
  currentDecision?: DecisionType;
}

export function DecisionButtons({
  onDecision,
  disabled = false,
  timeRemaining,
  currentDecision = "NONE",
}: DecisionButtonsProps) {
  const [selected, setSelected] = useState<DecisionType>(currentDecision);
  const isUrgent = timeRemaining !== undefined && timeRemaining <= 3;

  useEffect(() => {
    setSelected(currentDecision);
  }, [currentDecision]);

  const handleDecision = (decision: DecisionType) => {
    if (disabled || selected !== "NONE") return;
    setSelected(decision);
    onDecision(decision);
  };

  return (
    <div
      className={cn(
        "flex gap-4 p-4 w-full",
        isUrgent && selected === "NONE" && "animate-pulse-urgent"
      )}
      data-testid="decision-buttons"
    >
      <Button
        onClick={() => handleDecision("BUY")}
        disabled={disabled || selected !== "NONE"}
        className={cn(
          "flex-1 h-16 text-lg font-bold gap-2 transition-all duration-200",
          selected === "BUY"
            ? "bg-game-buy text-white ring-4 ring-game-buy/30 scale-105"
            : selected !== "NONE"
            ? "opacity-40"
            : "bg-game-buy/20 text-game-buy border-2 border-game-buy/40"
        )}
        variant={selected === "BUY" ? "default" : "outline"}
        data-testid="button-buy"
      >
        <TrendingUp className="w-6 h-6" />
        <span className="hidden sm:inline">BUY</span>
        <span className="sm:hidden">BUY</span>
      </Button>

      <Button
        onClick={() => handleDecision("SELL")}
        disabled={disabled || selected !== "NONE"}
        className={cn(
          "flex-1 h-16 text-lg font-bold gap-2 transition-all duration-200",
          selected === "SELL"
            ? "bg-game-sell text-white ring-4 ring-game-sell/30 scale-105"
            : selected !== "NONE"
            ? "opacity-40"
            : "bg-game-sell/20 text-game-sell border-2 border-game-sell/40"
        )}
        variant={selected === "SELL" ? "default" : "outline"}
        data-testid="button-sell"
      >
        <TrendingDown className="w-6 h-6" />
        <span className="hidden sm:inline">SELL</span>
        <span className="sm:hidden">SELL</span>
      </Button>
    </div>
  );
}
