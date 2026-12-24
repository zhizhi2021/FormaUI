import { useEffect, useState, type ReactNode } from "react";

export interface FabDockNavItem {
  id: string;
  label: string;
  icon: ReactNode;
}

export interface FabQuickAction {
  id: string;
  label: string;
  icon?: ReactNode;
  onClick: () => void;
}

export interface NotchedFabDockProps {
  items: FabDockNavItem[];
  activeId: string;
  onChange: (id: string) => void;
  quickActions: FabQuickAction[];
  fabLabel?: string;
  className?: string;
}

export function NotchedFabDock({
  items,
  activeId,
  onChange,
  quickActions,
  fabLabel = "展开快捷操作",
  className = "",
}: NotchedFabDockProps) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const half = Math.ceil(items.length / 2);
  const leftItems = items.slice(0, half);
  const rightItems = items.slice(half);

  const renderNavBtn = (item: FabDockNavItem) => {
    const active = item.id === activeId;
    return (
      <button
        key={item.id}
        type="button"
        title={item.label}
        aria-label={item.label}
        aria-pressed={active}
        onClick={() => onChange(item.id)}
        className={`relative z-20 grid h-10 w-10 shrink-0 forma-action cursor-pointer place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
          active
            ? "bg-accent/14 text-accent"
            : "text-ink-2 hover:bg-surface-2 hover:text-ink"
        }`}
      >
        {item.icon}
      </button>
    );
  };

  return (
    <div
      className={`relative rounded-[28px] bg-bg px-4 pt-20 pb-5 motion-safe:transition-colors motion-safe:duration-350 motion-safe:ease-atelier ${className}`}
    >
      <div className="relative mx-auto flex h-[64px] w-full max-w-[360px] items-stretch">
        {/* Left wing */}
        <div className="flex flex-1 items-center justify-around rounded-l-[26px] bg-surface pr-1 pl-2 motion-safe:transition-colors motion-safe:duration-350 motion-safe:ease-atelier">
          {leftItems.map(renderNavBtn)}
        </div>

        {/* Center C1-tangent SVG cradle bridge (r_shoulder=14, R_cradle=34, concentric with h-12 FAB R=24) */}
        <svg
          viewBox="-1 0 94 64"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none -mx-[1px] block h-[64px] w-[94px] shrink-0"
        >
          <path
            d="M -1 0 L 0.09 0 A 14 14 0 0 1 13.48 9.92 A 34 34 0 0 0 78.52 9.92 A 14 14 0 0 1 91.91 0 L 93 0 L 93 64 L -1 64 Z"
            className="fill-surface motion-safe:transition-colors motion-safe:duration-350 motion-safe:ease-atelier"
          />
        </svg>

        {/* Right wing */}
        <div className="flex flex-1 items-center justify-around rounded-r-[26px] bg-surface pr-2 pl-1 motion-safe:transition-colors motion-safe:duration-350 motion-safe:ease-atelier">
          {rightItems.map(renderNavBtn)}
        </div>

        {open && (
          <div
            role="menu"
            aria-label="快捷操作"
            className="forma-pop-in absolute bottom-[calc(100%+32px)] left-1/2 z-30 flex -translate-x-1/2 items-center gap-1 rounded-full border border-surface-3 bg-surface p-1.5 whitespace-nowrap motion-safe:transition-colors motion-safe:duration-350 motion-safe:ease-atelier"
          >
            {quickActions.map((action) => (
              <button
                key={action.id}
                type="button"
                role="menuitem"
                onClick={() => {
                  action.onClick();
                  setOpen(false);
                }}
                className="inline-flex forma-action cursor-pointer items-center gap-1.5 rounded-full bg-bg px-3 py-1.5 text-xs font-semibold text-ink hover:bg-accent hover:text-accent-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                {action.icon}
                <span>{action.label}</span>
              </button>
            ))}
          </div>
        )}

        <button
          type="button"
          aria-label={fabLabel}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="absolute -top-[24px] left-1/2 z-20 grid h-12 w-12 -translate-x-1/2 forma-action cursor-pointer place-items-center rounded-full bg-accent text-accent-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            aria-hidden="true"
            className={`motion-safe:transition-transform motion-safe:duration-250 motion-safe:ease-out-expo ${
              open ? "motion-safe:rotate-45" : ""
            }`}
          >
            <path className={open ? "motion-reduce:hidden" : undefined} d="M12 5v14M5 12h14" />
            {open && <path className="motion-safe:hidden" d="M7 7l10 10M7 17L17 7" />}
          </svg>
        </button>
      </div>
    </div>
  );
}
