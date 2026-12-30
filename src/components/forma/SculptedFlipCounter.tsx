export type FlipCounterTone =
  | "ink"
  | "accent"
  | "ok"
  | "promo"
  | "gold"
  | "violet";
export type FlipCounterSize = "sm" | "md" | "lg";

export interface SculptedFlipCounterProps {
  value: number | string;
  prefix?: string;
  suffix?: string;
  padLength?: number;
  tone?: FlipCounterTone;
  size?: FlipCounterSize;
  label?: string;
  className?: string;
}

const TONE_TEXT: Record<FlipCounterTone, string> = {
  ink: "text-ink",
  accent: "text-accent",
  ok: "text-ok",
  promo: "text-promo",
  gold: "text-gold",
  violet: "text-violet",
};

const SIZE_TILE: Record<FlipCounterSize, string> = {
  sm: "h-10 min-w-[28px] rounded-[12px] text-lg px-1.5",
  md: "h-13 min-w-[36px] rounded-[15px] text-2xl px-2",
  lg: "h-16 min-w-[44px] rounded-[18px] text-3xl px-2.5",
};

/**
 * Pure-flat split-flap mechanical counter.
 * Each digit flips independently via `.forma-flap-in` whenever its character changes.
 */
export function SculptedFlipCounter({
  value,
  prefix,
  suffix,
  padLength,
  tone = "ink",
  size = "md",
  label,
  className = "",
}: SculptedFlipCounterProps) {
  const raw =
    typeof value === "number"
      ? padLength
        ? String(Math.max(0, Math.floor(value))).padStart(padLength, "0")
        : value.toLocaleString("en-US")
      : value;

  const chars = Array.from(raw);

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={label ? `${label}: ${prefix ?? ""}${raw}${suffix ?? ""}` : undefined}
      className={`inline-flex flex-col gap-1.5 ${className}`}
    >
      {label && (
        <span className="font-mono text-[10px] font-semibold tracking-widest text-ink-3 uppercase">
          {label}
        </span>
      )}
      <div className="inline-flex flex-wrap items-center gap-1.5 tabular-nums">
        {prefix && (
          <span className={`font-mono text-base font-semibold ${TONE_TEXT[tone]}`}>
            {prefix}
          </span>
        )}

        {chars.map((ch, idx) => {
          const isSeparator = ch === "," || ch === "." || ch === ":";
          if (isSeparator) {
            return (
              <span
                key={`sep-${idx}`}
                aria-hidden="true"
                className="px-0.5 font-mono text-xl font-bold text-ink-3"
              >
                {ch}
              </span>
            );
          }

          return (
            <span
              key={`slot-${idx}`}
              className={`relative grid place-items-center overflow-hidden bg-bg font-mono font-semibold ${SIZE_TILE[size]} ${TONE_TEXT[tone]}`}
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-1/2 z-10 h-px bg-surface"
              />
              <span key={`${idx}-${ch}`} className="forma-flap-in block leading-none">
                {ch}
              </span>
            </span>
          );
        })}

        {suffix && (
          <span className="ml-0.5 font-mono text-xs font-semibold text-ink-2">
            {suffix}
          </span>
        )}
      </div>
    </div>
  );
}
