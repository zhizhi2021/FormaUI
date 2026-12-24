import { useId, useState, type ReactNode } from "react";

export interface AccordionItem {
  id: string;
  title: string;
  meta?: string;
  content: ReactNode;
}

export interface SculptedAccordionProps {
  items: AccordionItem[];
  openIds?: string[];
  defaultOpenId?: string;
  onOpenIdsChange?: (ids: string[]) => void;
  allowMultiple?: boolean;
  className?: string;
}

export function SculptedAccordion({
  items,
  openIds: controlledOpenIds,
  defaultOpenId,
  onOpenIdsChange,
  allowMultiple = false,
  className = "",
}: SculptedAccordionProps) {
  const [internalOpenIds, setInternalOpenIds] = useState<string[]>(
    defaultOpenId ? [defaultOpenId] : []
  );
  const isControlled = controlledOpenIds !== undefined;
  const currentOpenIds = isControlled ? controlledOpenIds : internalOpenIds;
  const baseId = useId();

  const toggle = (id: string) => {
    const exists = currentOpenIds.includes(id);
    const next = allowMultiple
      ? exists
        ? currentOpenIds.filter((item) => item !== id)
        : [...currentOpenIds, id]
      : exists
        ? []
        : [id];

    if (!isControlled) setInternalOpenIds(next);
    onOpenIdsChange?.(next);
  };

  return (
    <div className={`flex flex-col gap-3 ${className}`}>
      {items.map((item) => {
        const isOpen = currentOpenIds.includes(item.id);
        const triggerId = `${baseId}-trigger-${item.id}`;
        const panelId = `${baseId}-panel-${item.id}`;

        return (
          <div
            key={item.id}
            className="overflow-hidden rounded-[24px] bg-surface motion-safe:transition-colors motion-safe:duration-300 motion-safe:ease-atelier"
          >
            <button
              id={triggerId}
              type="button"
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => toggle(item.id)}
              className="group flex w-full cursor-pointer items-center justify-between gap-4 rounded-[24px] px-6 py-4.5 text-left motion-safe:transition-colors motion-safe:duration-200 hover:bg-surface-2/40 focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-accent"
            >
              <div className="flex items-center gap-3">
                <span className="text-[15px] font-semibold tracking-tight text-ink">
                  {item.title}
                </span>
                {item.meta && (
                  <span className="hidden rounded-full bg-surface-2 px-2.5 py-0.5 font-mono text-[10px] text-ink-3 sm:inline-block">
                    {item.meta}
                  </span>
                )}
              </div>

              <span
                aria-hidden="true"
                className={[
                  "grid h-8 w-8 shrink-0 place-items-center rounded-full motion-safe:transition-[transform,translate,scale,rotate,background-color,color] motion-safe:duration-350 motion-safe:ease-spring motion-safe:group-active:scale-90",
                  isOpen
                    ? "motion-safe:rotate-45 bg-accent text-accent-fg"
                    : "bg-surface-2 text-ink group-hover:bg-surface-3",
                ].join(" ")}
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                >
                  <path className={isOpen ? "motion-reduce:hidden" : undefined} d="M12 5v14M5 12h14" />
                  {isOpen && <path className="motion-safe:hidden" d="M5 12h14" />}
                </svg>
              </span>
            </button>

            <div
              id={panelId}
              role="region"
              aria-labelledby={triggerId}
              className={[
                "grid motion-safe:transition-[grid-template-rows,opacity] motion-safe:duration-300 motion-safe:ease-atelier",
                isOpen
                  ? "grid-rows-[1fr] opacity-100"
                  : "grid-rows-[0fr] opacity-0",
              ].join(" ")}
            >
              <div className="overflow-hidden">
                <div className="px-6 pt-0 pb-5 text-[13px] leading-relaxed text-ink-2">
                  {item.content}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
