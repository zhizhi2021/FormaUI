import type { ButtonHTMLAttributes, ReactNode } from "react";

export type PillButtonVariant = "primary" | "secondary" | "ghost" | "danger";
export type PillButtonSize = "sm" | "md" | "lg";

export interface PillButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: PillButtonVariant;
  size?: PillButtonSize;
  loading?: boolean;
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
}

const VARIANT_CLASSES: Record<PillButtonVariant, string> = {
  primary:
    "bg-accent text-accent-fg hover:opacity-90 active:opacity-80",
  secondary:
    "bg-surface-2 text-ink hover:bg-surface-3 active:opacity-85",
  ghost:
    "bg-transparent text-ink-2 hover:bg-surface-2 hover:text-ink active:bg-surface-3",
  danger:
    "bg-danger-soft text-danger hover:opacity-90 active:opacity-80",
};

const SIZE_CLASSES: Record<PillButtonSize, string> = {
  sm: "h-8 px-3.5 text-xs gap-1.5",
  md: "h-10 px-4.5 text-[13px] gap-2",
  lg: "h-12 px-6 text-sm gap-2",
};

export function PillButton({
  variant = "primary",
  size = "md",
  loading = false,
  disabled = false,
  leadingIcon,
  trailingIcon,
  type = "button",
  className = "",
  children,
  ...rest
}: PillButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      className={[
        "inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full font-semibold whitespace-nowrap",
        "motion-safe:transition-[color,background-color,opacity,transform,translate,scale,rotate] motion-safe:duration-250 motion-safe:ease-spring motion-safe:hover:-translate-y-0.5 motion-safe:active:translate-y-0 motion-safe:active:scale-[0.95]",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
        "disabled:cursor-not-allowed disabled:opacity-45 disabled:motion-safe:hover:translate-y-0 disabled:motion-safe:active:scale-100",
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        className,
      ].join(" ")}
      {...rest}
    >
      {loading ? (
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className="forma-spinner shrink-0"
        >
          <circle
            cx="12"
            cy="12"
            r="9"
            stroke="currentColor"
            strokeOpacity="0.25"
            strokeWidth="3"
          />
          <path
            d="M21 12a9 9 0 0 0-9-9"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>
      ) : (
        leadingIcon && <span className="shrink-0">{leadingIcon}</span>
      )}
      <span>{children}</span>
      {!loading && trailingIcon && (
        <span className="shrink-0">{trailingIcon}</span>
      )}
    </button>
  );
}
