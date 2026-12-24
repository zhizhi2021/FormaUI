import { useState } from "react";
import { RollingCounter } from "./RollingCounter";

export interface SquircleDialCardProps {
  title: string;
  subtitle?: string;
  value?: number;
  defaultValue?: number;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  onChange?: (next: number) => void;
  className?: string;
}

const CX = 90;
const CY = 90;
const R = 64;
const START_DEG = 150;
const SWEEP_DEG = 240;

function polar(deg: number, radius: number) {
  const rad = (deg * Math.PI) / 180;
  return {
    x: CX + radius * Math.cos(rad),
    y: CY + radius * Math.sin(rad),
  };
}

const START_PT = polar(START_DEG, R);
const END_PT = polar(START_DEG + SWEEP_DEG, R);
const ARC_PATH = `M ${START_PT.x.toFixed(2)} ${START_PT.y.toFixed(2)} A ${R} ${R} 0 1 1 ${END_PT.x.toFixed(2)} ${END_PT.y.toFixed(2)}`;
const TICKS = Array.from({ length: 13 }, (_, idx) => START_DEG + idx * 20);

export function SquircleDialCard({
  title,
  subtitle,
  value: controlledValue,
  defaultValue = 65,
  min = 0,
  max = 100,
  step = 5,
  unit = "%",
  onChange,
  className = "",
}: SquircleDialCardProps) {
  const [internalValue, setInternalValue] = useState(defaultValue);
  const isControlled = controlledValue !== undefined;
  const currentValue = isControlled ? controlledValue : internalValue;

  const span = Math.max(max - min, 1);
  const pct = Math.max(0, Math.min(100, ((currentValue - min) / span) * 100));
  const knobPt = polar(START_DEG + (pct / 100) * SWEEP_DEG, R);

  const setVal = (next: number) => {
    const clamped = Math.max(min, Math.min(max, next));
    if (!isControlled) setInternalValue(clamped);
    onChange?.(clamped);
  };

  return (
    <div
      className={`flex flex-col items-center justify-between rounded-card-xl bg-surface p-6 text-center motion-safe:transition-colors motion-safe:duration-350 motion-safe:ease-atelier ${className}`}
    >
      <div>
        <div className="text-[13px] font-semibold tracking-tight text-ink">
          {title}
        </div>
        {subtitle && (
          <div className="mt-0.5 text-[11px] text-ink-3">{subtitle}</div>
        )}
      </div>

      <div className="relative my-2 h-[156px] w-[180px]">
        <svg viewBox="0 0 180 162" className="h-full w-full" aria-hidden="true">
          {TICKS.map((deg, idx) => {
            const p1 = polar(deg, R + 13);
            const p2 = polar(deg, R + 18);
            const tickActive = (idx / (TICKS.length - 1)) * 100 <= pct;
            return (
              <line
                key={deg}
                x1={p1.x}
                y1={p1.y}
                x2={p2.x}
                y2={p2.y}
                strokeWidth="3"
                strokeLinecap="round"
                className={tickActive ? "stroke-accent motion-safe:transition-colors motion-safe:duration-200" : "stroke-surface-3 motion-safe:transition-colors motion-safe:duration-200"}
              />
            );
          })}

          <path
            d={ARC_PATH}
            fill="none"
            pathLength={100}
            strokeWidth="14"
            strokeLinecap="round"
            className="stroke-surface-2"
          />

          {pct > 0 && (
            <path
              d={ARC_PATH}
              fill="none"
              pathLength={100}
              strokeWidth="14"
              strokeLinecap="round"
              strokeDasharray={`${pct} 100`}
              className="stroke-accent motion-safe:transition-[stroke-dasharray] motion-safe:duration-300 motion-safe:ease-atelier"
            />
          )}

          <circle
            cx={knobPt.x}
            cy={knobPt.y}
            r="5.5"
            className={pct > 0 ? "fill-accent-fg" : "fill-ink-3"}
          />
        </svg>

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center pt-3">
          <span className="text-3xl font-semibold tracking-tight text-ink">
            <RollingCounter value={currentValue} duration={280} suffix={unit} />
          </span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          aria-label="减少数值"
          disabled={currentValue <= min}
          onClick={() => setVal(currentValue - step)}
          className="grid h-9 w-9 forma-action cursor-pointer place-items-center rounded-full bg-surface-2 text-ink hover:bg-surface-3 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
            <path d="M6 12h12" />
          </svg>
        </button>

        <span className="min-w-12 rounded-full bg-bg px-3 py-1 font-mono text-[11px] font-medium text-ink-3 tabular-nums">
          {min}–{max}
        </span>

        <button
          type="button"
          aria-label="增加数值"
          disabled={currentValue >= max}
          onClick={() => setVal(currentValue + step)}
          className="grid h-9 w-9 forma-action cursor-pointer place-items-center rounded-full bg-accent text-accent-fg hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
            <path d="M12 6v12M6 12h12" />
          </svg>
        </button>
      </div>
    </div>
  );
}
