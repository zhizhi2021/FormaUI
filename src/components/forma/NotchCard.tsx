import type { ReactNode } from "react";

export interface NotchCardProps {
  children: ReactNode;
  action?: ReactNode;
  onActionClick?: () => void;
  actionLabel?: string;
  actionDisabled?: boolean;
  notchPosition?: "top-right" | "bottom-right";
  className?: string;
}

export function NotchCard({
  children,
  action,
  onActionClick,
  actionLabel = "打开",
  actionDisabled = false,
  notchPosition = "top-right",
  className = "",
}: NotchCardProps) {
  const isBottom = notchPosition === "bottom-right";

  return (
    <div
      className={`group relative rounded-card-xl bg-surface p-7 motion-safe:transition-colors motion-safe:duration-350 motion-safe:ease-atelier ${className}`}
    >
      <div
        className={[
          "absolute right-0 flex h-[78px] w-[78px] justify-end bg-bg pl-3",
          "motion-safe:transition-colors motion-safe:duration-350 motion-safe:ease-atelier",
          isBottom
            ? [
                "bottom-0 items-end rounded-tl-[34px] pt-3",
                "before:pointer-events-none before:absolute before:bottom-0 before:-left-7 before:z-0 before:h-7 before:w-7 before:rounded-br-[28px] before:shadow-[10px_10px_0_10px_var(--bg)] motion-safe:before:transition-shadow motion-safe:before:duration-350 motion-safe:before:ease-atelier",
                "after:pointer-events-none after:absolute after:right-0 after:-top-7 after:z-0 after:h-7 after:w-7 after:rounded-br-[28px] after:shadow-[10px_10px_0_10px_var(--bg)] motion-safe:after:transition-shadow motion-safe:after:duration-350 motion-safe:after:ease-atelier",
              ].join(" ")
            : [
                "top-0 items-start rounded-bl-[34px] pb-3",
                "before:pointer-events-none before:absolute before:top-0 before:-left-7 before:z-0 before:h-7 before:w-7 before:rounded-tr-[28px] before:shadow-[10px_-10px_0_10px_var(--bg)] motion-safe:before:transition-shadow motion-safe:before:duration-350 motion-safe:before:ease-atelier",
                "after:pointer-events-none after:absolute after:right-0 after:-bottom-7 after:z-0 after:h-7 after:w-7 after:rounded-tr-[28px] after:shadow-[10px_-10px_0_10px_var(--bg)] motion-safe:after:transition-shadow motion-safe:after:duration-350 motion-safe:after:ease-atelier",
              ].join(" "),
        ].join(" ")}
      >
        <button
          type="button"
          onClick={onActionClick}
          disabled={actionDisabled}
          aria-label={actionLabel}
          className={[
            "relative z-10 grid h-14 w-14 cursor-pointer place-items-center rounded-full bg-accent text-accent-fg",
            "motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-atelier motion-safe:group-hover:rotate-45 motion-safe:active:scale-92",
            "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
            "disabled:cursor-not-allowed disabled:opacity-45 disabled:motion-safe:group-hover:rotate-0 disabled:motion-safe:active:scale-100",
          ].join(" ")}
        >
          {action ?? (
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-atelier motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5"
            >
              <path d="M7 17L17 7M7 7h10v10" />
            </svg>
          )}
        </button>
      </div>

      {children}
    </div>
  );
}
