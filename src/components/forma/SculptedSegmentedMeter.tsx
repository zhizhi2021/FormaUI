import { useState } from "react";

export interface SculptedSegmentedMeterProps {
  eyebrow?: string;
  title?: string;
  segments?: number;
  value?: number;
  defaultValue?: number;
  onChange?: (percent: number) => void;
  className?: string;
}

/**
 * Tactile 20-segment stepped LED block meter.
 * Clicking any segment snaps to that level with semantic color zones (ok / warn / danger).
 */
export function SculptedSegmentedMeter({
  eyebrow = "Stepped Energy Meter",
  title = "显存配额分节仪表",
  segments = 20,
  value: controlledValue,
  defaultValue = 65,
  onChange,
  className = "",
}: SculptedSegmentedMeterProps) {
  const [internalVal, setInternalVal] = useState(defaultValue);
  const pct = Math.min(
    100,
    Math.max(0, controlledValue !== undefined ? controlledValue : internalVal)
  );
  const litCount = Math.round((pct / 100) * segments);

  const commit = (next: number) => {
    const clamped = Math.min(100, Math.max(0, Math.round(next)));
    if (controlledValue === undefined) setInternalVal(clamped);
    onChange?.(clamped);
  };

  return (
    <section
      className={`flex min-w-0 flex-col justify-between gap-4 rounded-card-xl bg-surface p-6 text-ink sm:p-7 ${className}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="block font-mono text-[10px] font-semibold tracking-widest text-ink-3 uppercase">
            {eyebrow}
          </span>
          <h3 className="mt-1 text-base font-semibold tracking-tight">
            {title}
          </h3>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            aria-label="减少 10%"
            onClick={() => commit(pct - 10)}
            className="forma-action grid h-7 w-7 cursor-pointer place-items-center rounded-full bg-bg font-mono text-xs font-bold text-ink-2 hover:bg-surface-2 hover:text-ink"
          >
            −
          </button>
          <span className="min-w-[44px] text-center font-mono text-sm font-semibold text-ink tabular-nums">
            {pct}%
          </span>
          <button
            type="button"
            aria-label="增加 10%"
            onClick={() => commit(pct + 10)}
            className="forma-action grid h-7 w-7 cursor-pointer place-items-center rounded-full bg-bg font-mono text-xs font-bold text-ink-2 hover:bg-surface-2 hover:text-ink"
          >
            +
          </button>
        </div>
      </div>

      {/* Stepped Segmented Blocks */}
      <div
        role="group"
        aria-label={`${title}，点击任意格设定数值`}
        className="flex h-12 items-stretch gap-1 rounded-[18px] bg-bg p-2"
      >
        {Array.from({ length: segments }, (_, i) => {
          const lit = i < litCount;
          const segPct = Math.round(((i + 1) / segments) * 100);
          const color =
            segPct >= 85
              ? "bg-danger"
              : segPct >= 65
                ? "bg-warn"
                : "bg-accent";

          return (
            <button
              key={i}
              type="button"
              aria-label={`设为 ${segPct}%`}
              onClick={() => commit(segPct)}
              className={[
                "flex-1 cursor-pointer rounded-full motion-safe:transition-[background-color,transform] motion-safe:duration-200 hover:motion-safe:scale-y-110 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
                lit ? color : "bg-surface-2",
              ].join(" ")}
            />
          );
        })}
      </div>

      <div className="flex items-center justify-between font-mono text-[10px] text-ink-3">
        <span>0% · IDLE</span>
        <span>65% · WARN</span>
        <span>85%+ · PEAK</span>
      </div>
    </section>
  );
}
