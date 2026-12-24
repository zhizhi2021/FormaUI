import { RollingCounter } from "./RollingCounter";
import type { StatusTone } from "./StatusBadge";

export interface SculptedProgressRingProps {
  value: number;
  label?: string;
  size?: "sm" | "md" | "lg";
  tone?: StatusTone;
  className?: string;
}

const SIZE_CONFIG = {
  sm: { box: "h-16 w-16", r: 24, stroke: 6, text: "text-sm" },
  md: { box: "h-22 w-22", r: 34, stroke: 8, text: "text-lg" },
  lg: { box: "h-28 w-28", r: 44, stroke: 10, text: "text-2xl" },
} as const;

const STROKE_CLASSES: Record<StatusTone, string> = {
  neutral: "stroke-ink",
  accent: "stroke-accent",
  ok: "stroke-ok",
  warn: "stroke-warn",
  danger: "stroke-danger",
};

export function SculptedProgressRing({
  value,
  label,
  size = "md",
  tone = "accent",
  className = "",
}: SculptedProgressRingProps) {
  const clamped = Math.max(0, Math.min(100, value));
  const cfg = SIZE_CONFIG[size];
  const viewBoxSize = (cfg.r + cfg.stroke) * 2;
  const center = viewBoxSize / 2;
  const circumference = 2 * Math.PI * cfg.r;
  const dashOffset = circumference * (1 - clamped / 100);

  return (
    <div className={`inline-flex flex-col items-center gap-2 ${className}`}>
      <div className={`relative ${cfg.box}`}>
        <svg
          viewBox={`0 0 ${viewBoxSize} ${viewBoxSize}`}
          className="h-full w-full -rotate-90"
          role="progressbar"
          aria-valuenow={Math.round(clamped)}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={label ?? "完成进度"}
        >
          <circle
            cx={center}
            cy={center}
            r={cfg.r}
            fill="none"
            strokeWidth={cfg.stroke}
            className="stroke-surface-2 motion-safe:transition-colors motion-safe:duration-300"
          />
          <circle
            cx={center}
            cy={center}
            r={cfg.r}
            fill="none"
            strokeWidth={cfg.stroke}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            className={`${STROKE_CLASSES[tone]} motion-safe:transition-[stroke-dashoffset,stroke] motion-safe:duration-400 motion-safe:ease-atelier`}
          />
        </svg>

        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <span className={`font-semibold tracking-tight text-ink ${cfg.text}`}>
            <RollingCounter value={Math.round(clamped)} duration={360} suffix="%" />
          </span>
        </div>
      </div>

      {label && (
        <span className="text-xs font-medium text-ink-2">{label}</span>
      )}
    </div>
  );
}
