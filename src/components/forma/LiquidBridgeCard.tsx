import type { ReactNode } from "react";

export interface LiquidBridgeCardProps {
  left: ReactNode;
  right: ReactNode;
  variant?: "split" | "unified";
  className?: string;
}

/**
 * Pure-flat concentric dual-chamber card.
 * Outer shell radius (34px) - inset padding (8px) = exact inner chamber radius (26px).
 */
export function LiquidBridgeCard({
  left,
  right,
  variant = "split",
  className = "",
}: LiquidBridgeCardProps) {
  const isUnified = variant === "unified";

  return (
    <div
      className={`grid min-w-0 grid-cols-1 gap-2 rounded-card-xl bg-surface p-2 motion-safe:transition-colors motion-safe:duration-350 motion-safe:ease-atelier md:grid-cols-2 ${className}`}
    >
      <div className="forma-lift flex min-w-0 flex-col justify-between rounded-[26px] p-5 text-ink sm:p-6">
        {left}
      </div>

      <div
        className={[
          "forma-lift flex min-w-0 flex-col justify-between rounded-[26px] p-5 sm:p-6",
          isUnified ? "bg-bg text-ink" : "bg-accent text-accent-fg",
        ].join(" ")}
      >
        {right}
      </div>
    </div>
  );
}
