import { useState } from "react";

export interface SplitPillSide {
  tag: string;
  value: string;
  label: string;
  hint?: string;
}

export interface SplitPillCardProps {
  left: SplitPillSide;
  right: SplitPillSide;
  swappable?: boolean;
  onSwap?: (swapped: boolean) => void;
  swapLabel?: string;
  className?: string;
}

export function SplitPillCard({
  left,
  right,
  swappable = true,
  onSwap,
  swapLabel = "交换左右面板",
  className = "",
}: SplitPillCardProps) {
  const [swapped, setSwapped] = useState(false);

  const first = swapped ? right : left;
  const second = swapped ? left : right;

  const handleSwap = () => {
    const next = !swapped;
    setSwapped(next);
    onSwap?.(next);
  };

  return (
    <div className={`relative ${className}`}>
      <div className="grid grid-cols-1 gap-2 md:grid-cols-2 md:gap-2">
        <div
          key={`first-${first.tag}-${swapped ? 1 : 0}`}
          className="forma-panel-in flex min-h-[188px] flex-col justify-between rounded-card-xl bg-surface p-7 motion-safe:transition-colors motion-safe:duration-350 motion-safe:ease-atelier md:pr-10"
        >
          <span className="font-mono text-[10px] tracking-widest text-ink-3 uppercase">
            {first.tag}
          </span>
          <div>
            <div className="text-3xl font-semibold tracking-tight text-ink tabular-nums">
              {first.value}
            </div>
            <div className="mt-1 text-[13px] font-semibold text-ink">
              {first.label}
            </div>
            {first.hint && (
              <div className="mt-0.5 text-xs text-ink-3">{first.hint}</div>
            )}
          </div>
        </div>

        <div
          key={`second-${second.tag}-${swapped ? 1 : 0}`}
          className="forma-panel-in flex min-h-[188px] flex-col justify-between rounded-card-xl bg-surface p-7 motion-safe:transition-colors motion-safe:duration-350 motion-safe:ease-atelier md:pl-10"
        >
          <span className="font-mono text-[10px] tracking-widest text-ink-3 uppercase">
            {second.tag}
          </span>
          <div>
            <div className="text-3xl font-semibold tracking-tight text-ink tabular-nums">
              {second.value}
            </div>
            <div className="mt-1 text-[13px] font-semibold text-ink">
              {second.label}
            </div>
            {second.hint && (
              <div className="mt-0.5 text-xs text-ink-3">{second.hint}</div>
            )}
          </div>
        </div>
      </div>

      {/* Central floating swap medallion seated in concentric bg cutout */}
      {swappable && (
        <div className="pointer-events-none absolute top-1/2 left-1/2 z-10 -translate-x-1/2 -translate-y-1/2 rounded-full bg-bg p-2 motion-safe:transition-colors motion-safe:duration-350 motion-safe:ease-atelier">
          <button
            type="button"
            aria-label={swapLabel}
            onClick={handleSwap}
            className="pointer-events-auto grid h-11 w-11 forma-action cursor-pointer place-items-center rounded-full bg-accent text-accent-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <svg
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className={`rotate-90 motion-safe:transition-transform motion-safe:duration-350 motion-safe:ease-atelier md:rotate-0 ${
                swapped ? "motion-safe:md:rotate-180" : ""
              }`}
            >
              <path d="M7 16l-4-4 4-4" />
              <path d="M3 12h18" />
              <path d="M17 8l4 4-4 4" />
            </svg>
          </button>
        </div>
      )}
    </div>
  );
}
