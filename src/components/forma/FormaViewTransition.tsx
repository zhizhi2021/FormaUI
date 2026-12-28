import type { CSSProperties, ReactNode } from "react";

export type ViewTransitionDirection = "forward" | "back" | "fade";

export interface FormaViewTransitionProps {
  /** Changing this key triggers the directional entrance animation cleanly. */
  viewKey: string | number;
  direction?: ViewTransitionDirection;
  className?: string;
  children: ReactNode;
}

const DIRECTION_CLASS: Record<ViewTransitionDirection, string> = {
  forward: "forma-view-forward",
  back: "forma-view-back",
  fade: "forma-panel-in",
};

/**
 * Directional view/route transition wrapper for list <-> detail drill-ins,
 * tab panels, and multi-step flows (forward slide, back slide, or gentle fade-settle).
 */
export function FormaViewTransition({
  viewKey,
  direction = "fade",
  className = "",
  children,
}: FormaViewTransitionProps) {
  return (
    <div
      key={viewKey}
      className={`${DIRECTION_CLASS[direction]} ${className}`.trim()}
    >
      {children}
    </div>
  );
}

export interface FormaStaggerItemProps {
  index: number;
  stepMs?: number;
  maxDelayMs?: number;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}

/**
 * Staggered entrance wrapper for cards, list rows, and chat bubbles.
 */
export function FormaStaggerItem({
  index,
  stepMs = 32,
  maxDelayMs = 240,
  className = "",
  style,
  children,
}: FormaStaggerItemProps) {
  const delayMs = Math.min(Math.max(0, index) * stepMs, maxDelayMs);
  return (
    <div
      style={{ animationDelay: `${delayMs}ms`, ...style }}
      className={`forma-card-in ${className}`.trim()}
    >
      {children}
    </div>
  );
}
