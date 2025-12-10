import { useEffect, useRef, useState, useMemo } from "react";
import { cn } from "@/lib/utils";
import type { ChartDataPoint } from "@shared/schema";

interface ChartDisplayProps {
  data: ChartDataPoint[];
  revealedDays: number;
  isAnimating?: boolean;
  showLabels?: boolean;
  className?: string;
}

export function ChartDisplay({
  data,
  revealedDays,
  isAnimating = true,
  showLabels = false,
  className,
}: ChartDisplayProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const updateDimensions = () => {
      if (containerRef.current) {
        setDimensions({
          width: containerRef.current.offsetWidth,
          height: containerRef.current.offsetHeight,
        });
      }
    };

    updateDimensions();
    window.addEventListener("resize", updateDimensions);
    return () => window.removeEventListener("resize", updateDimensions);
  }, []);

  const visibleData = useMemo(() => {
    return data.slice(0, revealedDays);
  }, [data, revealedDays]);

  const { minPrice, maxPrice, pathD, areaD, lastPoint } = useMemo(() => {
    if (visibleData.length === 0 || dimensions.width === 0) {
      return { minPrice: 0, maxPrice: 0, pathD: "", areaD: "", lastPoint: null };
    }

    const prices = visibleData.map((d) => d.close);
    const min = Math.min(...prices) * 0.98;
    const max = Math.max(...prices) * 1.02;
    const range = max - min;

    const padding = { top: 20, right: 40, bottom: 20, left: 20 };
    const chartWidth = dimensions.width - padding.left - padding.right;
    const chartHeight = dimensions.height - padding.top - padding.bottom;

    const getX = (index: number) =>
      padding.left + (index / Math.max(data.length - 1, 1)) * chartWidth;
    const getY = (price: number) =>
      padding.top + ((max - price) / range) * chartHeight;

    const points = visibleData.map((d, i) => ({
      x: getX(i),
      y: getY(d.close),
    }));

    let path = "";
    let area = "";

    if (points.length > 0) {
      path = `M ${points[0].x} ${points[0].y}`;
      area = `M ${points[0].x} ${dimensions.height - padding.bottom}`;
      area += ` L ${points[0].x} ${points[0].y}`;

      for (let i = 1; i < points.length; i++) {
        const prev = points[i - 1];
        const curr = points[i];
        const cpX = (prev.x + curr.x) / 2;
        path += ` C ${cpX} ${prev.y}, ${cpX} ${curr.y}, ${curr.x} ${curr.y}`;
        area += ` C ${cpX} ${prev.y}, ${cpX} ${curr.y}, ${curr.x} ${curr.y}`;
      }

      area += ` L ${points[points.length - 1].x} ${dimensions.height - padding.bottom}`;
      area += " Z";
    }

    return {
      minPrice: min,
      maxPrice: max,
      pathD: path,
      areaD: area,
      lastPoint: points[points.length - 1] || null,
    };
  }, [visibleData, dimensions, data.length]);

  const priceChange = useMemo(() => {
    if (visibleData.length < 2) return 0;
    const start = visibleData[0].close;
    const end = visibleData[visibleData.length - 1].close;
    return ((end - start) / start) * 100;
  }, [visibleData]);

  const isPositive = priceChange >= 0;
  const strokeColor = isPositive ? "hsl(var(--game-profit))" : "hsl(var(--game-loss))";
  const gradientId = `chart-gradient-${isPositive ? "up" : "down"}`;

  return (
    <div
      ref={containerRef}
      className={cn("relative w-full h-full min-h-[200px]", className)}
      data-testid="chart-display"
    >
      {dimensions.width > 0 && (
        <svg
          width={dimensions.width}
          height={dimensions.height}
          className="overflow-visible"
        >
          <defs>
            <linearGradient id={gradientId} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop
                offset="0%"
                stopColor={strokeColor}
                stopOpacity={0.3}
              />
              <stop
                offset="100%"
                stopColor={strokeColor}
                stopOpacity={0.02}
              />
            </linearGradient>
          </defs>

          {areaD && (
            <path
              d={areaD}
              fill={`url(#${gradientId})`}
              className="transition-all duration-300"
            />
          )}

          {pathD && (
            <path
              d={pathD}
              fill="none"
              stroke={strokeColor}
              strokeWidth={3}
              strokeLinecap="round"
              strokeLinejoin="round"
              className={cn(
                "transition-all duration-300",
                isAnimating && "animate-chart-line"
              )}
              style={{
                strokeDasharray: isAnimating ? 1000 : 0,
                filter: `drop-shadow(0 0 8px ${strokeColor})`,
              }}
            />
          )}

          {lastPoint && (
            <g>
              <circle
                cx={lastPoint.x}
                cy={lastPoint.y}
                r={8}
                fill={strokeColor}
                className="animate-pulse"
                style={{
                  filter: `drop-shadow(0 0 12px ${strokeColor})`,
                }}
              />
              <circle
                cx={lastPoint.x}
                cy={lastPoint.y}
                r={4}
                fill="white"
              />
            </g>
          )}
        </svg>
      )}

      <div className="absolute top-4 right-4 flex flex-col items-end gap-1">
        <div
          className={cn(
            "text-3xl font-black tabular-nums",
            isPositive ? "text-game-profit" : "text-game-loss"
          )}
          style={{
            textShadow: `0 0 20px ${strokeColor}`,
          }}
        >
          {isPositive ? "+" : ""}{priceChange.toFixed(2)}%
        </div>
        <div className="text-xs text-muted-foreground">
          Day {revealedDays} / {data.length}
        </div>
      </div>

      <div className="absolute bottom-4 left-4 right-4">
        <div className="h-1 bg-muted rounded-full overflow-hidden">
          <div
            className={cn(
              "h-full rounded-full transition-all duration-500",
              isPositive ? "bg-game-profit" : "bg-game-loss"
            )}
            style={{ width: `${(revealedDays / data.length) * 100}%` }}
          />
        </div>
      </div>
    </div>
  );
}
