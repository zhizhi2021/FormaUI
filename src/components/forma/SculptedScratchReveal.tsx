import { useState } from "react";
import { PillButton } from "./PillButton";

export interface SculptedScratchRevealProps {
  eyebrow?: string;
  title?: string;
  secretCode: string;
  rewardLabel?: string;
  coverText?: string;
  onReveal?: (code: string) => void;
  className?: string;
}

/**
 * Pure-flat tactile reveal card (click or swipe across to wipe away the flat foil curtain).
 */
export function SculptedScratchReveal({
  eyebrow = "Tactile Reveal",
  title = "专属兑换码刮刮卡",
  secretCode,
  rewardLabel = "立减 ¥80 算力礼金",
  coverText = "点击或横向滑过涂层揭晓",
  onReveal,
  className = "",
}: SculptedScratchRevealProps) {
  const [revealed, setRevealed] = useState(false);
  const [copied, setCopied] = useState(false);

  const triggerReveal = () => {
    if (revealed) return;
    setRevealed(true);
    onReveal?.(secretCode);
  };

  const handleCopy = () => {
    navigator.clipboard?.writeText(secretCode).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <section
      className={`flex min-w-0 flex-col justify-between gap-4 rounded-card-xl bg-surface p-6 text-ink sm:p-7 ${className}`}
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <span className="block font-mono text-[10px] font-semibold tracking-widest text-ink-3 uppercase">
            {eyebrow}
          </span>
          <h3 className="mt-1 text-base font-semibold tracking-tight">
            {title}
          </h3>
        </div>
        {revealed && (
          <button
            type="button"
            onClick={() => {
              setRevealed(false);
              setCopied(false);
            }}
            className="forma-action cursor-pointer rounded-full bg-bg px-3 py-1 font-mono text-[11px] font-semibold text-ink-2 hover:bg-surface-2 hover:text-ink"
          >
            重新盖上
          </button>
        )}
      </div>

      {/* Reveal Well */}
      <div className="relative overflow-hidden rounded-[22px] bg-bg px-5 py-5">
        {/* Revealed Prize Layer */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="block font-mono text-[10px] font-semibold text-ok uppercase">
              {rewardLabel}
            </span>
            <span className="mt-1 block font-mono text-xl font-bold tracking-wider text-ink">
              {secretCode}
            </span>
          </div>
          <PillButton
            size="sm"
            variant="primary"
            disabled={!revealed}
            onClick={handleCopy}
          >
            {copied ? "✓ 已复制" : "复制兑换码"}
          </PillButton>
        </div>

        {/* Pure-Flat Wipe-Away Foil Curtain */}
        <button
          type="button"
          aria-label="刮开涂层查看兑换码"
          onClick={triggerReveal}
          onPointerMove={(e) => {
            if (e.buttons === 1) triggerReveal();
          }}
          style={{
            clipPath: revealed ? "inset(0 0 0 100%)" : "inset(0 0 0 0)",
          }}
          className={[
            "absolute inset-0 z-10 flex cursor-pointer items-center justify-center gap-2.5 rounded-[22px] bg-surface-2 text-xs font-semibold text-ink-2",
            "hover:bg-surface-3 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent",
            "motion-safe:transition-[clip-path,background-color] motion-safe:duration-450 motion-safe:ease-out-expo",
            revealed ? "pointer-events-none" : "",
          ].join(" ")}
        >
          <span
            aria-hidden="true"
            className="grid h-6 w-6 place-items-center rounded-full bg-accent text-[11px] text-accent-fg"
          >
            ✦
          </span>
          <span>{coverText}</span>
        </button>
      </div>
    </section>
  );
}
