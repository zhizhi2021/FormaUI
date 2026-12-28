import type { ReactNode } from "react";

export type StatusTone = "neutral" | "accent" | "ok" | "warn" | "danger";

export interface StatusBadgeProps {
  tone?: StatusTone;
  size?: "sm" | "md";
  dot?: boolean;
  pulse?: boolean;
  children: ReactNode;
  className?: string;
}

const TONE_CLASSES: Record<StatusTone, string> = {
  neutral: "bg-surface-2 text-ink",
  accent: "bg-accent text-accent-fg",
  ok: "bg-ok-soft text-ok",
  warn: "bg-warn-soft text-warn",
  danger: "bg-danger-soft text-danger",
};

const DOT_CLASSES: Record<StatusTone, string> = {
  neutral: "bg-ink-2",
  accent: "bg-accent-fg",
  ok: "bg-ok",
  warn: "bg-warn",
  danger: "bg-danger",
};

export function StatusBadge({
  tone = "neutral",
  size = "sm",
  dot = false,
  pulse = false,
  children,
  className = "",
}: StatusBadgeProps) {
  return (
    <span
      className={[
        "inline-flex shrink-0 items-center gap-1.5 rounded-full font-semibold whitespace-nowrap motion-safe:transition-colors motion-safe:duration-250 motion-safe:ease-atelier",
        size === "md" ? "px-3.5 py-1 text-xs" : "px-2.5 py-0.5 text-[11px]",
        TONE_CLASSES[tone],
        className,
      ].join(" ")}
    >
      {dot && (
        <span className="relative inline-flex h-1.5 w-1.5 shrink-0" aria-hidden="true">
          {pulse && (
            <span
              className={`forma-pulse-ring absolute inset-0 rounded-full ${DOT_CLASSES[tone]}`}
            />
          )}
          <span
            className={`relative inline-flex h-1.5 w-1.5 rounded-full ${DOT_CLASSES[tone]} ${
              pulse ? "forma-pulse-dot" : ""
            }`}
          />
        </span>
      )}
      <span>{children}</span>
    </span>
  );
}
