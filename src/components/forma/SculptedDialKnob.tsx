import { useRef, useState } from "react";

export interface SculptedDialKnobProps {
  eyebrow?: string;
  title?: string;
  value?: number;
  defaultValue?: number;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  onChange?: (next: number) => void;
  className?: string;
}

const PRESETS = [25, 50, 75, 100];

/**
 * Pure-flat tactile SVG rotary dial knob.
 * Supports pointer vertical drag, keyboard arrow keys, and quick preset pills.
 */
export function SculptedDialKnob({
  eyebrow = "Rotary Control",
  title = "GPU 功耗上限",
  value: controlledValue,
  defaultValue = 68,
  min = 0,
  max = 100,
  step = 1,
  unit = "%",
  onChange,
  className = "",
}: SculptedDialKnobProps) {
  const [internalVal, setInternalVal] = useState(defaultValue);
  const [dragging, setDragging] = useState(false);
  const dragStartRef = useRef<{ y: number; startVal: number } | null>(null);

  const current = controlledValue !== undefined ? controlledValue : internalVal;
  const clamped = Math.min(max, Math.max(min, current));
  const ratio = max > min ? (clamped - min) / (max - min) : 0;

  const commit = (raw: number) => {
    const snapped = Math.round(raw / step) * step;
    const next = Math.min(max, Math.max(min, snapped));
    if (controlledValue === undefined) setInternalVal(next);
    onChange?.(next);
  };

  // 270-degree sweep from -135deg to +135deg
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const sweepLength = circumference * 0.75;
  const dashOffset = sweepLength * (1 - ratio);
  const angleDeg = -135 + ratio * 270;

  return (
    <section
      className={`flex min-w-0 flex-col items-center justify-between gap-4 rounded-card-xl bg-surface p-6 text-ink sm:p-7 ${className}`}
    >
      <div className="flex w-full items-start justify-between gap-2">
        <div>
          <span className="block font-mono text-[10px] font-semibold tracking-widest text-ink-3 uppercase">
            {eyebrow}
          </span>
          <h3 className="mt-1 text-base font-semibold tracking-tight">
            {title}
          </h3>
        </div>
        <span className="rounded-full bg-bg px-2.5 py-1 font-mono text-[10px] text-ink-3">
          上下拖拽 / 方向键
        </span>
      </div>

      {/* Rotary SVG Dial */}
      <div
        role="slider"
        tabIndex={0}
        aria-label={title}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={clamped}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          setDragging(true);
          dragStartRef.current = { y: e.clientY, startVal: clamped };
        }}
        onPointerMove={(e) => {
          if (!dragStartRef.current) return;
          const dy = dragStartRef.current.y - e.clientY;
          const delta = Math.round((dy / 140) * (max - min));
          commit(dragStartRef.current.startVal + delta);
        }}
        onPointerUp={() => {
          setDragging(false);
          dragStartRef.current = null;
        }}
        onPointerCancel={() => {
          setDragging(false);
          dragStartRef.current = null;
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowUp" || e.key === "ArrowRight") {
            e.preventDefault();
            commit(clamped + step * 5);
          } else if (e.key === "ArrowDown" || e.key === "ArrowLeft") {
            e.preventDefault();
            commit(clamped - step * 5);
          }
        }}
        className={[
          "relative grid h-36 w-36 cursor-ns-resize place-items-center rounded-full select-none",
          "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent",
          dragging ? "motion-safe:scale-[1.03]" : "",
          "motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-spring",
        ].join(" ")}
      >
        <svg viewBox="0 0 132 132" className="h-full w-full" aria-hidden="true">
          {/* Background 270deg track */}
          <circle
            cx="66"
            cy="66"
            r={radius}
            fill="none"
            stroke="currentColor"
            className="text-surface-2"
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={`${sweepLength} ${circumference}`}
            transform="rotate(135 66 66)"
          />
          {/* Active progress arc */}
          <circle
            cx="66"
            cy="66"
            r={radius}
            fill="none"
            stroke="currentColor"
            className="text-accent motion-safe:transition-[stroke-dashoffset] motion-safe:duration-250 motion-safe:ease-out-expo"
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={`${sweepLength} ${circumference}`}
            strokeDashoffset={dashOffset}
            transform="rotate(135 66 66)"
          />
          {/* Inner pure-flat knob cap */}
          <circle cx="66" cy="66" r="36" className="fill-bg" />
          {/* Rotating indicator dot */}
          <g
            style={{
              transform: `rotate(${angleDeg}deg)`,
              transformOrigin: "66px 66px",
            }}
            className="motion-safe:transition-transform motion-safe:duration-250 motion-safe:ease-out-expo"
          >
            <circle cx="66" cy="39" r="3.5" className="fill-accent" />
          </g>
        </svg>

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-mono text-2xl font-semibold tracking-tight text-ink tabular-nums">
            {clamped}
            <span className="text-xs font-medium text-ink-3">{unit}</span>
          </span>
        </div>
      </div>

      {/* Quick Preset Pills */}
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        {PRESETS.map((p) => {
          const val = Math.round(min + ((max - min) * p) / 100);
          const active = Math.abs(clamped - val) <= step;
          return (
            <button
              key={p}
              type="button"
              onClick={() => commit(val)}
              className={[
                "forma-action cursor-pointer rounded-full px-3 py-1 font-mono text-[11px] font-semibold tabular-nums",
                active
                  ? "bg-accent text-accent-fg"
                  : "bg-bg text-ink-2 hover:bg-surface-2 hover:text-ink",
              ].join(" ")}
            >
              {p}%
            </button>
          );
        })}
      </div>
    </section>
  );
}
