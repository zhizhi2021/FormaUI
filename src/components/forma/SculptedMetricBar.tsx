import { useState } from "react";

export interface MetricBarSegment {
  id: string;
  label: string;
  value: number;
  tone: "accent" | "ink" | "surface-3" | "ok" | "warn";
}

export interface SculptedMetricBarProps {
  title: string;
  subtitle?: string;
  segments: MetricBarSegment[];
  unit?: string;
  className?: string;
}

const BAR_BG: Record<MetricBarSegment["tone"], string> = {
  accent: "bg-accent",
  ink: "bg-ink",
  "surface-3": "bg-surface-3",
  ok: "bg-ok",
  warn: "bg-warn",
};

export function SculptedMetricBar({
  title,
  subtitle,
  segments,
  unit = "",
  className = "",
}: SculptedMetricBarProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [lockedId, setLockedId] = useState<string | null>(null);

  const activeId = hoveredId ?? lockedId;
  const total = segments.reduce((sum, s) => sum + s.value, 0) || 1;
  const activeSeg = segments.find((s) => s.id === activeId);

  const toggleLock = (id: string) => {
    setLockedId((prev) => (prev === id ? null : id));
  };

  return (
    <div
      className={`flex flex-col justify-between gap-6 rounded-card-xl bg-surface p-7 motion-safe:transition-colors motion-safe:duration-350 motion-safe:ease-atelier ${className}`}
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="font-mono text-[10px] tracking-widest text-ink-3 uppercase">
            Segmented Distribution
          </span>
          <h3 className="mt-1 text-lg font-semibold tracking-tight text-ink">
            {title}
          </h3>
          {subtitle && (
            <p className="mt-1 text-xs text-ink-2">{subtitle}</p>
          )}
        </div>

        <div className="text-right">
          <div className="text-2xl font-semibold tracking-tight text-ink tabular-nums">
            {activeSeg ? activeSeg.value : total}
            <span className="ml-0.5 text-sm font-medium text-ink-3">{unit}</span>
          </div>
          <div className="text-[11px] text-ink-3">
            {activeSeg ? activeSeg.label : "总计"}
          </div>
        </div>
      </div>

      {/* Horizontal segmented pill track */}
      <div
        className="flex h-5 w-full items-center gap-1.5"
        role="group"
        aria-label={title}
      >
        {segments.map((seg) => {
          const pct = Math.max((seg.value / total) * 100, 6);
          const isDim = activeId !== null && activeId !== seg.id;
          return (
            <button
              key={seg.id}
              type="button"
              aria-label={`${seg.label}: ${seg.value}${unit}`}
              aria-pressed={lockedId === seg.id}
              style={{ flexGrow: pct }}
              onMouseEnter={() => setHoveredId(seg.id)}
              onMouseLeave={() => setHoveredId(null)}
              onClick={() => toggleLock(seg.id)}
              className={[
                "h-full min-w-3 cursor-pointer rounded-full motion-safe:transition-[flex-grow,opacity,scale] motion-safe:duration-300 motion-safe:ease-atelier motion-safe:hover:scale-y-95 motion-safe:active:scale-y-90",
                "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                BAR_BG[seg.tone],
                isDim ? "opacity-25" : "opacity-100",
              ].join(" ")}
            />
          );
        })}
      </div>

      {/* Interactive pill legend */}
      <div className="flex flex-wrap gap-2">
        {segments.map((seg) => {
          const isLocked = lockedId === seg.id;
          const isActive = activeId === seg.id;
          const pct = Math.round((seg.value / total) * 100);
          return (
            <button
              key={seg.id}
              type="button"
              aria-pressed={isLocked}
              onMouseEnter={() => setHoveredId(seg.id)}
              onMouseLeave={() => setHoveredId(null)}
              onClick={() => toggleLock(seg.id)}
              className={[
                "inline-flex forma-action cursor-pointer items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium",
                "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                isLocked
                  ? "bg-surface-3 text-ink"
                  : isActive
                    ? "bg-surface-2 text-ink"
                    : "bg-bg text-ink-2 hover:bg-surface-2 hover:text-ink",
              ].join(" ")}
            >
              <span
                aria-hidden="true"
                className={`h-2 w-2 rounded-full ${BAR_BG[seg.tone]}`}
              />
              <span>{seg.label}</span>
              <span className="font-mono text-[10px] text-ink-3 tabular-nums">
                {pct}%
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
