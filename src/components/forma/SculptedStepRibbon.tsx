import { useState } from "react";

export interface StepRibbonItem {
  id: string;
  title: string;
  subtitle?: string;
}

export interface SculptedStepRibbonProps {
  steps: StepRibbonItem[];
  activeIndex?: number;
  defaultActiveIndex?: number;
  onStepChange?: (index: number) => void;
  ariaLabel?: string;
  className?: string;
}

/**
 * Kinetic expanding horizontal pill step ribbon.
 * Active step smoothly expands to show its full label & subtitle while sibling steps compact into pills.
 */
export function SculptedStepRibbon({
  steps,
  activeIndex: controlledIndex,
  defaultActiveIndex = 1,
  onStepChange,
  ariaLabel = "流体步骤进度条",
  className = "",
}: SculptedStepRibbonProps) {
  const [internalIdx, setInternalIdx] = useState(defaultActiveIndex);
  const current =
    controlledIndex !== undefined ? controlledIndex : internalIdx;

  const select = (idx: number) => {
    if (controlledIndex === undefined) setInternalIdx(idx);
    onStepChange?.(idx);
  };

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`flex min-w-0 flex-wrap items-stretch gap-2 rounded-card-xl bg-surface p-2.5 sm:flex-nowrap ${className}`}
    >
      {steps.map((step, idx) => {
        const isActive = idx === current;
        const isDone = idx < current;

        return (
          <button
            key={step.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => select(idx)}
            className={[
              "flex min-h-14 min-w-0 cursor-pointer items-center gap-3 overflow-hidden rounded-[22px] px-3.5 py-2.5 text-left",
              "motion-safe:transition-[flex-grow,background-color,color,transform] motion-safe:duration-350 motion-safe:ease-out-expo motion-safe:active:scale-[0.98]",
              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
              isActive
                ? "flex-[3] bg-accent text-accent-fg"
                : isDone
                  ? "flex-1 bg-ok-soft text-ok hover:opacity-90"
                  : "flex-1 bg-bg text-ink-2 hover:bg-surface-2 hover:text-ink",
            ].join(" ")}
          >
            <span
              className={[
                "grid h-7 w-7 shrink-0 place-items-center rounded-full font-mono text-xs font-semibold tabular-nums",
                isActive
                  ? "bg-accent-fg/20 text-accent-fg"
                  : isDone
                    ? "forma-spring-pop bg-ok text-accent-fg"
                    : "bg-surface text-ink-2",
              ].join(" ")}
            >
              {isDone ? "✓" : idx + 1}
            </span>

            <span className="min-w-0 flex-1">
              <span className="block truncate text-xs font-semibold sm:text-[13px]">
                {step.title}
              </span>
              {isActive && step.subtitle && (
                <span className="forma-panel-in mt-0.5 block truncate text-[11px] opacity-85">
                  {step.subtitle}
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}
