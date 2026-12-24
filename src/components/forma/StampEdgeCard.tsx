import { useState, type ReactNode } from "react";

export interface StampEdgeCardProps {
  code?: string;
  title: string;
  subtitle?: string;
  meta?: string;
  stamped?: boolean;
  defaultStamped?: boolean;
  onStampToggle?: (next: boolean) => void;
  stampLabel?: string;
  children?: ReactNode;
  className?: string;
}

const PUNCH_COUNT = 7;

export function StampEdgeCard({
  code = "POST · 044",
  title,
  subtitle,
  meta,
  stamped: controlledStamped,
  defaultStamped = false,
  onStampToggle,
  stampLabel = "盖章核验",
  children,
  className = "",
}: StampEdgeCardProps) {
  const [internalStamped, setInternalStamped] = useState(defaultStamped);
  const isControlled = controlledStamped !== undefined;
  const isStamped = isControlled ? controlledStamped : internalStamped;

  const toggle = () => {
    const next = !isStamped;
    if (!isControlled) setInternalStamped(next);
    onStampToggle?.(next);
  };

  return (
    <div
      className={`relative flex flex-col justify-between overflow-hidden rounded-[22px] bg-surface px-9 py-7 motion-safe:transition-colors motion-safe:duration-350 motion-safe:ease-atelier ${className}`}
    >
      {/* Left scalloped punch column */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-4 bottom-4 -left-2.5 flex flex-col justify-between"
      >
        {Array.from({ length: PUNCH_COUNT }, (_, idx) => (
          <span
            key={idx}
            className="block h-5 w-5 rounded-full bg-bg motion-safe:transition-colors motion-safe:duration-350 motion-safe:ease-atelier"
          />
        ))}
      </div>

      {/* Right scalloped punch column */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-4 bottom-4 -right-2.5 flex flex-col justify-between"
      >
        {Array.from({ length: PUNCH_COUNT }, (_, idx) => (
          <span
            key={idx}
            className="block h-5 w-5 rounded-full bg-bg motion-safe:transition-colors motion-safe:duration-350 motion-safe:ease-atelier"
          />
        ))}
      </div>

      <div className="flex items-start justify-between gap-3">
        <span className="rounded-full bg-surface-2 px-2.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-ink-2 uppercase">
          {code}
        </span>

        <button
          type="button"
          aria-pressed={isStamped}
          aria-label={isStamped ? "取消盖章" : stampLabel}
          onClick={toggle}
          className={[
            "grid h-14 w-14 shrink-0 cursor-pointer place-items-center rounded-full border-2 border-dashed text-[10px] font-semibold tracking-wider uppercase",
            "motion-safe:transition-[transform,translate,scale,rotate,background-color,color,border-color] motion-safe:duration-250 motion-safe:ease-atelier motion-safe:active:scale-92",
            "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
            isStamped
              ? "motion-safe:-rotate-12 border-ok bg-ok-soft text-ok"
              : "motion-safe:hover:-translate-y-0.5 border-surface-3 bg-bg text-ink-3 hover:border-accent hover:text-accent",
          ].join(" ")}
        >
          {isStamped ? (
            <span className="forma-spring-pop flex flex-col items-center gap-0.5">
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
              >
                <path className="forma-check-draw" d="M20 6L9 17l-5-5" />
              </svg>
              <span>OK</span>
            </span>
          ) : (
            <span>STAMP</span>
          )}
        </button>
      </div>

      <div className="my-4">
        <h3 className="text-lg font-semibold tracking-tight text-ink">
          {title}
        </h3>
        {subtitle && (
          <p className="mt-1.5 text-xs leading-relaxed text-ink-2">
            {subtitle}
          </p>
        )}
        {children}
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-dashed border-surface-3 pt-3">
        <span className="font-mono text-[10px] text-ink-3 tabular-nums">
          {meta ?? "2026 · LIMITED EDITION"}
        </span>
        <span className={`text-[11px] font-semibold ${isStamped ? "text-ok" : "text-ink-3"}`}>
          {isStamped ? "已盖章" : "点击右上角盖章"}
        </span>
      </div>
    </div>
  );
}
