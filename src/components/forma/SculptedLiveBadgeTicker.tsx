import { useEffect, useState } from "react";

export interface TickerAnnouncement {
  id: string;
  tag: string;
  text: string;
  tone?: "accent" | "ok" | "warn" | "promo";
}

export interface SculptedLiveBadgeTickerProps {
  items: TickerAnnouncement[];
  intervalMs?: number;
  className?: string;
}

const TAG_TONE: Record<NonNullable<TickerAnnouncement["tone"]>, string> = {
  accent: "bg-accent/12 text-accent",
  ok: "bg-ok-soft text-ok",
  warn: "bg-warn-soft text-warn",
  promo: "bg-promo-soft text-promo",
};

/**
 * Pure-flat single-line vertical announcement ticker pill.
 */
export function SculptedLiveBadgeTicker({
  items,
  intervalMs = 3600,
  className = "",
}: SculptedLiveBadgeTickerProps) {
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  const count = items.length;
  const active = items[count ? idx % count : 0];

  useEffect(() => {
    if (paused || count <= 1) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const timer = window.setInterval(() => {
      setIdx((prev) => (prev + 1) % count);
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [count, intervalMs, paused]);

  if (!active) return null;

  return (
    <div
      role="region"
      aria-label="实时播报条"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className={`flex min-w-0 items-center justify-between gap-3 rounded-full bg-surface py-2 pr-2.5 pl-3.5 text-ink ${className}`}
    >
      <div
        key={active.id}
        className="forma-ticker-in flex min-w-0 flex-1 items-center gap-2.5"
      >
        <span
          className={`shrink-0 rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase ${
            TAG_TONE[active.tone ?? "accent"]
          }`}
        >
          {active.tag}
        </span>
        <span className="truncate text-xs font-medium text-ink sm:text-[13px]">
          {active.text}
        </span>
      </div>

      <div className="flex shrink-0 items-center gap-1">
        <span className="mr-1 hidden font-mono text-[10px] text-ink-3 tabular-nums sm:inline">
          {(idx % count) + 1}/{count}
        </span>
        <button
          type="button"
          aria-label="上一条播报"
          onClick={() => setIdx((prev) => (prev - 1 + count) % count)}
          className="forma-action grid h-7 w-7 cursor-pointer place-items-center rounded-full bg-bg text-xs text-ink-2 hover:bg-surface-2 hover:text-ink"
        >
          ↑
        </button>
        <button
          type="button"
          aria-label="下一条播报"
          onClick={() => setIdx((prev) => (prev + 1) % count)}
          className="forma-action grid h-7 w-7 cursor-pointer place-items-center rounded-full bg-bg text-xs text-ink-2 hover:bg-surface-2 hover:text-ink"
        >
          ↓
        </button>
      </div>
    </div>
  );
}
