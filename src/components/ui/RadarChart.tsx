import { cn } from "@/lib/utils/cn";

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
        return (
          <circle key={point.label} cx={x} cy={y} r="3" className="fill-[var(--color-orange-500)]" />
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
