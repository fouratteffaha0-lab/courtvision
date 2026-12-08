import { cn } from "@/lib/utils/cn";

export type TrendPoint = {
  label: string;
  value: number;
};

type TrendChartProps = {
  points: TrendPoint[];
  min?: number;
  max?: number;
  ticks?: number[];
  formatValue?: (value: number) => string;
  className?: string;
};

const WIDTH = 360;
const HEIGHT = 150;
const PAD_X = 14;
const PAD_TOP = 16;
const PAD_BOTTOM = 30;

export function TrendChart({
  points,
  min,
  max,
  ticks,
  formatValue = (value) => `${Math.round(value)}%`,
  className,
}: TrendChartProps) {
  if (points.length === 0) {
    return (
      <div className="flex h-32 items-center justify-center rounded-xl border border-dashed border-line text-xs text-muted">
        No data yet
      </div>
    );
  }

  const values = points.map((point) => point.value);
  const low = min ?? Math.min(...values) * 0.9;
  const high = max ?? Math.max(...values) * 1.05;
  const span = high - low || 1;

  const usableWidth = WIDTH - PAD_X * 2;
  const usableHeight = HEIGHT - PAD_TOP - PAD_BOTTOM;

  const coords = points.map((point, index) => {
    const x =
      points.length === 1
        ? WIDTH / 2
        : PAD_X + (index / (points.length - 1)) * usableWidth;
    const y = PAD_TOP + (1 - (point.value - low) / span) * usableHeight;
    return { x, y, point };
  });

  const line = coords.map(({ x, y }) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const area = `${PAD_X},${PAD_TOP + usableHeight} ${line} ${WIDTH - PAD_X},${PAD_TOP + usableHeight}`;

  const gridValues = ticks ?? [low, low + span / 2, high];

  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      className={cn("h-auto w-full", className)}
      role="img"
      aria-label={`Trend chart: ${points.map((p) => `${p.label} ${formatValue(p.value)}`).join(", ")}`}
    >
      {gridValues.map((value) => {
        const y = PAD_TOP + (1 - (value - low) / span) * usableHeight;
        return (
          <g key={value}>
            <line
              x1={PAD_X}
              x2={WIDTH - PAD_X}
              y1={y}
              y2={y}
              stroke="currentColor"
              className="text-line"
              strokeDasharray="3 4"
            />
            <text
              x={0}
              y={y + 3}
              className="fill-muted"
              fontSize="8"
              textAnchor="start"
            >
              {formatValue(value)}
            </text>
          </g>
        );
      })}

      <polygon points={area} className="fill-accent/10" />
      <polyline
        points={line}
        fill="none"
        className="stroke-accent"
        strokeWidth="2"
        strokeLinejoin="round"
        strokeLinecap="round"
      />

      {coords.map(({ x, y, point }) => (
        <g key={point.label}>
          <circle cx={x} cy={y} r="3" className="fill-accent" />
          <text
            x={x}
            y={HEIGHT - 8}
            className="fill-muted"
            fontSize="8"
            textAnchor="middle"
          >
            {point.label}
          </text>
        </g>
      ))}
    </svg>
  );
}
