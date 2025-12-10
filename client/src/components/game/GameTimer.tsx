import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

interface GameTimerProps {
  seconds: number;
  maxSeconds: number;
  label?: string;
  urgent?: boolean;
  onComplete?: () => void;
}

export function GameTimer({ seconds, maxSeconds, label, urgent, onComplete }: GameTimerProps) {
  const [displaySeconds, setDisplaySeconds] = useState(seconds);
  const progress = (displaySeconds / maxSeconds) * 100;
  const isUrgent = urgent || displaySeconds <= 3;

  useEffect(() => {
    setDisplaySeconds(seconds);
  }, [seconds]);

  useEffect(() => {
    if (displaySeconds <= 0) {
      onComplete?.();
      return;
    }

    const interval = setInterval(() => {
      setDisplaySeconds((prev) => {
        if (prev <= 1) {
          onComplete?.();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [displaySeconds, onComplete]);

  return (
    <div className="flex flex-col items-center gap-2">
      {label && (
        <span className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
          {label}
        </span>
      )}
      <div
        className={cn(
          "relative flex items-center justify-center",
          isUrgent && "animate-pulse-urgent"
        )}
      >
        <div
          className={cn(
            "text-7xl font-black tabular-nums transition-all duration-300",
            isUrgent ? "text-game-loss" : "text-game-timer"
          )}
          style={{
            textShadow: isUrgent
              ? "0 0 40px hsl(var(--game-loss) / 0.6)"
              : "0 0 30px hsl(var(--game-timer) / 0.4)",
          }}
        >
          {displaySeconds}
        </div>
      </div>
      <div className="w-full max-w-xs h-2 bg-muted rounded-full overflow-hidden">
        <div
          className={cn(
            "h-full transition-all duration-1000 ease-linear rounded-full",
            isUrgent ? "bg-game-loss" : "bg-game-timer"
          )}
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}
