import { useState, type ReactNode } from "react";

export interface SidebarNavItem {
  id: string;
  label: string;
  icon: ReactNode;
  badge?: string | number;
  group?: string;
}

export interface FlatSidebarNavProps {
  brand?: string;
  items: SidebarNavItem[];
  activeId: string;
  onChange: (id: string) => void;
  collapsed?: boolean;
  onCollapsedChange?: (next: boolean) => void;
  defaultCollapsed?: boolean;
  className?: string;
}

export function FlatSidebarNav({
  brand = "Forma",
  items,
  activeId,
  onChange,
  collapsed: controlledCollapsed,
  onCollapsedChange,
  defaultCollapsed = false,
  className = "",
}: FlatSidebarNavProps) {
  const [internalCollapsed, setInternalCollapsed] = useState(defaultCollapsed);
  const collapsed =
    controlledCollapsed !== undefined ? controlledCollapsed : internalCollapsed;
  const toggleCollapsed = () => {
    const next = !collapsed;
    if (controlledCollapsed === undefined) {
      setInternalCollapsed(next);
    }
    onCollapsedChange?.(next);
  };

  const groups = Array.from(new Set(items.map((i) => i.group ?? "")));
  const lang = typeof document !== "undefined" ? document.documentElement.lang : "zh-CN";
  const navAria =
    lang === "en-US"
      ? "Sidebar navigation"
      : lang === "ru-RU"
      ? "Боковая навигация"
      : lang === "zh-TW"
      ? "側邊導覽"
      : "侧边导航";
  const toggleAria =
    lang === "en-US"
      ? collapsed
        ? "Expand sidebar"
        : "Collapse sidebar"
      : lang === "ru-RU"
      ? collapsed
        ? "Развернуть меню"
        : "Свернуть меню"
      : lang === "zh-TW"
      ? collapsed
        ? "展開側邊欄"
        : "收起側邊欄"
      : collapsed
      ? "展开侧边栏"
      : "收起侧边栏";

  return (
    <aside
      aria-label={navAria}
      data-collapsed={collapsed ? "true" : "false"}
      className={[
        "flex flex-col justify-between gap-4 overflow-hidden rounded-[28px] bg-bg p-3 transition-[width,background-color] duration-300 ease-atelier",
        collapsed ? "w-[68px]" : "w-[224px]",
        className,
      ].join(" ")}
    >
      <div className="space-y-4">
        <div className="flex items-center justify-between px-1.5 pt-0.5">
          <div
            className={[
              "flex min-w-0 items-center gap-2 overflow-hidden whitespace-nowrap text-xs font-semibold text-ink transition-[opacity,transform,max-width] duration-250 ease-atelier",
              collapsed
                ? "pointer-events-none max-w-0 -translate-x-2 opacity-0"
                : "max-w-[140px] translate-x-0 opacity-100",
            ].join(" ")}
          >
            <span className="h-2 w-2 shrink-0 rounded-full bg-accent" />
            <span className="truncate">{brand}</span>
          </div>

          <button
            type="button"
            aria-label={toggleAria}
            aria-expanded={!collapsed}
            onClick={toggleCollapsed}
            className="grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-full bg-surface text-ink-2 transition-colors duration-200 hover:bg-surface-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className={`transition-transform duration-300 ease-atelier ${
                collapsed ? "rotate-180" : "rotate-0"
              }`}
            >
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>
        </div>

        <nav className="space-y-3">
          {groups.map((grp) => (
            <div key={grp || "default"} className="space-y-1">
              {grp && (
                <div
                  aria-hidden={collapsed}
                  className={[
                    "overflow-hidden whitespace-nowrap px-3 font-mono text-[10px] tracking-widest text-ink-3 uppercase transition-[opacity,max-height,margin,transform] duration-250 ease-atelier",
                    collapsed
                      ? "pointer-events-none mb-0 max-h-0 -translate-x-2 opacity-0"
                      : "mb-0.5 max-h-6 translate-x-0 opacity-100",
                  ].join(" ")}
                >
                  {grp}
                </div>
              )}
              {items
                .filter((i) => (i.group ?? "") === grp)
                .map((item) => {
                  const active = item.id === activeId;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      title={collapsed ? item.label : undefined}
                      aria-label={item.label}
                      aria-current={active ? "page" : undefined}
                      onClick={() => onChange(item.id)}
                      className={[
                        "group flex w-full cursor-pointer items-center overflow-hidden rounded-full py-2 pl-[14px] pr-3 text-xs font-semibold transition-[background-color,color,transform] duration-250 ease-atelier active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                        active
                          ? "bg-accent text-accent-fg"
                          : "text-ink-2 hover:bg-surface hover:text-ink",
                      ].join(" ")}
                    >
                      <span className="flex min-w-0 flex-1 items-center">
                        <span className="grid h-4 w-4 shrink-0 place-items-center transition-transform duration-200 group-hover:translate-x-0.5">
                          {item.icon}
                        </span>
                        <span
                          className={[
                            "truncate whitespace-nowrap transition-[opacity,transform,max-width,margin] duration-250 ease-atelier",
                            collapsed
                              ? "pointer-events-none ml-0 max-w-0 -translate-x-2 opacity-0"
                              : "ml-2.5 max-w-[140px] translate-x-0 opacity-100",
                          ].join(" ")}
                        >
                          {item.label}
                        </span>
                      </span>
                      {item.badge !== undefined && (
                        <span
                          className={[
                            "shrink-0 overflow-hidden rounded-full font-mono text-[10px] tabular-nums transition-[opacity,transform,max-width,padding,margin] duration-250 ease-atelier",
                            collapsed
                              ? "pointer-events-none ml-0 max-w-0 px-0 py-0.5 opacity-0 -translate-x-1"
                              : "ml-2 max-w-[48px] px-2 py-0.5 opacity-100 translate-x-0",
                            active
                              ? "bg-accent-fg/18 text-accent-fg"
                              : "bg-surface text-ink-2",
                          ].join(" ")}
                        >
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
            </div>
          ))}
        </nav>
      </div>
    </aside>
  );
}
