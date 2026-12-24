import type { StatusTone } from "./StatusBadge";

export interface FlatProgressBarProps {
  label?: string;
  value?: number;
  max?: number;
  tone?: StatusTone;
  size?: "sm" | "md" | "lg";
  indeterminate?: boolean;
  showValue?: boolean;
  className?: string;
}

const TRACK_SIZES = {
  sm: "h-1.5",
  md: "h-2.5",
  lg: "h-4",
} as const;

const FILL_TONES: Record<StatusTone, string> = {
  neutral: "bg-ink",
  accent: "bg-accent",
  ok: "bg-ok",
  warn: "bg-warn",
  danger: "bg-danger",
};

export function FlatProgressBar({
  label,
  value = 0,
  max = 100,
  tone = "accent",
  size = "md",
  indeterminate = false,
  showValue = true,
  className = "",
}: FlatProgressBarProps) {
  const pct = Math.min(100, Math.max(0, Math.round((value / (max || 1)) * 100)));

  return (
    <div className={`space-y-1.5 ${className}`}>
      {(label || (!indeterminate && showValue)) && (
        <div className="flex items-center justify-between gap-2 text-xs">
          {label && <span className="font-medium text-ink-2">{label}</span>}
          {!indeterminate && showValue && (
            <span className="font-mono text-[11px] font-semibold text-ink tabular-nums">
              {pct}%
            </span>
          )}
        </div>
      )}

      <div
        role="progressbar"
        aria-label={label ?? "进度条"}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={indeterminate ? undefined : value}
        className={`w-full overflow-hidden rounded-full bg-surface-2 motion-safe:transition-colors motion-safe:duration-350 motion-safe:ease-atelier ${TRACK_SIZES[size]}`}
      >
        {indeterminate ? (
          <div
            className={`forma-progress-indeterminate h-full rounded-full ${FILL_TONES[tone]}`}
          />
        ) : (
          <div
            style={{ width: `${pct}%` }}
            className={`h-full rounded-full motion-safe:transition-[width,background-color] motion-safe:duration-350 motion-safe:ease-out-expo ${FILL_TONES[tone]}`}
          />
        )}
      </div>
    </div>
  );
}
