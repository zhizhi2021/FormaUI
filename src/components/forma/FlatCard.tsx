import type { HTMLAttributes, ReactNode } from "react";

export type FlatCardVariant = "surface" | "muted" | "accent" | "outlined";
export type FlatCardRadius = "md" | "lg" | "xl";
export type FlatCardPadding = "none" | "sm" | "md" | "lg";

export interface FlatCardProps extends HTMLAttributes<HTMLElement> {
  as?: "div" | "section" | "article";
  variant?: FlatCardVariant;
  radius?: FlatCardRadius;
  padding?: FlatCardPadding;
  interactive?: boolean;
  eyebrow?: string;
  title?: string;
  description?: string;
  action?: ReactNode;
  footer?: ReactNode;
  children?: ReactNode;
}

const VARIANT_CLASS: Record<FlatCardVariant, string> = {
  surface: "bg-surface text-ink",
  muted: "bg-surface-2 text-ink",
  accent: "bg-accent text-accent-fg",
  outlined: "border border-surface-3 bg-bg text-ink",
};

const RADIUS_CLASS: Record<FlatCardRadius, string> = {
  md: "rounded-[22px]",
  lg: "rounded-card-lg",
  xl: "rounded-card-xl",
};

const PADDING_CLASS: Record<FlatCardPadding, string> = {
  none: "",
  sm: "p-4 sm:p-5",
  md: "p-5 sm:p-6",
  lg: "p-6 sm:p-8",
};

export function FlatCard({
  as = "div",
  variant = "surface",
  radius = "xl",
  padding = "md",
  interactive = false,
  eyebrow,
  title,
  description,
  action,
  footer,
  className = "",
  children,
  ...rest
}: FlatCardProps) {
  const Tag = as;
  const isAccent = variant === "accent";
  const hasHeader = Boolean(eyebrow || title || description || action);

  return (
    <Tag
      className={[
        "min-w-0",
        VARIANT_CLASS[variant],
        RADIUS_CLASS[radius],
        PADDING_CLASS[padding],
        interactive
          ? "cursor-pointer hover:bg-surface-2 motion-safe:transition-[background-color,transform,translate,scale,rotate] motion-safe:duration-300 motion-safe:ease-spring hover:motion-safe:-translate-y-0.5 active:motion-safe:scale-[0.985]"
          : "motion-safe:transition-colors motion-safe:duration-300 motion-safe:ease-atelier",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...rest}
    >
      {hasHeader && (
        <div
          className={`flex flex-wrap items-start justify-between gap-3 ${
            children ? "mb-4" : ""
          }`}
        >
          <div className="min-w-0 space-y-1">
            {eyebrow && (
              <span
                className={`block font-mono text-[10px] font-semibold tracking-widest uppercase ${
                  isAccent ? "text-accent-fg/75" : "text-ink-3"
                }`}
              >
                {eyebrow}
              </span>
            )}
            {title && (
              <h3 className="text-base font-semibold tracking-tight sm:text-lg">
                {title}
              </h3>
            )}
            {description && (
              <p
                className={`text-xs leading-relaxed ${
                  isAccent ? "text-accent-fg/85" : "text-ink-2"
                }`}
              >
                {description}
              </p>
            )}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      )}

      {children}

      {footer && (
        <div
          className={`mt-5 border-t pt-4 ${
            isAccent ? "border-accent-fg/20" : "border-surface-2"
          }`}
        >
          {footer}
        </div>
      )}
    </Tag>
  );
}
