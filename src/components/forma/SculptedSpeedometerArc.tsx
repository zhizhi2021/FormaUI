import { StatusBadge } from "./StatusBadge";

export interface SculptedSpeedometerArcProps {
  eyebrow?: string;
  title?: string;
  value: number;
  max?: number;
  unit?: string;
  className?: string;
}

/**
 * Pure-flat semicircle speedometer gauge with spring-damped rotating needle.
 */
export function SculptedSpeedometerArc({
  eyebrow = "Realtime Gauge",
  title = "集群负载指针",
  value,
  max = 100,
  unit = "%",
  className = "",
}: SculptedSpeedometerArcProps) {
  const safeMax = max || 100;
  const clamped = Math.min(safeMax, Math.max(0, value));
  const ratio = clamped / safeMax;
  const needleAngle = -90 + ratio * 180;

  const tone: "ok" | "accent" | "warn" | "danger" =
    ratio >= 0.85 ? "danger" : ratio >= 0.65 ? "warn" : ratio >= 0.3 ? "accent" : "ok";
  const statusLabel =
    ratio >= 0.85 ? "高负载预警" : ratio >= 0.65 ? "中等负载" : ratio >= 0.3 ? "健康运行" : "空闲节能";

  const radius = 64;
  const halfCirc = Math.PI * radius;
  const dashOffset = halfCirc * (1 - ratio);

  const arcColor =
    tone === "danger"
      ? "text-danger"
      : tone === "warn"
        ? "text-warn"
        : tone === "ok"
          ? "text-ok"
          : "text-accent";

  return (
    <section
      className={`flex min-w-0 flex-col items-center justify-between gap-3 rounded-card-xl bg-surface p-6 text-ink sm:p-7 ${className}`}
    >
      <div className="flex w-full items-start justify-between gap-2">
        <div>
          <span className="block font-mono text-[10px] font-semibold tracking-widest text-ink-3 uppercase">
            {eyebrow}
          </span>
          <h3 className="mt-1 text-base font-semibold tracking-tight">
            {title}
          </h3>
        </div>
        <StatusBadge tone={tone} size="sm">
          {statusLabel}
        </StatusBadge>
      </div>

      <div className="relative flex w-full max-w-[220px] flex-col items-center">
        <svg viewBox="0 0 180 108" className="w-full" aria-hidden="true">
          {/* Background semicircle track */}
          <path
            d="M 26 92 A 64 64 0 0 1 154 92"
            fill="none"
            stroke="currentColor"
            className="text-surface-2"
            strokeWidth="12"
            strokeLinecap="round"
          />
          {/* Active progress semicircle */}
          <path
            d="M 26 92 A 64 64 0 0 1 154 92"
            fill="none"
            stroke="currentColor"
            className={`${arcColor} motion-safe:transition-[stroke-dashoffset,color] motion-safe:duration-450 motion-safe:ease-out-expo`}
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={halfCirc}
            strokeDashoffset={dashOffset}
          />
          {/* Rotating damped needle */}
          <g
            style={{
              transform: `rotate(${needleAngle}deg)`,
              transformOrigin: "90px 92px",
            }}
            className="motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-spring"
          >
            <line
              x1="90"
              y1="92"
              x2="90"
              y2="40"
              stroke="currentColor"
              className="text-ink"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
          </g>
          <circle cx="90" cy="92" r="7" className="fill-ink" />
          <circle cx="90" cy="92" r="3" className="fill-surface" />
        </svg>

        <div className="-mt-1 text-center">
          <span className="font-mono text-2xl font-semibold tracking-tight text-ink tabular-nums">
            {clamped}
            <span className="ml-0.5 text-xs font-medium text-ink-3">{unit}</span>
          </span>
        </div>
      </div>
    </section>
  );
}
