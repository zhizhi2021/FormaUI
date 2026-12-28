import { useEffect, useState } from "react";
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
  const [renderedPct, setRenderedPct] = useState(0);

  // Animate smoothly from 0% on initial mount and across subsequent updates
  useEffect(() => {
    let raf2 = 0;
    const raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        setRenderedPct(pct);
      });
    });
    return () => {
      window.cancelAnimationFrame(raf1);
      if (raf2) window.cancelAnimationFrame(raf2);
    };
  }, [pct]);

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
        aria-label={
          label ??
          (typeof document !== "undefined" && document.documentElement.lang === "en-US"
            ? "Progress"
            : typeof document !== "undefined" && document.documentElement.lang === "ru-RU"
            ? "Прогресс"
            : typeof document !== "undefined" && document.documentElement.lang === "zh-TW"
            ? "進度條"
            : "进度条")
        }
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={indeterminate ? undefined : value}
        className={`w-full overflow-hidden rounded-full bg-surface-2 transition-colors duration-350 ease-atelier ${TRACK_SIZES[size]}`}
      >
        {indeterminate ? (
          <div
            className={`forma-progress-indeterminate h-full rounded-full ${FILL_TONES[tone]}`}
          />
        ) : (
          <div
            style={{ width: `${renderedPct}%` }}
            className={`h-full rounded-full transition-[width,background-color] duration-600 ease-out-expo ${FILL_TONES[tone]}`}
          />
        )}
      </div>
    </div>
  );
}
