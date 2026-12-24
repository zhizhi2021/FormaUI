import type { HTMLAttributes, ReactNode } from "react";

export type FormaSpace = "none" | "xs" | "sm" | "md" | "lg" | "xl";

const GAP_CLASS: Record<FormaSpace, string> = {
  none: "gap-0",
  xs: "gap-1.5",
  sm: "gap-3",
  md: "gap-5",
  lg: "gap-7",
  xl: "gap-10",
};

export interface FormaStackProps extends HTMLAttributes<HTMLDivElement> {
  direction?: "vertical" | "horizontal" | "responsive";
  gap?: FormaSpace;
  align?: "start" | "center" | "end" | "stretch" | "baseline";
  justify?: "start" | "center" | "end" | "between";
  wrap?: boolean;
  children: ReactNode;
}

const DIRECTION_CLASS: Record<
  NonNullable<FormaStackProps["direction"]>,
  string
> = {
  vertical: "flex-col",
  horizontal: "flex-row",
  responsive: "flex-col sm:flex-row",
};

const ALIGN_CLASS: Record<NonNullable<FormaStackProps["align"]>, string> = {
  start: "items-start",
  center: "items-center",
  end: "items-end",
  stretch: "items-stretch",
  baseline: "items-baseline",
};

const JUSTIFY_CLASS: Record<NonNullable<FormaStackProps["justify"]>, string> = {
  start: "justify-start",
  center: "justify-center",
  end: "justify-end",
  between: "justify-between",
};

export function FormaStack({
  direction = "vertical",
  gap = "md",
  align = "stretch",
  justify = "start",
  wrap = false,
  className = "",
  children,
  ...rest
}: FormaStackProps) {
  return (
    <div
      className={[
        "flex min-w-0",
        DIRECTION_CLASS[direction],
        GAP_CLASS[gap],
        ALIGN_CLASS[align],
        JUSTIFY_CLASS[justify],
        wrap ? "flex-wrap" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...rest}
    >
      {children}
    </div>
  );
}

export interface FormaGridProps extends HTMLAttributes<HTMLDivElement> {
  cols?: 1 | 2 | 3 | 4 | 6;
  gap?: "sm" | "md" | "lg";
  children: ReactNode;
}

const GRID_COLS_CLASS: Record<NonNullable<FormaGridProps["cols"]>, string> = {
  1: "grid-cols-1",
  2: "grid-cols-1 md:grid-cols-2",
  3: "grid-cols-1 md:grid-cols-2 lg:grid-cols-3",
  4: "grid-cols-1 sm:grid-cols-2 xl:grid-cols-4",
  6: "grid-cols-2 sm:grid-cols-3 lg:grid-cols-6",
};

export function FormaGrid({
  cols = 2,
  gap = "md",
  className = "",
  children,
  ...rest
}: FormaGridProps) {
  return (
    <div
      className={`grid min-w-0 [&>*]:min-w-0 ${GRID_COLS_CLASS[cols]} ${GAP_CLASS[gap]} ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}

export type FormaSplitRatio = "1:1" | "1:2" | "2:1" | "1:3" | "3:1" | "sidebar";

export interface FormaSplitProps extends HTMLAttributes<HTMLDivElement> {
  ratio?: FormaSplitRatio;
  gap?: "sm" | "md" | "lg";
  align?: "start" | "center" | "stretch";
  reverseOnMobile?: boolean;
  left: ReactNode;
  right: ReactNode;
}

const SPLIT_RATIO_CLASS: Record<FormaSplitRatio, string> = {
  "1:1": "lg:grid-cols-2",
  "1:2": "lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]",
  "2:1": "lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]",
  "1:3": "lg:grid-cols-[minmax(0,1fr)_minmax(0,3fr)]",
  "3:1": "lg:grid-cols-[minmax(0,3fr)_minmax(0,1fr)]",
  sidebar: "lg:grid-cols-[248px_minmax(0,1fr)]",
};

const SPLIT_ALIGN_CLASS: Record<NonNullable<FormaSplitProps["align"]>, string> = {
  start: "items-start",
  center: "items-center",
  stretch: "items-stretch",
};

export function FormaSplit({
  ratio = "1:1",
  gap = "md",
  align = "stretch",
  reverseOnMobile = false,
  left,
  right,
  className = "",
  ...rest
}: FormaSplitProps) {
  return (
    <div
      className={`grid min-w-0 grid-cols-1 ${SPLIT_RATIO_CLASS[ratio]} ${GAP_CLASS[gap]} ${SPLIT_ALIGN_CLASS[align]} ${className}`}
      {...rest}
    >
      <div className={`min-w-0 ${reverseOnMobile ? "order-2 lg:order-1" : ""}`}>
        {left}
      </div>
      <div className={`min-w-0 ${reverseOnMobile ? "order-1 lg:order-2" : ""}`}>
        {right}
      </div>
    </div>
  );
}

export interface FormaSectionProps extends HTMLAttributes<HTMLElement> {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
  gap?: "sm" | "md" | "lg";
  children: ReactNode;
}

export function FormaSection({
  eyebrow,
  title,
  description,
  action,
  gap = "md",
  className = "",
  children,
  ...rest
}: FormaSectionProps) {
  return (
    <section className={`min-w-0 ${GAP_CLASS[gap]} flex flex-col ${className}`} {...rest}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0 space-y-1">
          {eyebrow && (
            <span className="block font-mono text-[10px] font-semibold tracking-widest text-ink-3 uppercase">
              {eyebrow}
            </span>
          )}
          <h2 className="motion-safe:transition-colors motion-safe:duration-300 motion-safe:ease-atelier text-xl font-semibold tracking-tight text-ink sm:text-2xl">
            {title}
          </h2>
          {description && (
            <p className="text-xs leading-relaxed text-ink-2 sm:text-sm">
              {description}
            </p>
          )}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
      {children}
    </section>
  );
}
