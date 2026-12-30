import { useState, type ReactNode } from "react";

export interface SculptedBentoRevealProps {
  eyebrow?: string;
  title: string;
  metric?: string;
  frontHint?: string;
  revealTitle: string;
  revealContent: ReactNode;
  revealTone?: "accent" | "bg";
  className?: string;
}

/**
 * Pure-flat sliding shutter reveal card.
 * Hovering, focusing, or tapping smoothly glides the front curtain up to unveil the secondary layer.
 */
export function SculptedBentoReveal({
  eyebrow,
  title,
  metric,
  frontHint = "悬停或点击展开操作",
  revealTitle,
  revealContent,
  revealTone = "accent",
  className = "",
}: SculptedBentoRevealProps) {
  const [pinned, setPinned] = useState(false);

  return (
    <div
      className={`group relative min-h-[188px] min-w-0 overflow-hidden rounded-card-xl bg-surface ${className}`}
    >
      {/* Back Reveal Layer */}
      <div
        className={[
          "flex h-full min-h-[188px] flex-col justify-between p-6",
          revealTone === "accent"
            ? "bg-accent text-accent-fg"
            : "bg-bg text-ink",
        ].join(" ")}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[10px] font-semibold tracking-widest uppercase opacity-80">
            {revealTitle}
          </span>
          <button
            type="button"
            onClick={() => setPinned((p) => !p)}
            className={`cursor-pointer rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold ${
              revealTone === "accent"
                ? "bg-accent-fg/18 text-accent-fg hover:bg-accent-fg/28"
                : "bg-surface text-ink-2 hover:bg-surface-2"
            }`}
          >
            {pinned ? "收起" : "固定"}
          </button>
        </div>

        <div className="mt-3">{revealContent}</div>
      </div>

      {/* Front Sliding Shutter Curtain */}
      <div
        onClick={() => setPinned((p) => !p)}
        className={[
          "absolute inset-0 z-10 flex cursor-pointer flex-col justify-between rounded-card-xl bg-surface p-6 text-ink",
          "motion-safe:transition-transform motion-safe:duration-350 motion-safe:ease-out-expo",
          pinned
            ? "-translate-y-full"
            : "group-hover:-translate-y-full group-focus-within:-translate-y-full",
        ].join(" ")}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            {eyebrow && (
              <span className="block font-mono text-[10px] font-semibold tracking-widest text-ink-3 uppercase">
                {eyebrow}
              </span>
            )}
            <h3 className="mt-1 text-base font-semibold tracking-tight text-ink sm:text-lg">
              {title}
            </h3>
          </div>
          <span
            aria-hidden="true"
            className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-bg text-xs font-semibold text-ink-2"
          >
            ↑
          </span>
        </div>

        <div className="flex items-end justify-between gap-3">
          {metric && (
            <span className="font-mono text-3xl font-semibold tracking-tight text-ink tabular-nums">
              {metric}
            </span>
          )}
          <span className="font-mono text-[11px] text-ink-3">{frontHint}</span>
        </div>
      </div>
    </div>
  );
}
