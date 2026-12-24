import type { ReactNode } from "react";

export interface ArchDockCardProps {
  eyebrow?: string;
  title: string;
  description?: string;
  actionLabel: string;
  onActionClick?: () => void;
  children?: ReactNode;
  className?: string;
}

export function ArchDockCard({
  eyebrow,
  title,
  description,
  actionLabel,
  onActionClick,
  children,
  className = "",
}: ArchDockCardProps) {
  return (
    <div
      className={`relative flex flex-col items-center justify-center rounded-card-xl bg-surface px-7 pt-7 pb-24 text-center motion-safe:transition-colors motion-safe:duration-350 motion-safe:ease-atelier ${className}`}
    >
      {eyebrow && (
        <span className="font-mono text-[10px] tracking-widest text-ink-3 uppercase">
          {eyebrow}
        </span>
      )}

      <h3 className="mt-2 text-2xl font-semibold tracking-tight text-ink">
        {title}
      </h3>

      {description && (
        <p className="mt-2 max-w-xs text-[13px] leading-relaxed text-ink-2">
          {description}
        </p>
      )}

      {children && <div className="mt-4 w-full">{children}</div>}

      {/* Bottom-center concentric concave arch bay (h-11 R=22 + 12px gap = R=34) */}
      <div
        className={[
          "absolute bottom-0 left-1/2 flex h-[56px] -translate-x-1/2 items-end justify-center rounded-t-[34px] bg-bg px-3 pt-3",
          "motion-safe:transition-colors motion-safe:duration-350 motion-safe:ease-atelier",
          "before:pointer-events-none before:absolute before:bottom-0 before:-left-[20px] before:z-0 before:h-[20px] before:w-[20px] before:rounded-br-[20px] before:shadow-[6px_6px_0_6px_var(--bg)] motion-safe:before:transition-shadow motion-safe:before:duration-350 motion-safe:before:ease-atelier",
          "after:pointer-events-none after:absolute after:bottom-0 after:-right-[20px] after:z-0 after:h-[20px] after:w-[20px] after:rounded-bl-[20px] after:shadow-[-6px_6px_0_6px_var(--bg)] motion-safe:after:transition-shadow motion-safe:after:duration-350 motion-safe:after:ease-atelier",
        ].join(" ")}
      >
        <button
          type="button"
          onClick={onActionClick}
          className="relative z-10 h-11 forma-action cursor-pointer rounded-full bg-accent px-6 text-xs font-semibold whitespace-nowrap text-accent-fg hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          {actionLabel}
        </button>
      </div>
    </div>
  );
}
