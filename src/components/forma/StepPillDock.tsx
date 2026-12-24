import { useState, type ReactNode } from "react";
import { FlatTooltip } from "./FlatTooltip";

export interface DockItem {
  id: string;
  label: string;
  icon: ReactNode;
  badge?: boolean;
}

export interface StepPillDockProps {
  items: DockItem[];
  activeId?: string;
  defaultActiveId?: string;
  onChange?: (id: string) => void;
  ariaLabel?: string;
  surface?: "bg" | "surface";
  className?: string;
}

export function StepPillDock({
  items,
  activeId: controlledActiveId,
  defaultActiveId,
  onChange,
  ariaLabel = "胶囊导航栏",
  surface = "bg",
  className = "",
}: StepPillDockProps) {
  const [internalId, setInternalId] = useState(
    defaultActiveId ?? items[0]?.id
  );
  const isControlled = controlledActiveId !== undefined;
  const currentId = isControlled ? controlledActiveId : internalId;

  const select = (id: string) => {
    if (!isControlled) setInternalId(id);
    onChange?.(id);
  };

  return (
    <nav
      aria-label={ariaLabel}
      className={[
        "inline-flex items-center gap-1 rounded-full p-1.5 motion-safe:transition-colors motion-safe:duration-350 motion-safe:ease-atelier",
        surface === "surface" ? "bg-surface" : "bg-bg",
        className,
      ].join(" ")}
    >
      {items.map((item) => {
        const isActive = item.id === currentId;
        const btn = (
          <button
            type="button"
            aria-current={isActive ? "page" : undefined}
            aria-label={item.label}
            onClick={() => select(item.id)}
            className={[
              "relative inline-flex h-10 forma-action cursor-pointer items-center justify-center rounded-full text-xs font-semibold",
              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
              isActive
                ? "gap-2 bg-accent px-4 text-accent-fg"
                : "w-10 text-ink-2 hover:bg-surface-2 hover:text-ink",
            ].join(" ")}
          >
            <span className="forma-action-icon shrink-0" aria-hidden="true">
              {item.icon}
            </span>
            {isActive && (
              <span className="forma-panel-in whitespace-nowrap">
                {item.label}
              </span>
            )}
            {item.badge && !isActive && (
              <span
                aria-hidden="true"
                className="absolute top-2 right-2 h-1.5 w-1.5 rounded-full bg-accent"
              />
            )}
          </button>
        );

        return isActive ? (
          <span key={item.id}>{btn}</span>
        ) : (
          <FlatTooltip key={item.id} content={item.label} placement="top">
            {btn}
          </FlatTooltip>
        );
      })}
    </nav>
  );
}
