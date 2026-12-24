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
  defaultCollapsed?: boolean;
  className?: string;
}

export function FlatSidebarNav({
  brand = "Forma",
  items,
  activeId,
  onChange,
  defaultCollapsed = false,
  className = "",
}: FlatSidebarNavProps) {
  const [collapsed, setCollapsed] = useState(defaultCollapsed);

  const groups = Array.from(new Set(items.map((i) => i.group ?? "")));

  return (
    <aside
      aria-label="侧边导航"
      className={[
        "flex flex-col justify-between gap-4 rounded-[28px] bg-bg p-3 motion-safe:transition-[width,background-color] motion-safe:duration-250 motion-safe:ease-out-expo",
        collapsed ? "w-[68px]" : "w-full sm:w-56",
        className,
      ].join(" ")}
    >
      <div className="space-y-4">
        <div
          className={`flex items-center gap-2 px-1.5 pt-0.5 ${
            collapsed ? "justify-center" : "justify-between"
          }`}
        >
          {!collapsed && (
            <span className="flex items-center gap-2 text-xs font-semibold text-ink">
              <span className="h-2 w-2 rounded-full bg-accent" />
              {brand}
            </span>
          )}
          <button
            type="button"
            aria-label={collapsed ? "展开侧边栏" : "收起侧边栏"}
            aria-expanded={!collapsed}
            onClick={() => setCollapsed((v) => !v)}
            className="grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-full bg-surface text-ink-2 motion-safe:transition-colors hover:bg-surface-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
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
              className={`motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-spring ${
                collapsed ? "motion-safe:rotate-180" : ""
              }`}
            >
              <path className={collapsed ? "motion-reduce:hidden" : undefined} d="M15 18l-6-6 6-6" />
              {collapsed && <path className="motion-safe:hidden" d="M9 18l6-6-6-6" />}
            </svg>
          </button>
        </div>

        <nav className="space-y-3">
          {groups.map((grp) => (
            <div key={grp || "default"} className="space-y-1">
              {grp && !collapsed && (
                <div className="px-3 pb-0.5 font-mono text-[10px] tracking-widest text-ink-3 uppercase">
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
                        "group flex w-full cursor-pointer items-center rounded-full py-2 text-xs font-semibold motion-safe:transition-[background-color,color,transform,translate,scale,rotate] motion-safe:duration-250 motion-safe:ease-spring motion-safe:active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                        collapsed
                          ? "justify-center px-0"
                          : "justify-between gap-2 px-3",
                        active
                          ? "bg-accent text-accent-fg"
                          : "text-ink-2 hover:bg-surface hover:text-ink",
                      ].join(" ")}
                    >
                      <span className="flex min-w-0 items-center gap-2.5 motion-safe:transition-transform motion-safe:duration-200 motion-safe:group-hover:translate-x-0.5">
                        <span className="shrink-0">{item.icon}</span>
                        {!collapsed && (
                          <span className="truncate">{item.label}</span>
                        )}
                      </span>
                      {!collapsed && item.badge !== undefined && (
                        <span
                          className={`rounded-full px-2 py-0.5 font-mono text-[10px] tabular-nums ${
                            active
                              ? "bg-accent-fg/18 text-accent-fg"
                              : "bg-surface text-ink-2"
                          }`}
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
