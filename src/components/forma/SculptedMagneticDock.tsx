import { useState, type ReactNode } from "react";

export interface MagneticDockItem {
  id: string;
  label: string;
  icon: ReactNode;
  badge?: string | number;
}

export interface SculptedMagneticDockProps {
  items: MagneticDockItem[];
  activeId?: string;
  defaultActiveId?: string;
  onSelect?: (id: string) => void;
  ariaLabel?: string;
  className?: string;
}

/**
 * Pure-flat proximity-magnification floating dock.
 * Hovering an item smoothly magnifies it and its immediate neighbors along a cosine curve.
 */
export function SculptedMagneticDock({
  items,
  activeId: controlledActive,
  defaultActiveId,
  onSelect,
  ariaLabel = "磁吸导航坞",
  className = "",
}: SculptedMagneticDockProps) {
  const [internalActive, setInternalActive] = useState(
    defaultActiveId ?? items[0]?.id ?? ""
  );
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const currentActive =
    controlledActive !== undefined ? controlledActive : internalActive;

  const handleSelect = (id: string) => {
    if (controlledActive === undefined) setInternalActive(id);
    onSelect?.(id);
  };

  return (
    <nav
      aria-label={ariaLabel}
      onMouseLeave={() => setHoverIdx(null)}
      className={`inline-flex max-w-full items-end gap-1.5 rounded-full bg-surface px-3 py-2.5 sm:gap-2 sm:px-4 ${className}`}
    >
      {items.map((item, idx) => {
        const isActive = item.id === currentActive;
        const dist = hoverIdx === null ? 99 : Math.abs(hoverIdx - idx);
        const scale =
          dist === 0 ? 1.28 : dist === 1 ? 1.12 : dist === 2 ? 1.04 : 1;
        const lift = dist === 0 ? -6 : dist === 1 ? -2 : 0;

        return (
          <div
            key={item.id}
            className="relative flex flex-col items-center"
            onMouseEnter={() => setHoverIdx(idx)}
          >
            {/* Floating Pure-Flat Tooltip Pill */}
            <span
              role="tooltip"
              aria-hidden={hoverIdx !== idx}
              className={[
                "pointer-events-none absolute -top-9 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-full bg-ink px-2.5 py-1 text-[11px] font-semibold text-surface",
                "motion-safe:transition-[opacity,transform] motion-safe:duration-200 motion-safe:ease-out-expo",
                hoverIdx === idx
                  ? "translate-y-0 opacity-100"
                  : "translate-y-1 opacity-0",
              ].join(" ")}
            >
              {item.label}
            </span>

            <button
              type="button"
              aria-label={item.label}
              aria-current={isActive ? "page" : undefined}
              onFocus={() => setHoverIdx(idx)}
              onBlur={() => setHoverIdx(null)}
              onClick={() => handleSelect(item.id)}
              style={{
                transform: `translateY(${lift}px) scale(${scale})`,
              }}
              className={[
                "relative grid h-11 w-11 cursor-pointer place-items-center rounded-full",
                "motion-safe:transition-[transform,background-color,color] motion-safe:duration-250 motion-safe:ease-spring motion-safe:active:scale-95",
                "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                isActive
                  ? "bg-accent text-accent-fg"
                  : "bg-bg text-ink-2 hover:bg-surface-2 hover:text-ink",
              ].join(" ")}
            >
              {item.icon}
              {item.badge !== undefined && (
                <span className="absolute -top-0.5 -right-0.5 grid min-h-4 min-w-4 place-items-center rounded-full bg-promo px-1 font-mono text-[9px] font-bold text-promo-fg tabular-nums">
                  {item.badge}
                </span>
              )}
            </button>

            <span
              aria-hidden="true"
              className={[
                "mt-1.5 h-1 rounded-full bg-accent motion-safe:transition-[width,opacity] motion-safe:duration-250 motion-safe:ease-out-expo",
                isActive ? "w-3 opacity-100" : "w-1 opacity-0",
              ].join(" ")}
            />
          </div>
        );
      })}
    </nav>
  );
}
