import { useState, type ReactNode } from "react";

export interface OrbitDeckCard {
  id: string;
  eyebrow?: string;
  title: string;
  description: string;
  metric?: string;
  badge?: string;
  visual?: ReactNode;
}

export interface SculptedOrbitDeckProps {
  cards: OrbitDeckCard[];
  activeIndex?: number;
  onIndexChange?: (index: number) => void;
  ariaLabel?: string;
  className?: string;
}

/**
 * Pure-flat 3-layer tonal stacked card deck (zero box-shadow).
 * Uses concentric surface steps (bg-surface / bg-surface-2 / bg-surface-3) to convey depth.
 */
export function SculptedOrbitDeck({
  cards,
  activeIndex: controlledIndex,
  onIndexChange,
  ariaLabel = "层叠卡片堆",
  className = "",
}: SculptedOrbitDeckProps) {
  const [internalIdx, setInternalIdx] = useState(0);
  const count = cards.length;
  const current =
    count === 0
      ? 0
      : ((controlledIndex !== undefined ? controlledIndex : internalIdx) %
          count +
          count) %
        count;

  const setIndex = (next: number) => {
    if (count === 0) return;
    const normalized = ((next % count) + count) % count;
    if (controlledIndex === undefined) setInternalIdx(normalized);
    onIndexChange?.(normalized);
  };

  if (count === 0) return null;

  const active = cards[current];
  const next1 = count > 1 ? cards[(current + 1) % count] : null;
  const next2 = count > 2 ? cards[(current + 2) % count] : null;

  return (
    <div
      role="region"
      aria-label={ariaLabel}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") setIndex(current + 1);
        else if (e.key === "ArrowLeft") setIndex(current - 1);
      }}
      className={`min-w-0 space-y-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent ${className}`}
    >
      {/* 3-Layer Pure-Flat Tonal Stack */}
      <div className="relative pt-6">
        {next2 && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-7 top-0 h-16 rounded-card-lg bg-surface-3/85 motion-safe:transition-transform motion-safe:duration-350 motion-safe:ease-out-expo"
          />
        )}
        {next1 && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-3.5 top-3 h-16 rounded-card-lg bg-surface-2 motion-safe:transition-transform motion-safe:duration-350 motion-safe:ease-out-expo"
          />
        )}

        <div
          key={active.id}
          onClick={() => setIndex(current + 1)}
          className="forma-deck-promote relative z-10 flex min-h-[196px] cursor-pointer flex-col justify-between gap-4 rounded-card-xl bg-surface p-6 text-ink select-none sm:p-7"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 space-y-1">
              {active.eyebrow && (
                <span className="block font-mono text-[10px] font-semibold tracking-widest text-ink-3 uppercase">
                  {active.eyebrow}
                </span>
              )}
              <h3 className="text-lg font-semibold tracking-tight text-ink sm:text-xl">
                {active.title}
              </h3>
            </div>

            {active.badge && (
              <span className="shrink-0 rounded-full bg-bg px-3 py-1 font-mono text-[11px] font-semibold text-accent">
                {active.badge}
              </span>
            )}
          </div>

          <div className="flex items-end justify-between gap-4">
            <p className="min-w-0 flex-1 text-xs leading-relaxed text-ink-2 sm:text-sm">
              {active.description}
            </p>
            {active.metric && (
              <span className="shrink-0 font-mono text-2xl font-semibold tracking-tight text-ink tabular-nums">
                {active.metric}
              </span>
            )}
            {active.visual && <div className="shrink-0">{active.visual}</div>}
          </div>
        </div>
      </div>

      {/* Controls & Progress Pills */}
      <div className="flex items-center justify-between gap-3 px-1">
        <div className="flex items-center gap-1.5">
          {cards.map((card, idx) => {
            const selected = idx === current;
            return (
              <button
                key={card.id}
                type="button"
                aria-label={`切换到第 ${idx + 1} 张：${card.title}`}
                aria-current={selected ? "true" : undefined}
                onClick={() => setIndex(idx)}
                className={[
                  "h-2 cursor-pointer rounded-full motion-safe:transition-[width,background-color] motion-safe:duration-300 motion-safe:ease-spring",
                  selected ? "w-7 bg-accent" : "w-2 bg-surface-3 hover:bg-ink-3",
                ].join(" ")}
              />
            );
          })}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            aria-label="上一张"
            onClick={() => setIndex(current - 1)}
            className="forma-action grid h-8 w-8 cursor-pointer place-items-center rounded-full bg-surface text-ink-2 hover:bg-surface-2 hover:text-ink"
          >
            ←
          </button>
          <span className="px-1 font-mono text-[11px] font-semibold text-ink-3 tabular-nums">
            {current + 1} / {count}
          </span>
          <button
            type="button"
            aria-label="下一张"
            onClick={() => setIndex(current + 1)}
            className="forma-action grid h-8 w-8 cursor-pointer place-items-center rounded-full bg-surface text-ink-2 hover:bg-surface-2 hover:text-ink"
          >
            →
          </button>
        </div>
      </div>
    </div>
  );
}
