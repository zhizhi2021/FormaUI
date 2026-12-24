import type { HTMLAttributes, ReactNode } from "react";

export type FormaHeadingLevel = "display" | "h1" | "h2" | "h3" | "h4";
export type FormaHeadingTag = "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
export type FormaTextVariant =
  | "lead"
  | "body"
  | "sm"
  | "caption"
  | "eyebrow"
  | "mono"
  | "code";
export type FormaTextTone =
  | "ink"
  | "ink-2"
  | "ink-3"
  | "accent"
  | "ok"
  | "warn"
  | "danger"
  | "inherit";

export interface FormaHeadingProps
  extends Omit<HTMLAttributes<HTMLHeadingElement>, "children"> {
  as?: FormaHeadingTag;
  level?: FormaHeadingLevel;
  tone?: "ink" | "ink-2" | "accent" | "inherit";
  eyebrow?: string;
  subtitle?: string;
  children: ReactNode;
}

const HEADING_LEVEL_CLASS: Record<FormaHeadingLevel, string> = {
  display: "text-3xl font-semibold tracking-tight leading-[1.12] sm:text-5xl",
  h1: "text-2xl font-semibold tracking-tight leading-[1.18] sm:text-3xl",
  h2: "text-xl font-semibold tracking-tight leading-[1.24] sm:text-2xl",
  h3: "text-lg font-semibold tracking-tight leading-[1.3]",
  h4: "text-base font-semibold tracking-tight leading-[1.35]",
};

const DEFAULT_HEADING_TAG: Record<FormaHeadingLevel, FormaHeadingTag> = {
  display: "h1",
  h1: "h1",
  h2: "h2",
  h3: "h3",
  h4: "h4",
};

const TONE_CLASS: Record<FormaTextTone, string> = {
  ink: "text-ink",
  "ink-2": "text-ink-2",
  "ink-3": "text-ink-3",
  accent: "text-accent",
  ok: "text-ok",
  warn: "text-warn",
  danger: "text-danger",
  inherit: "text-inherit",
};

export function FormaHeading({
  as,
  level = "h2",
  tone = "ink",
  eyebrow,
  subtitle,
  className = "",
  children,
  ...rest
}: FormaHeadingProps) {
  const Tag = as ?? DEFAULT_HEADING_TAG[level];

  if (!eyebrow && !subtitle) {
    return (
      <Tag
        className={`motion-safe:transition-colors motion-safe:duration-300 motion-safe:ease-atelier ${HEADING_LEVEL_CLASS[level]} ${TONE_CLASS[tone]} ${className}`}
        {...rest}
      >
        {children}
      </Tag>
    );
  }

  return (
    <div className="min-w-0 space-y-1">
      {eyebrow && (
        <span className="block font-mono text-[10px] font-semibold tracking-widest text-ink-3 uppercase">
          {eyebrow}
        </span>
      )}
      <Tag
        className={`motion-safe:transition-colors motion-safe:duration-300 motion-safe:ease-atelier ${HEADING_LEVEL_CLASS[level]} ${TONE_CLASS[tone]} ${className}`}
        {...rest}
      >
        {children}
      </Tag>
      {subtitle && (
        <p className="text-xs leading-relaxed text-ink-2 sm:text-sm">
          {subtitle}
        </p>
      )}
    </div>
  );
}

export interface FormaTextProps extends HTMLAttributes<HTMLElement> {
  as?: "p" | "span" | "div" | "code";
  variant?: FormaTextVariant;
  tone?: FormaTextTone;
  tabular?: boolean;
  truncate?: boolean;
  children: ReactNode;
}

const TEXT_VARIANT_CLASS: Record<FormaTextVariant, string> = {
  lead: "text-base leading-relaxed font-normal",
  body: "text-sm leading-relaxed font-normal",
  sm: "text-xs leading-relaxed font-normal",
  caption: "text-[11px] leading-normal font-medium",
  eyebrow: "font-mono text-[10px] font-semibold tracking-widest uppercase",
  mono: "font-mono text-xs font-medium tracking-tight",
  code: "rounded-lg bg-surface-2 px-1.5 py-0.5 font-mono text-xs font-medium",
};

export function FormaText({
  as,
  variant = "body",
  tone,
  tabular = false,
  truncate = false,
  className = "",
  children,
  ...rest
}: FormaTextProps) {
  const Tag = as ?? (variant === "code" ? "code" : variant === "eyebrow" || variant === "caption" ? "span" : "p");
  const resolvedTone: FormaTextTone =
    tone ??
    (variant === "eyebrow" || variant === "caption"
      ? "ink-3"
      : variant === "body" || variant === "sm"
        ? "ink-2"
        : "ink");

  return (
    <Tag
      className={[
        "motion-safe:transition-colors motion-safe:duration-300 motion-safe:ease-atelier",
        TEXT_VARIANT_CLASS[variant],
        TONE_CLASS[resolvedTone],
        tabular ? "tabular-nums" : "",
        truncate ? "block truncate" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...rest}
    >
      {children}
    </Tag>
  );
}
