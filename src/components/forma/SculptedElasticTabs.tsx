import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";

export interface ElasticTabItem {
  id: string;
  label: string;
  badge?: string | number;
  content: ReactNode;
}

export interface SculptedElasticTabsProps {
  items: ElasticTabItem[];
  activeId?: string;
  defaultActiveId?: string;
  onChange?: (id: string) => void;
  ariaLabel?: string;
  className?: string;
}

/**
 * Editorial pure-flat tabs with a ResizeObserver-measured spring sliding underline bar.
 */
export function SculptedElasticTabs({
  items,
  activeId: controlledId,
  defaultActiveId,
  onChange,
  ariaLabel = "弹性标签导航",
  className = "",
}: SculptedElasticTabsProps) {
  const [internalId, setInternalId] = useState(
    defaultActiveId ?? items[0]?.id ?? ""
  );
  const currentId = controlledId !== undefined ? controlledId : internalId;
  const activeIdx = Math.max(
    0,
    items.findIndex((i) => i.id === currentId)
  );
  const activeItem = items[activeIdx];

  const listRef = useRef<HTMLDivElement>(null);
  const btnRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [bar, setBar] = useState<{ left: number; width: number } | null>(null);
  const [ready, setReady] = useState(false);

  const measure = () => {
    const btn = btnRefs.current[activeIdx];
    const list = listRef.current;
    if (!btn || !list) return;
    setBar({ left: btn.offsetLeft, width: btn.offsetWidth });
  };

  useLayoutEffect(() => {
    measure();
    const id = window.requestAnimationFrame(() => setReady(true));
    return () => window.cancelAnimationFrame(id);
  }, [activeIdx, items.length]);

  useEffect(() => {
    const el = listRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [activeIdx]);

  const select = (id: string) => {
    if (controlledId === undefined) setInternalId(id);
    onChange?.(id);
  };

  return (
    <section
      className={`min-w-0 rounded-card-xl bg-surface p-6 text-ink sm:p-7 ${className}`}
    >
      <div
        ref={listRef}
        role="tablist"
        aria-label={ariaLabel}
        className="relative flex items-center gap-1 overflow-x-auto border-b border-surface-2 pb-2.5 forma-no-scrollbar"
      >
        {bar && (
          <span
            aria-hidden="true"
            style={{
              width: bar.width,
              transform: `translateX(${bar.left}px)`,
            }}
            className={[
              "pointer-events-none absolute bottom-0 left-0 h-[3px] rounded-full bg-accent",
              ready
                ? "motion-safe:transition-[transform,width] motion-safe:duration-350 motion-safe:ease-spring"
                : "",
            ].join(" ")}
          />
        )}

        {items.map((item, idx) => {
          const isActive = item.id === activeItem?.id;
          return (
            <button
              key={item.id}
              ref={(el) => {
                btnRefs.current[idx] = el;
              }}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => select(item.id)}
              className={[
                "inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap",
                "motion-safe:transition-colors motion-safe:duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                isActive ? "text-ink" : "text-ink-3 hover:text-ink",
              ].join(" ")}
            >
              <span>{item.label}</span>
              {item.badge !== undefined && (
                <span
                  className={`rounded-full px-2 py-0.5 font-mono text-[10px] tabular-nums ${
                    isActive
                      ? "bg-accent/12 text-accent"
                      : "bg-bg text-ink-3"
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {activeItem && (
        <div key={activeItem.id} role="tabpanel" className="forma-panel-in pt-5">
          {activeItem.content}
        </div>
      )}
    </section>
  );
}
