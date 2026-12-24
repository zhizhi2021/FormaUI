import { useRef, useState, type KeyboardEvent } from "react";

export interface VaultFolderDetail {
  label: string;
  value: string;
}

export interface VaultFolderItem {
  id: string;
  tabLabel: string;
  eyebrow?: string;
  title: string;
  summary: string;
  metric?: string;
  badge?: string;
  details?: VaultFolderDetail[];
}

export interface VaultFolderStackProps {
  items: VaultFolderItem[];
  defaultActiveId?: string;
  onChange?: (id: string) => void;
  className?: string;
}

export function VaultFolderStack({
  items,
  defaultActiveId,
  onChange,
  className = "",
}: VaultFolderStackProps) {
  const [activeId, setActiveId] = useState(
    defaultActiveId ?? items[0]?.id ?? "",
  );
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const activeIdx = Math.max(
    0,
    items.findIndex((item) => item.id === activeId),
  );
  const activeItem = items[activeIdx];
  const isFirstActive = activeIdx === 0;

  const selectByIndex = (idx: number, focus = false) => {
    const next = items[idx];
    if (!next) return;
    setActiveId(next.id);
    onChange?.(next.id);
    if (focus) tabRefs.current[idx]?.focus();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    if (items.length === 0) return;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      selectByIndex((idx + 1) % items.length, true);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      selectByIndex((idx - 1 + items.length) % items.length, true);
    } else if (e.key === "Home") {
      e.preventDefault();
      selectByIndex(0, true);
    } else if (e.key === "End") {
      e.preventDefault();
      selectByIndex(items.length - 1, true);
    }
  };

  return (
    <div className={`flex h-full flex-col ${className}`}>
      <div
        role="tablist"
        aria-label="档案标签切换"
        className="forma-no-scrollbar flex h-[44px] shrink-0 items-end overflow-x-auto pr-[48px]"
      >
        {items.map((item, idx) => {
          const selected = idx === activeIdx;
          const isFirst = idx === 0;

          return (
            <button
              key={item.id}
              ref={(el) => {
                tabRefs.current[idx] = el;
              }}
              type="button"
              role="tab"
              id={`vault-tab-${item.id}`}
              aria-selected={selected}
              aria-controls={`vault-panel-${item.id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => selectByIndex(idx)}
              onKeyDown={(e) => handleKeyDown(e, idx)}
              className={[
                "relative h-[44px] shrink-0 cursor-pointer rounded-t-[20px] px-4 text-xs font-semibold whitespace-nowrap motion-safe:transition-[color,background-color,translate,scale] motion-safe:duration-350 motion-safe:ease-atelier focus-visible:z-20 focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-accent sm:px-5",
                selected
                  ? [
                      "z-10 bg-surface text-ink",
                      "after:pointer-events-none after:absolute after:-right-[18px] after:bottom-0 after:z-0 after:h-[18px] after:w-[18px] after:rounded-bl-[18px] after:bg-transparent after:shadow-[-6px_6px_0_6px_var(--surface)] motion-safe:after:transition-shadow motion-safe:after:duration-350 motion-safe:after:ease-atelier",
                      !isFirst
                        ? "before:pointer-events-none before:absolute before:bottom-0 before:-left-[18px] before:z-0 before:h-[18px] before:w-[18px] before:rounded-br-[18px] before:bg-transparent before:shadow-[6px_6px_0_6px_var(--surface)] motion-safe:before:transition-shadow motion-safe:before:duration-350 motion-safe:before:ease-atelier"
                        : "",
                    ].join(" ")
                  : "z-0 bg-transparent text-ink-3 hover:text-ink-2 motion-safe:hover:-translate-y-0.5 motion-safe:active:scale-[0.98]",
              ].join(" ")}
            >
              <span className="relative z-10">{item.tabLabel}</span>
            </button>
          );
        })}
      </div>

      {activeItem && (
        <div
          id={`vault-panel-${activeItem.id}`}
          role="tabpanel"
          aria-labelledby={`vault-tab-${activeItem.id}`}
          className={[
            "relative z-0 flex flex-1 flex-col justify-between gap-6 rounded-r-[28px] rounded-b-[28px] bg-surface p-7 motion-safe:transition-colors motion-safe:duration-350 motion-safe:ease-atelier",
            isFirstActive ? "rounded-tl-none" : "rounded-tl-[28px]",
          ].join(" ")}
        >
          <div key={activeItem.id} className="forma-panel-in space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                {activeItem.eyebrow && (
                  <span className="font-mono text-[10px] tracking-widest text-ink-3 uppercase">
                    {activeItem.eyebrow}
                  </span>
                )}
                <h3 className="mt-1 text-xl font-semibold tracking-tight text-ink">
                  {activeItem.title}
                </h3>
              </div>

              <div className="flex items-center gap-2">
                {activeItem.badge && (
                  <span className="rounded-full bg-accent/14 px-3 py-1 font-mono text-[11px] font-semibold text-accent">
                    {activeItem.badge}
                  </span>
                )}
                {activeItem.metric && (
                  <span className="text-2xl font-semibold tracking-tight text-ink tabular-nums">
                    {activeItem.metric}
                  </span>
                )}
              </div>
            </div>

            <p className="text-sm leading-relaxed text-ink-2">
              {activeItem.summary}
            </p>
          </div>

          {activeItem.details && activeItem.details.length > 0 && (
            <div
              key={`${activeItem.id}-details`}
              className="forma-panel-in grid grid-cols-1 gap-2.5 sm:grid-cols-2"
            >
              {activeItem.details.map((detail) => (
                <div
                  key={detail.label}
                  className="flex items-center justify-between gap-2 rounded-2xl bg-bg px-4 py-2.5 text-xs motion-safe:transition-colors motion-safe:duration-350 motion-safe:ease-atelier"
                >
                  <span className="text-ink-3">{detail.label}</span>
                  <span className="font-mono font-semibold text-ink tabular-nums">
                    {detail.value}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <div
        aria-hidden="true"
        className="mx-5 h-2.5 rounded-b-[16px] bg-surface-2 motion-safe:transition-colors motion-safe:duration-350 motion-safe:ease-atelier"
      />
      <div
        aria-hidden="true"
        className="mx-10 h-2 rounded-b-[14px] bg-surface-3 motion-safe:transition-colors motion-safe:duration-350 motion-safe:ease-atelier"
      />
    </div>
  );
}
