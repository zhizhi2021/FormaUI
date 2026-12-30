import { useState } from "react";

export interface PriorityTaskItem {
  id: string;
  title: string;
  meta?: string;
}

export interface SculptedPriorityBoardProps {
  eyebrow?: string;
  title?: string;
  items: PriorityTaskItem[];
  onOrderChange?: (next: PriorityTaskItem[]) => void;
  className?: string;
}

/**
 * Pure-flat reorderable priority list with crisp spring-pop rank promotion feedback.
 */
export function SculptedPriorityBoard({
  eyebrow = "Kinetic Reorder",
  title = "推理路由优先级队列",
  items: initialItems,
  onOrderChange,
  className = "",
}: SculptedPriorityBoardProps) {
  const [list, setList] = useState(initialItems);
  const [lastMovedId, setLastMovedId] = useState<string | null>(null);
  const [moveTick, setMoveTick] = useState(0);

  const move = (idx: number, delta: -1 | 1) => {
    const target = idx + delta;
    if (target < 0 || target >= list.length) return;
    const next = [...list];
    const [picked] = next.splice(idx, 1);
    next.splice(target, 0, picked);
    setList(next);
    setLastMovedId(picked.id);
    setMoveTick((t) => t + 1);
    onOrderChange?.(next);
  };

  return (
    <section
      className={`flex min-w-0 flex-col gap-4 rounded-card-xl bg-surface p-6 text-ink sm:p-7 ${className}`}
    >
      <div>
        <span className="block font-mono text-[10px] font-semibold tracking-widest text-ink-3 uppercase">
          {eyebrow}
        </span>
        <h3 className="mt-1 text-base font-semibold tracking-tight">
          {title}
        </h3>
      </div>

      <div className="space-y-2">
        {list.map((item, idx) => {
          const moved = item.id === lastMovedId;
          return (
            <div
              key={`${item.id}-${moved ? moveTick : 0}`}
              className={[
                "flex items-center justify-between gap-3 rounded-[18px] bg-bg px-3.5 py-2.5",
                moved ? "forma-reorder-pop ring-1.5 ring-accent/60" : "",
              ].join(" ")}
            >
              <div className="flex min-w-0 items-center gap-3">
                <span
                  className={`grid h-6 w-6 shrink-0 place-items-center rounded-full font-mono text-[11px] font-bold tabular-nums ${
                    idx === 0
                      ? "bg-accent text-accent-fg"
                      : "bg-surface text-ink-2"
                  }`}
                >
                  {idx + 1}
                </span>
                <div className="min-w-0">
                  <div className="truncate text-xs font-semibold text-ink sm:text-[13px]">
                    {item.title}
                  </div>
                  {item.meta && (
                    <div className="truncate font-mono text-[10px] text-ink-3">
                      {item.meta}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  aria-label={`上移 ${item.title}`}
                  disabled={idx === 0}
                  onClick={() => move(idx, -1)}
                  className="forma-action grid h-7 w-7 cursor-pointer place-items-center rounded-full bg-surface text-xs text-ink-2 hover:bg-surface-2 hover:text-ink disabled:cursor-not-allowed disabled:opacity-35"
                >
                  ↑
                </button>
                <button
                  type="button"
                  aria-label={`下移 ${item.title}`}
                  disabled={idx === list.length - 1}
                  onClick={() => move(idx, 1)}
                  className="forma-action grid h-7 w-7 cursor-pointer place-items-center rounded-full bg-surface text-xs text-ink-2 hover:bg-surface-2 hover:text-ink disabled:cursor-not-allowed disabled:opacity-35"
                >
                  ↓
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
