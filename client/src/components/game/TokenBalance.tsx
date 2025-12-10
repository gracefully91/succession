import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { ArrowLeftRight, Coins, DollarSign } from "lucide-react";

interface TokenBalanceProps {
  chaebolBalance: number;
  usdcBalance?: number;
  showSwap?: boolean;
  onSwap?: () => void;
  compact?: boolean;
}

export function TokenBalance({
  chaebolBalance,
  usdcBalance,
  showSwap = false,
  onSwap,
  compact = false,
}: TokenBalanceProps) {
  if (compact) {
    return (
      <div className="flex items-center gap-2" data-testid="token-balance">
        <div className="flex items-center gap-1 px-2 py-1 rounded-md bg-game-gold/10">
          <Coins className="w-3 h-3 text-game-gold" />
          <span className="text-sm font-bold text-game-gold tabular-nums">
            {chaebolBalance.toFixed(2)}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div
      className="flex items-center gap-4 p-4 rounded-md bg-card border border-card-border"
      data-testid="token-balance"
    >
      <div className="flex-1">
        <div className="flex items-center gap-2 mb-1">
          <div className="w-8 h-8 rounded-full bg-game-gold/20 flex items-center justify-center">
            <Coins className="w-4 h-4 text-game-gold" />
          </div>
          <div>
            <div className="text-xs text-muted-foreground uppercase tracking-wider">
              CHAEBOL
            </div>
            <div className="text-xl font-black text-game-gold tabular-nums">
              {chaebolBalance.toFixed(2)}
            </div>
          </div>
        </div>
      </div>

      {usdcBalance !== undefined && (
        <>
          <div className="w-px h-12 bg-border" />
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                <DollarSign className="w-4 h-4 text-primary" />
              </div>
              <div>
                <div className="text-xs text-muted-foreground uppercase tracking-wider">
                  USDC
                </div>
                <div className="text-xl font-black tabular-nums">
                  {usdcBalance.toFixed(2)}
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {showSwap && (
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              size="icon"
              variant="ghost"
              onClick={onSwap}
              data-testid="button-swap"
            >
              <ArrowLeftRight className="w-4 h-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Swap CHAEBOL to USDC</TooltipContent>
        </Tooltip>
      )}
    </div>
  );
}
