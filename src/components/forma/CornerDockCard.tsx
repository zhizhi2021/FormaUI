import type { ReactNode } from "react";

export interface CornerDockCardProps {
  badgeLabel?: string;
  badgeDot?: boolean;
  badgeTone?: "surface" | "ink" | "accent";
  dockBadge?: ReactNode;
  action?: ReactNode;
  onActionClick?: () => void;
  actionLabel?: string;
  children: ReactNode;
  className?: string;
}

const BADGE_TONES = {
  surface: "bg-surface text-ink",
  ink: "bg-ink text-bg",
  accent: "bg-accent text-accent-fg",
} as const;

const DOT_TONES = {
  surface: "bg-accent",
  ink: "bg-bg",
  accent: "bg-accent-fg",
} as const;

export function CornerDockCard({
  badgeLabel,
  badgeDot = true,
  badgeTone = "surface",
  dockBadge,
  action,
  onActionClick,
  actionLabel = "打开详情",
  children,
  className = "",
}: CornerDockCardProps) {
  const badgeNode =
    dockBadge ??
    (badgeLabel ? (
      <span
        className={`inline-flex h-10 items-center gap-2 rounded-full px-4 text-xs font-semibold whitespace-nowrap motion-safe:transition-colors motion-safe:duration-350 motion-safe:ease-atelier ${BADGE_TONES[badgeTone]}`}
      >
        {badgeDot && (
          <span
            aria-hidden="true"
            className={`h-1.5 w-1.5 shrink-0 rounded-full ${DOT_TONES[badgeTone]}`}
          />
        )}
        <span>{badgeLabel}</span>
      </span>
    ) : null);

  return (
    <div
      className={`group relative flex flex-col justify-between rounded-card-xl bg-surface p-7 pt-18 motion-safe:transition-colors motion-safe:duration-350 motion-safe:ease-atelier ${className}`}
    >
      {/* Top-left concentric concave pill dock (h-10 R=20 + 12px gap = R=32) */}
      <div
        className={[
          "absolute top-0 left-0 flex h-[52px] items-start justify-start rounded-br-[32px] bg-bg pr-3 pb-3",
          "motion-safe:transition-colors motion-safe:duration-350 motion-safe:ease-atelier",
          "before:pointer-events-none before:absolute before:top-0 before:-right-[20px] before:z-0 before:h-[20px] before:w-[20px] before:rounded-tl-[20px] before:shadow-[-6px_-6px_0_6px_var(--bg)] motion-safe:before:transition-shadow motion-safe:before:duration-350 motion-safe:before:ease-atelier",
          "after:pointer-events-none after:absolute after:left-0 after:-bottom-[20px] after:z-0 after:h-[20px] after:w-[20px] after:rounded-tl-[20px] after:shadow-[-6px_-6px_0_6px_var(--bg)] motion-safe:after:transition-shadow motion-safe:after:duration-350 motion-safe:after:ease-atelier",
        ].join(" ")}
      >
        <div className="relative z-10">{badgeNode}</div>
      </div>

      <div className="pr-14 pb-2">{children}</div>

      {/* Bottom-right concentric concave circular action dock (h-[52] R=26 + 12px gap = R=38) */}
      <div
        className={[
          "absolute right-0 bottom-0 flex h-[64px] w-[64px] items-end justify-end rounded-tl-[38px] bg-bg pt-3 pl-3",
          "motion-safe:transition-colors motion-safe:duration-350 motion-safe:ease-atelier",
          "before:pointer-events-none before:absolute before:bottom-0 before:-left-6 before:z-0 before:h-6 before:w-6 before:rounded-br-[24px] before:shadow-[8px_8px_0_8px_var(--bg)] motion-safe:before:transition-shadow motion-safe:before:duration-350 motion-safe:before:ease-atelier",
          "after:pointer-events-none after:absolute after:right-0 after:-top-6 after:z-0 after:h-6 after:w-6 after:rounded-br-[24px] after:shadow-[8px_8px_0_8px_var(--bg)] motion-safe:after:transition-shadow motion-safe:after:duration-350 motion-safe:after:ease-atelier",
        ].join(" ")}
      >
        <button
          type="button"
          onClick={onActionClick}
          aria-label={actionLabel}
          className="relative z-10 grid h-[52px] w-[52px] cursor-pointer place-items-center rounded-full bg-accent text-accent-fg motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-atelier motion-safe:group-hover:rotate-45 motion-safe:active:scale-92 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          {action ?? (
            <svg
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M7 17L17 7M7 7h10v10" />
            </svg>
          )}
        </button>
      </div>
    </div>
  );
}
