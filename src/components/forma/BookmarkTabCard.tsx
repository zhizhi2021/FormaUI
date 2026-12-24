import type { ReactNode } from "react";

export interface BookmarkTabAction {
  id: string;
  label: string;
  icon: ReactNode;
  active?: boolean;
  onClick: () => void;
}

export interface BookmarkTabCardProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  badge?: ReactNode;
  tone?: "surface" | "accent";
  actions: BookmarkTabAction[];
  children?: ReactNode;
  footer?: ReactNode;
  className?: string;
}

export function BookmarkTabCard({
  eyebrow,
  title,
  subtitle,
  badge,
  tone = "surface",
  actions,
  children,
  footer,
  className = "",
}: BookmarkTabCardProps) {
  const isAccent = tone === "accent";

  return (
    <div
      className={[
        "relative flex min-h-[256px] flex-col justify-between overflow-hidden rounded-card-xl p-7 pr-[76px] motion-safe:transition-colors motion-safe:duration-350 motion-safe:ease-atelier",
        isAccent ? "bg-accent text-accent-fg" : "bg-surface text-ink",
        className,
      ].join(" ")}
    >
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center gap-2">
          {eyebrow && (
            <span
              className={`font-mono text-[10px] tracking-widest uppercase ${
                isAccent ? "opacity-75" : "text-ink-3"
              }`}
            >
              {eyebrow}
            </span>
          )}
          {badge}
        </div>
        <h3 className="text-xl font-semibold tracking-tight">{title}</h3>
        {subtitle && (
          <p
            className={`max-w-sm text-sm leading-relaxed ${
              isAccent ? "opacity-85" : "text-ink-2"
            }`}
          >
            {subtitle}
          </p>
        )}
      </div>

      {children && <div className="mt-5">{children}</div>}
      {footer && <div className="mt-6">{footer}</div>}

      <div
        role="group"
        aria-label={`${title} 快捷操作`}
        className="
          absolute top-1/2 right-0 flex -translate-y-1/2 flex-col items-center gap-1.5
          rounded-l-[26px] bg-bg py-2 pr-1.5 pl-2
          motion-safe:transition-colors motion-safe:duration-350 motion-safe:ease-atelier
          before:pointer-events-none before:absolute before:right-0 before:-top-[20px] before:z-0
          before:h-[20px] before:w-[20px] before:rounded-br-[20px] before:bg-transparent
          before:shadow-[6px_6px_0_6px_var(--bg)]
          motion-safe:before:transition-shadow motion-safe:before:duration-350 motion-safe:before:ease-atelier
          after:pointer-events-none after:absolute after:right-0 after:-bottom-[20px] after:z-0
          after:h-[20px] after:w-[20px] after:rounded-tr-[20px] after:bg-transparent
          after:shadow-[6px_-6px_0_6px_var(--bg)]
          motion-safe:after:transition-shadow motion-safe:after:duration-350 motion-safe:after:ease-atelier
        "
      >
        {actions.map((action) => (
          <button
            key={action.id}
            type="button"
            title={action.label}
            aria-label={action.label}
            aria-pressed={action.active !== undefined ? action.active : undefined}
            onClick={action.onClick}
            className={[
              "relative z-10 grid h-9 w-9 forma-action cursor-pointer place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
              action.active
                ? "bg-accent text-accent-fg"
                : "bg-surface text-ink hover:bg-surface-2",
            ].join(" ")}
          >
            {action.icon}
          </button>
        ))}
      </div>
    </div>
  );
}
