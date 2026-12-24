import type { ReactNode } from "react";

export interface RibbonNotchCardProps {
  islandLabel: string;
  islandTone?: "surface" | "ink" | "accent" | "ok";
  pulse?: boolean;
  eyebrow?: string;
  title: string;
  description?: string;
  children?: ReactNode;
  className?: string;
}

const ISLAND_TONES = {
  surface: "bg-surface text-ink",
  ink: "bg-ink text-bg",
  accent: "bg-accent text-accent-fg",
  ok: "bg-ok-soft text-ok",
} as const;

const DOT_TONES = {
  surface: "bg-accent",
  ink: "bg-bg",
  accent: "bg-accent-fg",
  ok: "bg-ok",
} as const;

export function RibbonNotchCard({
  islandLabel,
  islandTone = "ok",
  pulse = true,
  eyebrow,
  title,
  description,
  children,
  className = "",
}: RibbonNotchCardProps) {
  return (
    <div
      className={`relative flex flex-col justify-between rounded-card-xl bg-surface px-7 pt-18 pb-7 text-center motion-safe:transition-colors motion-safe:duration-350 motion-safe:ease-atelier ${className}`}
    >
      {/* Top-center concentric dynamic island bay (h-9 R=18 + 12px gap = R=30) */}
      <div
        className={[
          "absolute top-0 left-1/2 flex h-[48px] -translate-x-1/2 items-start justify-center rounded-b-[30px] bg-bg px-3 pb-3",
          "motion-safe:transition-colors motion-safe:duration-350 motion-safe:ease-atelier",
          "before:pointer-events-none before:absolute before:top-0 before:-left-[18px] before:z-0 before:h-[18px] before:w-[18px] before:rounded-tr-[18px] before:shadow-[6px_-6px_0_6px_var(--bg)] motion-safe:before:transition-shadow motion-safe:before:duration-350 motion-safe:before:ease-atelier",
          "after:pointer-events-none after:absolute after:top-0 after:-right-[18px] after:z-0 after:h-[18px] after:w-[18px] after:rounded-tl-[18px] after:shadow-[-6px_-6px_0_6px_var(--bg)] motion-safe:after:transition-shadow motion-safe:after:duration-350 motion-safe:after:ease-atelier",
        ].join(" ")}
      >
        <span
          className={`forma-pop-in relative z-10 inline-flex h-9 items-center gap-2 rounded-full px-4 text-xs font-semibold whitespace-nowrap motion-safe:transition-colors motion-safe:duration-350 motion-safe:ease-atelier ${ISLAND_TONES[islandTone]}`}
        >
          <span className="relative inline-flex h-2 w-2 shrink-0" aria-hidden="true">
            {pulse && (
              <span
                className={`forma-pulse-ring absolute inset-0 rounded-full ${DOT_TONES[islandTone]}`}
              />
            )}
            <span
              className={`relative inline-flex h-2 w-2 rounded-full ${DOT_TONES[islandTone]}`}
            />
          </span>
          <span>{islandLabel}</span>
        </span>
      </div>

      <div>
        {eyebrow && (
          <span className="font-mono text-[10px] tracking-widest text-ink-3 uppercase">
            {eyebrow}
          </span>
        )}
        <h3 className="mt-1.5 text-xl font-semibold tracking-tight text-ink">
          {title}
        </h3>
        {description && (
          <p className="mx-auto mt-2 max-w-xs text-[13px] leading-relaxed text-ink-2">
            {description}
          </p>
        )}
      </div>

      {children && <div className="mt-5">{children}</div>}
    </div>
  );
}
