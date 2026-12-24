import type { ReactNode } from "react";

export interface SculptedEmptyStateProps {
  title: string;
  description?: string;
  icon?: ReactNode;
  action?: ReactNode;
  compact?: boolean;
  surface?: "bg" | "surface";
  className?: string;
}

export function SculptedEmptyState({
  title,
  description,
  icon,
  action,
  compact = false,
  surface = "bg",
  className = "",
}: SculptedEmptyStateProps) {
  return (
    <div
      className={[
        "group/empty flex flex-col items-center justify-center rounded-card-lg text-center",
        surface === "surface" ? "bg-surface" : "bg-bg",
        compact ? "px-5 py-7" : "px-6 py-10",
        className,
      ].join(" ")}
    >
      <div
        aria-hidden="true"
        className={[
          "forma-pop-in motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-spring motion-safe:group-hover/empty:-translate-y-0.5 mb-3.5 grid place-items-center rounded-full bg-surface-2",
          compact ? "h-12 w-12" : "h-14 w-14",
        ].join(" ")}
      >
        <div
          className={[
            "grid place-items-center rounded-full bg-surface text-ink-3",
            compact ? "h-8 w-8" : "h-10 w-10",
          ].join(" ")}
        >
          {icon ?? (
            <svg
              width={compact ? 15 : 18}
              height={compact ? 15 : 18}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="9" />
              <path d="M9 10h.01M15 10h.01M9.5 15h5" />
            </svg>
          )}
        </div>
      </div>

      <div className="text-[13px] font-semibold tracking-tight text-ink">
        {title}
      </div>

      {description && (
        <p className="mt-1 max-w-xs text-xs leading-relaxed text-ink-3">
          {description}
        </p>
      )}

      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
