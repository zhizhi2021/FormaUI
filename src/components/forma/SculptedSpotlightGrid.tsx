import { useState } from "react";

export interface SpotlightTileItem {
  id: string;
  tag: string;
  title: string;
  description: string;
  metric?: string;
}

export interface SculptedSpotlightGridProps {
  items: SpotlightTileItem[];
  onSelect?: (item: SpotlightTileItem) => void;
  className?: string;
}

/**
 * Pure-flat tonal spotlight grid (zero gradients, zero shadows).
 * Hovering or focusing a tile highlights it crisply while softly dimming distant siblings.
 */
export function SculptedSpotlightGrid({
  items,
  onSelect,
  className = "",
}: SculptedSpotlightGridProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  return (
    <div
      onMouseLeave={() => setHoveredId(null)}
      className={`grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 ${className}`}
    >
      {items.map((item) => {
        const isHot = hoveredId === item.id;
        const isDimmed = hoveredId !== null && !isHot;

        return (
          <button
            key={item.id}
            type="button"
            onMouseEnter={() => setHoveredId(item.id)}
            onFocus={() => setHoveredId(item.id)}
            onBlur={() => setHoveredId(null)}
            onClick={() => onSelect?.(item)}
            className={[
              "group flex min-h-[152px] min-w-0 cursor-pointer flex-col justify-between rounded-[24px] p-5 text-left",
              "motion-safe:transition-[background-color,color,opacity,transform] motion-safe:duration-300 motion-safe:ease-out-expo",
              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
              isHot
                ? "bg-accent text-accent-fg motion-safe:-translate-y-1"
                : "bg-surface text-ink",
              isDimmed ? "opacity-55" : "opacity-100",
            ].join(" ")}
          >
            <div className="flex items-center justify-between gap-2">
              <span
                className={`font-mono text-[10px] font-semibold tracking-widest uppercase ${
                  isHot ? "opacity-80" : "text-ink-3"
                }`}
              >
                {item.tag}
              </span>
              <span
                aria-hidden="true"
                className={`font-mono text-xs motion-safe:transition-transform motion-safe:duration-250 ${
                  isHot ? "translate-x-0.5 opacity-100" : "opacity-40"
                }`}
              >
                →
              </span>
            </div>

            <div className="space-y-1">
              <div className="flex items-baseline justify-between gap-2">
                <h4 className="truncate text-sm font-semibold tracking-tight">
                  {item.title}
                </h4>
                {item.metric && (
                  <span
                    className={`shrink-0 font-mono text-xs font-semibold tabular-nums ${
                      isHot ? "opacity-90" : "text-accent"
                    }`}
                  >
                    {item.metric}
                  </span>
                )}
              </div>
              <p
                className={`text-xs leading-relaxed ${
                  isHot ? "opacity-85" : "text-ink-2"
                }`}
              >
                {item.description}
              </p>
            </div>
          </button>
        );
      })}
    </div>
  );
}
