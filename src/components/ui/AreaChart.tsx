import { cn } from "@/lib/utils/cn";

export type TrendPoint = {
  label: string;
  value: number;
};

type AreaChartProps = {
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

export function AreaChart({
  points,
  min,
  max,
  ticks,
  formatValue = (value) => `${Math.round(value)}%`,
  className,
}: AreaChartProps) {
  if (points.length === 0) {
    return (
      <div className={cn("flex h-32 items-center justify-center rounded-xl border border-dashed border-[var(--color-border)] text-xs text-[var(--color-muted)]", className)}>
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
              className="text-[var(--color-border)]"
              strokeDasharray="3 4"
            />
            <text
              x={0}
              y={y + 3}
              className="fill-[var(--color-muted)]"
              fontSize="8"
              textAnchor="start"
            >
              {formatValue(value)}
            </text>
          </g>
        );
      })}

      <polygon points={area} className="fill-[var(--color-orange-500)]/10" />
      <polyline
        points={line}
        fill="none"
        className="stroke-[var(--color-orange-500)]"
        strokeWidth="2"
        strokeLinejoin="round"
        strokeLinecap="round"
      />

      {coords.map(({ x, y, point }) => (
        <g key={point.label}>
          <circle cx={x} cy={y} r="3" className="fill-[var(--color-orange-500)]" />
          <text
            x={x}
            y={HEIGHT - 8}
            className="fill-[var(--color-muted)]"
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

type RadarPoint = {
  label: string;
  value: number;
};

type RadarChartProps = {
  points: RadarPoint[];
  max?: number;
  className?: string;
};

const RADAR_SIZE = 200;
const RADAR_CX = RADAR_SIZE / 2;
const RADAR_CY = RADAR_SIZE / 2;
const RADAR_R = 70;

export function RadarChart({
  points,
  max = 100,
  className,
}: RadarChartProps) {
  const axes = points.map((_, i) => {
    const angle = (-Math.PI / 2) + (i * (2 * Math.PI) / points.length);
    return angle;
  });

  const gridRings = [max * 0.25, max * 0.5, max * 0.75, max];

  return (
    <svg
      viewBox={`0 0 ${RADAR_SIZE} ${RADAR_SIZE}`}
      className={cn("h-auto w-full", className)}
      role="img"
      aria-label={`Radar chart: ${points.map((p) => `${p.label} ${Math.round(p.value)}`).join(", ")}`}
    >
      {gridRings.map((ring) => {
        const r = (RADAR_R / max) * ring;
        return (
          <polygon
            key={ring}
            points={axes
              .map(
                (angle) =>
                  `${RADAR_CX + r * Math.cos(angle)},${RADAR_CY + r * Math.sin(angle)}`,
              )
              .join(" ")}
            fill="none"
            stroke="currentColor"
            className="text-[var(--color-border)]/40"
            strokeWidth="1"
          />
        );
      })}

      {axes.map((angle, i) => (
        <line
          key={i}
          x1={RADAR_CX}
          y1={RADAR_CY}
          x2={RADAR_CX + RADAR_R * Math.cos(angle)}
          y2={RADAR_CY + RADAR_R * Math.sin(angle)}
          stroke="currentColor"
          className="text-[var(--color-border)]/30"
          strokeWidth="1"
        />
      ))}

      <polygon
        points={points
          .map((point, i) => {
            const angle = axes[i];
            const r = (RADAR_R / max) * point.value;
            return `${RADAR_CX + r * Math.cos(angle)},${RADAR_CY + r * Math.sin(angle)}`;
          })
          .join(" ")}
        fill="currentColor"
        className="fill-[var(--color-orange-500)]/10"
      />
      <polyline
        points={points
          .map((point, i) => {
            const angle = axes[i];
            const r = (RADAR_R / max) * point.value;
            return `${RADAR_CX + r * Math.cos(angle)},${RADAR_CY + r * Math.sin(angle)}`;
          })
          .join(" ")}
        fill="none"
        className="stroke-[var(--color-orange-500)]"
        strokeWidth="2"
        strokeLinejoin="round"
      />

      {points.map((point, i) => {
        const angle = axes[i];
        const r = (RADAR_R / max) * point.value;
        const x = RADAR_CX + r * Math.cos(angle);
        const y = RADAR_CY + r * Math.sin(angle);
        const labelR = RADAR_R + 24;
        const lx = RADAR_CX + labelR * Math.cos(angle);
        const ly = RADAR_CY + labelR * Math.sin(angle);
        const textAnchor = Math.cos(angle) > 0.1 ? "start" : Math.cos(angle) < -0.1 ? "end" : "middle";
        const dy = Math.sin(angle) < -0.5 ? "-1em" : Math.sin(angle) > 0.5 ? "1em" : "0.3em";
        return (
          <g key={point.label}>
            <circle cx={x} cy={y} r="3" className="fill-[var(--color-orange-500)]" />
            <text
              x={lx}
              y={ly}
              className="fill-[var(--color-muted)] font-semibold text-[10px]"
              textAnchor={textAnchor}
              dy={dy}
            >
              {Math.round(point.value)}
            </text>
          </g>
        );
      })}

      {points.map((point, i) => {
        const angle = axes[i];
        const labelR = RADAR_R + 34;
        const lx = RADAR_CX + labelR * Math.cos(angle);
        const ly = RADAR_CY + labelR * Math.sin(angle);
        const textAnchor = Math.cos(angle) > 0.1 ? "start" : Math.cos(angle) < -0.1 ? "end" : "middle";
        const dy = Math.sin(angle) < -0.5 ? "-1em" : Math.sin(angle) > 0.5 ? "1em" : "0.3em";
        return (
          <text
            key={`label-${i}`}
            x={lx}
            y={ly}
            className="fill-[var(--color-ink)] text-[10px] font-medium uppercase tracking-[0.08em]"
            textAnchor={textAnchor}
            dy={dy}
          >
            {point.label}
          </text>
        );
      })}
    </svg>
  );
}
