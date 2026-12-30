import type { CSSProperties, ReactNode } from "react";

export interface MarqueePillItem {
  id: string;
  label: string;
  meta?: string;
  dotTone?: "accent" | "ok" | "warn" | "promo" | "violet";
  icon?: ReactNode;
}

export interface SculptedMarqueeStripProps {
  items: MarqueePillItem[];
  direction?: "left" | "right";
  speed?: "slow" | "normal" | "fast";
  pauseOnHover?: boolean;
  ariaLabel?: string;
  className?: string;
}

const SPEED_SECONDS: Record<
  NonNullable<SculptedMarqueeStripProps["speed"]>,
  string
> = {
  slow: "36s",
  normal: "22s",
  fast: "13s",
};

const DOT_TONE: Record<NonNullable<MarqueePillItem["dotTone"]>, string> = {
  accent: "bg-accent",
  ok: "bg-ok",
  warn: "bg-warn",
  promo: "bg-promo",
  violet: "bg-violet",
};

/**
 * Pure-flat seamless infinite marquee ticker (zero gradient masks, zero shadows).
 */
export function SculptedMarqueeStrip({
  items,
  direction = "left",
  speed = "normal",
  pauseOnHover = true,
  ariaLabel = "动态信息跑马灯",
  className = "",
}: SculptedMarqueeStripProps) {
  const trackClass =
    direction === "right"
      ? "forma-marquee-track-right"
      : "forma-marquee-track-left";
  const style = {
    "--forma-marquee-duration": SPEED_SECONDS[speed],
  } as CSSProperties;

  const renderGroup = (hidden: boolean) => (
    <div
      aria-hidden={hidden || undefined}
      className="flex shrink-0 items-center gap-2.5 pr-2.5"
    >
      {items.map((item) => (
        <div
          key={`${hidden ? "dup-" : ""}${item.id}`}
          className="inline-flex shrink-0 items-center gap-2 rounded-full bg-bg px-3.5 py-2 text-xs font-semibold text-ink"
        >
          {item.icon ? (
            <span className="shrink-0 text-accent">{item.icon}</span>
          ) : (
            <span
              aria-hidden="true"
              className={`h-2 w-2 shrink-0 rounded-full ${
                DOT_TONE[item.dotTone ?? "accent"]
              }`}
            />
          )}
          <span className="whitespace-nowrap">{item.label}</span>
          {item.meta && (
            <span className="rounded-full bg-surface px-2 py-0.5 font-mono text-[10px] font-medium text-ink-2 tabular-nums">
              {item.meta}
            </span>
          )}
        </div>
      ))}
    </div>
  );

  return (
    <div
      role="region"
      aria-label={ariaLabel}
      className={`min-w-0 overflow-hidden rounded-full bg-surface p-2 ${
        pauseOnHover ? "forma-marquee-pause" : ""
      } ${className}`}
    >
      <div style={style} className={`flex w-max ${trackClass}`}>
        {renderGroup(false)}
        {renderGroup(true)}
      </div>
    </div>
  );
}
