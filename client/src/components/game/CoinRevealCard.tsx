import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Calendar, TrendingUp, TrendingDown } from "lucide-react";
import type { CoinReveal, CoinType } from "@shared/schema";

interface CoinRevealCardProps {
  reveal: CoinReveal;
  className?: string;
}

const coinLogos: Record<CoinType, { color: string; symbol: string }> = {
  BTC: { color: "#F7931A", symbol: "BTC" },
  ETH: { color: "#627EEA", symbol: "ETH" },
  SOL: { color: "#00FFA3", symbol: "SOL" },
  PEPE: { color: "#479F53", symbol: "PEPE" },
  DOGE: { color: "#C2A633", symbol: "DOGE" },
  AVAX: { color: "#E84142", symbol: "AVAX" },
  MATIC: { color: "#8247E5", symbol: "MATIC" },
  LINK: { color: "#2A5ADA", symbol: "LINK" },
};

export function CoinRevealCard({ reveal, className }: CoinRevealCardProps) {
  const coinInfo = coinLogos[reveal.coinType];
  const isPositive = reveal.actualChange >= 0;

  return (
    <div
      className={cn(
        "relative overflow-visible rounded-md bg-card border border-card-border p-6 animate-pop-in",
        className
      )}
      data-testid="coin-reveal-card"
    >
      <div className="absolute -top-3 left-1/2 -translate-x-1/2">
        <Badge variant="secondary" className="text-xs font-bold uppercase tracking-wider">
          The Reveal
        </Badge>
      </div>

      <div className="flex flex-col items-center gap-4 mt-2">
        <div
          className="w-20 h-20 rounded-full flex items-center justify-center text-3xl font-black text-white animate-glow"
          style={{ backgroundColor: coinInfo.color }}
          data-testid={`coin-logo-${reveal.coinType}`}
        >
          {coinInfo.symbol.slice(0, 1)}
        </div>

        <div className="text-center">
          <div className="text-3xl font-black">{reveal.coinType}</div>
          <div className="flex items-center justify-center gap-2 mt-1 text-muted-foreground">
            <Calendar className="w-4 h-4" />
            <span className="text-sm">
              {reveal.startDate} - {reveal.endDate}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-4 mt-2">
          <div className="text-center">
            <div className="text-xs text-muted-foreground uppercase">Start Price</div>
            <div className="text-lg font-bold tabular-nums">
              ${reveal.startPrice.toLocaleString(undefined, { maximumFractionDigits: 2 })}
            </div>
          </div>
          <div className="text-2xl text-muted-foreground">
            {isPositive ? <TrendingUp className="text-game-profit" /> : <TrendingDown className="text-game-loss" />}
          </div>
          <div className="text-center">
            <div className="text-xs text-muted-foreground uppercase">End Price</div>
            <div className="text-lg font-bold tabular-nums">
              ${reveal.endPrice.toLocaleString(undefined, { maximumFractionDigits: 2 })}
            </div>
          </div>
        </div>

        <div
          className={cn(
            "text-4xl font-black tabular-nums",
            isPositive ? "text-game-profit" : "text-game-loss"
          )}
          style={{
            textShadow: isPositive
              ? "0 0 30px hsl(var(--game-profit) / 0.5)"
              : "0 0 30px hsl(var(--game-loss) / 0.5)",
          }}
        >
          {isPositive ? "+" : ""}{reveal.actualChange.toFixed(2)}%
        </div>
      </div>
    </div>
  );
}
