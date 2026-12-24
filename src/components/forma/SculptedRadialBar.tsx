import { useState } from "react";

export interface RadialBarItem {
  id: string;
  label: string;
  value: number;
  max?: number;
  colorClass?: string;
  detail?: string;
}

export interface SculptedRadialBarProps {
  eyebrow?: string;
  title: string;
  items: RadialBarItem[];
  centerLabel?: string;
  className?: string;
}

const DEFAULT_COLORS = ["stroke-accent", "stroke-ink", "stroke-ok", "stroke-warn"];
const DOT_COLORS: Record<string, string> = {
  "stroke-accent": "bg-accent",
  "stroke-ink": "bg-ink",
  "stroke-ok": "bg-ok",
  "stroke-warn": "bg-warn",
  "stroke-danger": "bg-danger",
  "stroke-surface-3": "bg-surface-3",
};

export function SculptedRadialBar({
  eyebrow,
  title,
  items,
  centerLabel = "平均达标",
  className = "",
}: SculptedRadialBarProps) {
  const [lockedId, setLockedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const activeId = hoveredId ?? lockedId;
  const activeItem = items.find((i) => i.id === activeId);

  const averagePct =
    items.length === 0
      ? 0
      : Math.round(
          items.reduce((sum, item) => {
            const max = item.max ?? 100;
            return sum + Math.min(100, Math.max(0, (item.value / max) * 100));
          }, 0) / items.length,
        );

  const displayPct = activeItem
    ? Math.round(
        Math.min(
          100,
          Math.max(0, (activeItem.value / (activeItem.max ?? 100)) * 100),
        ),
      )
    : averagePct;

  return (
    <div
      className={`flex h-full flex-col justify-between gap-5 rounded-card-xl bg-surface p-7 motion-safe:transition-colors motion-safe:duration-350 motion-safe:ease-atelier ${className}`}
    >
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

      <div className="relative mx-auto flex h-[184px] w-[184px] items-center justify-center">
        <svg
          viewBox="0 0 184 184"
          className="h-full w-full -rotate-90"
          role="img"
          aria-label={`${title} 同心圆环图`}
        >
          {items.map((item, idx) => {
            const r = Math.max(22, 76 - idx * 18);
            const circumference = 2 * Math.PI * r;
            const max = item.max ?? 100;
            const pct = Math.min(1, Math.max(0, item.value / max));
            const dashOffset = circumference * (1 - pct);
            const colorClass =
              item.colorClass ?? DEFAULT_COLORS[idx % DEFAULT_COLORS.length];
            const dimmed = activeId !== null && activeId !== item.id;

            return (
              <g
                key={item.id}
                className={`motion-safe:transition-opacity motion-safe:duration-200 motion-safe:ease-atelier ${
                  dimmed ? "opacity-25" : "opacity-100"
                }`}
              >
                <circle
                  cx="92"
                  cy="92"
                  r={r}
                  fill="none"
                  strokeWidth="11"
                  className="stroke-surface-2 motion-safe:transition-colors motion-safe:duration-350 motion-safe:ease-atelier"
                />
                <circle
                  cx="92"
                  cy="92"
                  r={r}
                  fill="none"
                  strokeWidth="11"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                  className={`${colorClass} motion-safe:transition-[stroke-dashoffset,stroke] motion-safe:duration-500 motion-safe:ease-out-expo`}
                />
              </g>
            );
          })}
        </svg>

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-2xl font-semibold tracking-tight text-ink tabular-nums">
            {displayPct}%
          </span>
          <span className="mt-0.5 text-[10px] font-medium text-ink-3">
            {activeItem ? activeItem.label : centerLabel}
          </span>
        </div>
      </div>

      <div
        className="space-y-1.5"
        onMouseLeave={() => setHoveredId(null)}
      >
        {items.map((item, idx) => {
          const colorClass =
            item.colorClass ?? DEFAULT_COLORS[idx % DEFAULT_COLORS.length];
          const dotClass = DOT_COLORS[colorClass] ?? "bg-accent";
          const pct = Math.round(
            Math.min(100, Math.max(0, (item.value / (item.max ?? 100)) * 100)),
          );
          const locked = lockedId === item.id;
          const dimmed = activeId !== null && activeId !== item.id;

          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={locked}
              onMouseEnter={() => setHoveredId(item.id)}
              onFocus={() => setHoveredId(item.id)}
              onBlur={() => setHoveredId(null)}
              onClick={() =>
                setLockedId((prev) => (prev === item.id ? null : item.id))
              }
              className={`flex w-full forma-action cursor-pointer items-center justify-between gap-2 rounded-full px-3 py-1.5 text-left text-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                locked ? "bg-bg" : "hover:bg-bg/70"
              } ${dimmed ? "opacity-45" : "opacity-100"}`}
            >
              <span className="flex min-w-0 items-center gap-2">
                <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${dotClass}`} />
                <span className="truncate font-medium text-ink">
                  {item.label}
                </span>
              </span>
              <span className="shrink-0 font-mono text-[11px] font-semibold text-ink-2 tabular-nums">
                {pct}%
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
