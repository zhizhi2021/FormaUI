import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

export interface FolderTabItem {
  id: string;
  label: string;
  content: ReactNode;
}

export interface FolderTabsCardProps {
  items: FolderTabItem[];
  activeId?: string;
  defaultTabId?: string;
  onChange?: (id: string) => void;
  ariaLabel?: string;
  className?: string;
}

export function FolderTabsCard({
  items,
  activeId: controlledActiveId,
  defaultTabId,
  onChange,
  ariaLabel = "标签切换",
  className = "",
}: FolderTabsCardProps) {
  const [internalId, setInternalId] = useState(defaultTabId ?? items[0]?.id);
  const isControlled = controlledActiveId !== undefined;
  const currentId = isControlled ? controlledActiveId : internalId;

  const baseId = useId();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const foundIndex = items.findIndex((i) => i.id === currentId);
  const activeIndex = foundIndex >= 0 ? foundIndex : 0;
  const activeItem = items[activeIndex];

  const selectByIndex = (idx: number, focus = false) => {
    const target = items[idx];
    if (!target) return;
    if (!isControlled) setInternalId(target.id);
    onChange?.(target.id);
    const el = tabRefs.current[idx];
    if (el) {
      if (focus) el.focus();
      el.scrollIntoView({ block: "nearest", inline: "nearest" });
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    if (items.length === 0) return;
    let nextIdx: number | null = null;

    if (e.key === "ArrowRight") {
      nextIdx = (idx + 1) % items.length;
    } else if (e.key === "ArrowLeft") {
      nextIdx = (idx - 1 + items.length) % items.length;
    } else if (e.key === "Home") {
      nextIdx = 0;
    } else if (e.key === "End") {
      nextIdx = items.length - 1;
    }

    if (nextIdx === null) return;
    e.preventDefault();
    selectByIndex(nextIdx, true);
  };

  return (
    <div className={`flex flex-col ${className}`}>
      <div
        className="forma-no-scrollbar flex h-[46px] shrink-0 items-end overflow-x-auto pr-[56px]"
        role="tablist"
        aria-label={ariaLabel}
      >
        {items.map((tab, idx) => {
          const isActive = tab.id === activeItem?.id;
          return (
            <button
              key={tab.id}
              ref={(el) => {
                tabRefs.current[idx] = el;
              }}
              id={`${baseId}-tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={isActive}
              tabIndex={isActive ? 0 : -1}
              onClick={() => selectByIndex(idx)}
              onKeyDown={(e) => handleKeyDown(e, idx)}
              className={[
                "relative h-[46px] shrink-0 cursor-pointer rounded-t-[22px] px-4 text-[13px] font-semibold whitespace-nowrap motion-safe:transition-[color,background-color,translate,scale] motion-safe:duration-350 motion-safe:ease-atelier sm:px-6",
                "focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-accent",
                isActive
                  ? [
                      "z-10 bg-surface text-ink",
                      "after:pointer-events-none after:absolute after:-right-[22px] after:bottom-0 after:h-[22px] after:w-[22px] after:rounded-bl-[22px] after:shadow-[-8px_8px_0_8px_var(--surface)] motion-safe:after:transition-shadow motion-safe:after:duration-350 motion-safe:after:ease-atelier",
                      idx > 0
                        ? "before:pointer-events-none before:absolute before:-left-[22px] before:bottom-0 before:h-[22px] before:w-[22px] before:rounded-br-[22px] before:shadow-[8px_8px_0_8px_var(--surface)] motion-safe:before:transition-shadow motion-safe:before:duration-350 motion-safe:before:ease-atelier"
                        : "",
                    ].join(" ")
                  : "bg-transparent text-ink-3 hover:text-ink-2 motion-safe:hover:-translate-y-0.5 motion-safe:active:scale-[0.98]",
              ].join(" ")}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div
        role="tabpanel"
        aria-labelledby={activeItem ? `${baseId}-tab-${activeItem.id}` : undefined}
        className={[
          "min-h-0 flex-1 bg-surface p-7 motion-safe:transition-colors motion-safe:duration-350 motion-safe:ease-atelier",
          "rounded-r-card-xl rounded-b-card-xl",
          activeIndex > 0 ? "rounded-tl-card-xl" : "rounded-tl-none",
        ].join(" ")}
      >
        <div key={activeItem?.id} className="forma-panel-in h-full">
          {activeItem?.content}
        </div>
      </div>
    </div>
  );
}
