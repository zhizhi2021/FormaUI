import { useState } from "react";

export interface ReactionItem {
  id: string;
  label: string;
  count: number;
  reacted?: boolean;
}

export interface SculptedReactionBarProps {
  items: ReactionItem[];
  onToggle?: (id: string, reacted: boolean) => void;
  className?: string;
}

function ReactionGlyph({ id }: { id: string }) {
  if (id === "star") {
    return (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 2l3.1 6.3 7 1-5 4.9 1.2 7L12 17.8 5.7 21.2l1.2-7-5-4.9 7-1z" />
      </svg>
    );
  }
  if (id === "spark") {
    return (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M13 2L3 14h9l-1 8 10-12h-9z" />
      </svg>
    );
  }
  if (id === "rocket") {
    return (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 19V5M5 12l7-7 7 7" />
      </svg>
    );
  }
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 6L9 17l-5-5" />
    </svg>
  );
}

/**
 * Pure-flat kinetic reaction bar with spring pop and floating `+1` feedback chip.
 */
export function SculptedReactionBar({
  items: initialItems,
  onToggle,
  className = "",
}: SculptedReactionBarProps) {
  const [items, setItems] = useState(initialItems);
  const [burst, setBurst] = useState<Record<string, number>>({});

  const toggle = (id: string) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const nextReacted = !item.reacted;
        if (nextReacted) {
          setBurst((b) => ({ ...b, [id]: (b[id] ?? 0) + 1 }));
        }
        onToggle?.(id, nextReacted);
        return {
          ...item,
          reacted: nextReacted,
          count: item.count + (nextReacted ? 1 : -1),
        };
      })
    );
  };

  return (
    <div
      role="group"
      aria-label="互动反馈条"
      className={`flex flex-wrap items-center gap-2 ${className}`}
    >
      {items.map((item) => {
        const active = !!item.reacted;
        const burstKey = burst[item.id] ?? 0;

        return (
          <button
            key={item.id}
            type="button"
            aria-pressed={active}
            onClick={() => toggle(item.id)}
            className={[
              "relative inline-flex h-10 cursor-pointer items-center gap-2 rounded-full px-3.5 text-xs font-semibold",
              "motion-safe:transition-[background-color,color,transform] motion-safe:duration-250 motion-safe:ease-spring motion-safe:active:scale-[0.94]",
              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
              active
                ? "bg-accent text-accent-fg"
                : "bg-bg text-ink-2 hover:bg-surface-2 hover:text-ink",
            ].join(" ")}
          >
            {burstKey > 0 && active && (
              <span
                key={burstKey}
                aria-hidden="true"
                className="forma-float-up pointer-events-none absolute -top-1 left-1/2 rounded-full bg-ok px-2 py-0.5 font-mono text-[10px] font-bold text-accent-fg"
              >
                +1
              </span>
            )}
            <span className={active ? "forma-spring-pop" : undefined}>
              <ReactionGlyph id={item.id} />
            </span>
            <span>{item.label}</span>
            <span
              className={`rounded-full px-2 py-0.5 font-mono text-[10px] tabular-nums ${
                active ? "bg-accent-fg/18 text-accent-fg" : "bg-surface text-ink"
              }`}
            >
              {item.count}
            </span>
          </button>
        );
      })}
    </div>
  );
}
