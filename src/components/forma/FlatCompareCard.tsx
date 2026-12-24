import { useState, type ReactNode } from "react";

export interface FlatCompareCardProps {
  eyebrow?: string;
  title: string;
  beforeLabel: string;
  afterLabel: string;
  beforeContent: ReactNode;
  afterContent: ReactNode;
  defaultPosition?: number;
  presets?: number[];
  className?: string;
}

export function FlatCompareCard({
  eyebrow,
  title,
  beforeLabel,
  afterLabel,
  beforeContent,
  afterContent,
  defaultPosition = 52,
  presets = [25, 50, 75],
  className = "",
}: FlatCompareCardProps) {
  const [pos, setPos] = useState(
    Math.min(90, Math.max(10, defaultPosition)),
  );
  const [focused, setFocused] = useState(false);

  return (
    <div
      className={`flex h-full flex-col justify-between gap-5 rounded-card-xl bg-surface p-7 motion-safe:transition-colors motion-safe:duration-350 motion-safe:ease-atelier ${className}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          {eyebrow && (
            <span className="font-mono text-[10px] tracking-widest text-ink-3 uppercase">
              {eyebrow}
            </span>
          )}
          <h3 className="mt-1 text-lg font-semibold tracking-tight text-ink">
            {title}
          </h3>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="rounded-full bg-surface-2 px-2.5 py-1 text-[11px] font-medium text-ink-2">
            {beforeLabel}
          </span>
          <span className="text-[11px] text-ink-3">/</span>
          <span className="rounded-full bg-accent/14 px-2.5 py-1 text-[11px] font-semibold text-accent">
            {afterLabel}
          </span>
        </div>
      </div>

      <div className="relative h-56 w-full overflow-hidden rounded-[24px] bg-transparent select-none">
        <div
          className="absolute inset-0"
          style={{ clipPath: `inset(0 0 0 ${pos}%)` }}
        >
          {afterContent}
        </div>

        <div
          className="absolute inset-0"
          style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}
        >
          {beforeContent}
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 bottom-0 z-10 w-[2px] -translate-x-1/2 bg-accent"
          style={{ left: `${pos}%` }}
        >
          <div
            className={`absolute top-1/2 left-1/2 grid h-10 w-10 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 border-accent bg-surface text-accent motion-safe:transition-transform motion-safe:duration-150 motion-safe:ease-atelier ${
              focused ? "motion-safe:scale-110 outline-2 outline-accent/40 outline-offset-2" : ""
            }`}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M9 18l-6-6 6-6M15 6l6 6-6 6" />
            </svg>
          </div>
        </div>

        <input
          type="range"
          min={10}
          max={90}
          step={1}
          value={pos}
          aria-label="拖动调整对比分界线"
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onChange={(e) => setPos(Number(e.target.value))}
          className="absolute inset-0 z-20 h-full w-full cursor-ew-resize opacity-0"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="font-mono text-[11px] font-semibold text-ink-2 tabular-nums">
          分界线 {pos}% · {beforeLabel} {pos}% / {afterLabel} {100 - pos}%
        </span>

        <div className="flex items-center gap-1.5">
          {presets.map((preset) => {
            const active = pos === preset;
            return (
              <button
                key={preset}
                type="button"
                aria-pressed={active}
                onClick={() => setPos(preset)}
                className={`forma-action cursor-pointer rounded-full px-3 py-1 font-mono text-[11px] font-semibold tabular-nums focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                  active
                    ? "bg-accent text-accent-fg"
                    : "bg-surface-2 text-ink-2 hover:bg-surface-3 hover:text-ink"
                }`}
              >
                {preset}%
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
