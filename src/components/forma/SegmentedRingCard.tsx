import { useState } from "react";

export interface RingSegment {
  id: string;
  label: string;
  value: number;
  colorClass: string;
  dotClass?: string;
}

export interface SegmentedRingCardProps {
  title: string;
  segments: RingSegment[];
  unit?: string;
  centerLabel?: string;
  className?: string;
}

const STROKE_TO_BG: Record<string, string> = {
  "stroke-accent": "bg-accent",
  "stroke-ink": "bg-ink",
  "stroke-ink-2": "bg-ink-2",
  "stroke-ink-3": "bg-ink-3",
  "stroke-surface-2": "bg-surface-2",
  "stroke-surface-3": "bg-surface-3",
  "stroke-ok": "bg-ok",
  "stroke-warn": "bg-warn",
  "stroke-danger": "bg-danger",
};

export function SegmentedRingCard({
  title,
  segments,
  unit = "",
  centerLabel = "总计",
  className = "",
}: SegmentedRingCardProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [lockedId, setLockedId] = useState<string | null>(null);

  const activeId = hoveredId ?? lockedId;
  const total = segments.reduce((sum, s) => sum + s.value, 0) || 1;
  const activeSeg = segments.find((s) => s.id === activeId);

  const radius = 54;
  const strokeWidth = 13;
  const visualGap = 8;
  const circumference = 2 * Math.PI * radius;
  const deduct = segments.length > 1 ? strokeWidth + visualGap : 0;

  let offset = 0;

  const toggleLock = (id: string) => {
    setLockedId((prev) => (prev === id ? null : id));
  };

  return (
    <div
      className={`rounded-card-xl bg-surface p-7 motion-safe:transition-colors motion-safe:duration-350 motion-safe:ease-atelier ${className}`}
    >
      <span className="font-mono text-[10px] tracking-widest text-ink-3 uppercase">
        Breakdown / Ring
      </span>
      <h3 className="mt-1 mb-6 text-lg font-semibold tracking-tight text-ink">
        {title}
      </h3>

      <div className="flex flex-col items-center gap-6 sm:flex-row">
        <div className="relative h-36 w-36 shrink-0">
          <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90" aria-hidden="true">
            {segments.map((seg) => {
              const rawLen = (seg.value / total) * circumference;
              const dashLen = Math.max(rawLen - deduct, 0.5);
              const dashOffset = -(offset + deduct / 2);
              offset += rawLen;

              const isActive = activeId === seg.id;
              const isDim = activeId !== null && !isActive;

              return (
                <circle
                  key={seg.id}
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  strokeWidth={isActive ? strokeWidth + 2.5 : strokeWidth}
                  strokeLinecap="round"
                  strokeDasharray={`${dashLen} ${circumference}`}
                  strokeDashoffset={dashOffset}
                  onMouseEnter={() => setHoveredId(seg.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  onClick={() => toggleLock(seg.id)}
                  className={[
                    seg.colorClass,
                    "forma-action cursor-pointer",
                    isDim ? "opacity-25" : "opacity-100",
                  ].join(" ")}
                />
              );
            })}
          </svg>

          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-2xl font-semibold tracking-tight text-ink tabular-nums">
              {activeSeg
                ? `${Math.round((activeSeg.value / total) * 100)}%`
                : `${total}${unit}`}
            </span>
            <span className="mt-0.5 text-[11px] text-ink-3">
              {activeSeg ? activeSeg.label : centerLabel}
            </span>
          </div>
        </div>

        <div className="flex w-full flex-col gap-2">
          {segments.map((seg) => {
            const isLocked = lockedId === seg.id;
            const isActive = activeId === seg.id;
            const dotClass =
              seg.dotClass ?? STROKE_TO_BG[seg.colorClass] ?? "bg-accent";
            return (
              <button
                key={seg.id}
                type="button"
                aria-pressed={isLocked}
                onMouseEnter={() => setHoveredId(seg.id)}
                onMouseLeave={() => setHoveredId(null)}
                onClick={() => toggleLock(seg.id)}
                className={[
                  "flex forma-action cursor-pointer items-center justify-between rounded-2xl px-3.5 py-2.5 text-left text-[13px]",
                  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                  isLocked
                    ? "bg-surface-3"
                    : isActive
                      ? "bg-surface-2"
                      : "hover:bg-bg",
                ].join(" ")}
              >
                <span className="flex items-center gap-2.5 font-medium text-ink">
                  <i className={`h-2.5 w-2.5 shrink-0 rounded-full ${dotClass}`} />
                  {seg.label}
                </span>
                <span className="font-mono text-xs text-ink-3 tabular-nums">
                  {Math.round((seg.value / total) * 100)}%
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
