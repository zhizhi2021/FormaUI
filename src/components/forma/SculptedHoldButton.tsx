import { useEffect, useRef, useState } from "react";

export type HoldButtonTone = "danger" | "accent" | "promo" | "ink";

export interface SculptedHoldButtonProps {
  label: string;
  holdingLabel?: string;
  confirmedLabel?: string;
  durationMs?: number;
  tone?: HoldButtonTone;
  size?: "sm" | "md" | "lg";
  disabled?: boolean;
  onConfirm?: () => void;
  className?: string;
}

const SIZE_CLASS = {
  sm: "h-9 px-4 text-xs",
  md: "h-11 px-5 text-[13px]",
  lg: "h-12 px-6 text-sm",
} as const;

const TONE_MAP: Record<
  HoldButtonTone,
  { base: string; fill: string; done: string }
> = {
  danger: {
    base: "bg-danger-soft text-danger",
    fill: "bg-danger/22",
    done: "bg-ok text-accent-fg",
  },
  accent: {
    base: "bg-surface-2 text-ink",
    fill: "bg-accent/22",
    done: "bg-accent text-accent-fg",
  },
  promo: {
    base: "bg-promo-soft text-promo",
    fill: "bg-promo/22",
    done: "bg-promo text-promo-fg",
  },
  ink: {
    base: "bg-surface-2 text-ink",
    fill: "bg-ink/16",
    done: "bg-ink text-surface",
  },
};

/**
 * Tactile hold-to-confirm pill button.
 * Supports pointer and keyboard (Space / Enter) hold with smooth pure-flat fill sweep.
 */
export function SculptedHoldButton({
  label,
  holdingLabel = "继续按住确认…",
  confirmedLabel = "已确认执行",
  durationMs = 900,
  tone = "danger",
  size = "md",
  disabled = false,
  onConfirm,
  className = "",
}: SculptedHoldButtonProps) {
  const [holding, setHolding] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const timerRef = useRef<number | null>(null);
  const resetRef = useRef<number | null>(null);

  const clearHold = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setHolding(false);
  };

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      if (resetRef.current !== null) window.clearTimeout(resetRef.current);
    };
  }, []);

  const startHold = () => {
    if (disabled || confirmed || holding) return;
    setHolding(true);
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      setHolding(false);
      setConfirmed(true);
      onConfirm?.();
      resetRef.current = window.setTimeout(() => {
        setConfirmed(false);
      }, 1700);
    }, durationMs);
  };

  const palette = TONE_MAP[tone];

  return (
    <button
      type="button"
      disabled={disabled}
      aria-label={`${label}（长按确认）`}
      onPointerDown={startHold}
      onPointerUp={clearHold}
      onPointerLeave={clearHold}
      onPointerCancel={clearHold}
      onKeyDown={(e) => {
        if ((e.key === " " || e.key === "Enter") && !e.repeat) {
          e.preventDefault();
          startHold();
        }
      }}
      onKeyUp={(e) => {
        if (e.key === " " || e.key === "Enter") {
          e.preventDefault();
          clearHold();
        }
      }}
      className={[
        "relative inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-full font-semibold whitespace-nowrap select-none",
        "motion-safe:transition-[background-color,color,transform] motion-safe:duration-250 motion-safe:ease-spring",
        holding ? "motion-safe:scale-[0.97]" : "",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
        "disabled:cursor-not-allowed disabled:opacity-45",
        SIZE_CLASS[size],
        confirmed ? palette.done : palette.base,
        className,
      ].join(" ")}
    >
      {/* Pure-flat hold progress fill */}
      {!confirmed && (
        <span
          aria-hidden="true"
          style={{
            transform: holding ? "scaleX(1)" : "scaleX(0)",
            transitionDuration: holding ? `${durationMs}ms` : "180ms",
          }}
          className={`pointer-events-none absolute inset-0 origin-left motion-safe:transition-transform motion-safe:ease-linear ${palette.fill}`}
        />
      )}

      <span className="relative z-10 inline-flex items-center gap-1.5">
        {confirmed ? (
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="forma-check-draw"
          >
            <path d="M20 6L9 17l-5-5" />
          </svg>
        ) : (
          <span
            aria-hidden="true"
            className={`h-2 w-2 rounded-full bg-current ${
              holding ? "opacity-100" : "opacity-55"
            }`}
          />
        )}
        <span key={confirmed ? "done" : holding ? "hold" : "idle"} className={confirmed ? "forma-spring-pop" : undefined}>
          {confirmed ? confirmedLabel : holding ? holdingLabel : label}
        </span>
      </span>
    </button>
  );
}
