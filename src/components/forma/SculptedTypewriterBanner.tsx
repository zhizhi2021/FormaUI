import { useEffect, useState } from "react";

export interface SculptedTypewriterBannerProps {
  eyebrow?: string;
  prefix?: string;
  phrases: string[];
  typingMs?: number;
  holdMs?: number;
  className?: string;
}

/**
 * Pure-flat kinetic typewriter headline card.
 * Smoothly types and cycles phrases with a blinking pill caret; honors prefers-reduced-motion.
 */
export function SculptedTypewriterBanner({
  eyebrow = "Kinetic Typography",
  prefix = "Forma 让界面",
  phrases,
  typingMs = 68,
  holdMs = 1700,
  className = "",
}: SculptedTypewriterBannerProps) {
  const [phraseIdx, setPhraseIdx] = useState(0);
  const [charCount, setCharCount] = useState(phrases[0]?.length ?? 0);
  const [deleting, setDeleting] = useState(false);
  const [paused, setPaused] = useState(false);

  const safePhrases = phrases.length > 0 ? phrases : ["纯净零阴影"];
  const currentPhrase = safePhrases[phraseIdx % safePhrases.length];

  useEffect(() => {
    if (paused) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setCharCount(currentPhrase.length);
      return;
    }

    if (!deleting && charCount < currentPhrase.length) {
      const t = window.setTimeout(() => setCharCount((c) => c + 1), typingMs);
      return () => window.clearTimeout(t);
    }
    if (!deleting && charCount >= currentPhrase.length) {
      const t = window.setTimeout(() => setDeleting(true), holdMs);
      return () => window.clearTimeout(t);
    }
    if (deleting && charCount > 0) {
      const t = window.setTimeout(
        () => setCharCount((c) => c - 1),
        Math.max(28, Math.round(typingMs * 0.55))
      );
      return () => window.clearTimeout(t);
    }
    setDeleting(false);
    setPhraseIdx((i) => (i + 1) % safePhrases.length);
  }, [charCount, currentPhrase.length, deleting, holdMs, paused, safePhrases.length, typingMs]);

  const displayed = currentPhrase.slice(0, charCount);

  return (
    <section
      className={`flex min-w-0 flex-col justify-between gap-4 rounded-card-xl bg-surface p-6 text-ink sm:p-7 ${className}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-[10px] font-semibold tracking-widest text-ink-3 uppercase">
          {eyebrow}
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            className="forma-action cursor-pointer rounded-full bg-bg px-3 py-1 font-mono text-[11px] font-semibold text-ink-2 hover:bg-surface-2 hover:text-ink"
          >
            {paused ? "继续" : "暂停"}
          </button>
          <button
            type="button"
            onClick={() => {
              const next = (phraseIdx + 1) % safePhrases.length;
              setPhraseIdx(next);
              setCharCount(safePhrases[next].length);
              setDeleting(false);
            }}
            className="forma-action cursor-pointer rounded-full bg-bg px-3 py-1 font-mono text-[11px] font-semibold text-accent hover:bg-surface-2"
          >
            下一句 →
          </button>
        </div>
      </div>

      <div className="min-h-[44px] text-xl font-semibold tracking-tight text-ink sm:text-2xl">
        <span>{prefix}</span>
        <span className="ml-1 text-accent">{displayed}</span>
        <span
          aria-hidden="true"
          className="forma-caret-blink ml-1 inline-block h-[1.05em] w-[3px] translate-y-[0.14em] rounded-full bg-accent"
        />
      </div>

      <div className="flex items-center gap-1.5">
        {safePhrases.map((p, idx) => (
          <span
            key={p}
            className={[
              "h-1.5 rounded-full motion-safe:transition-[width,background-color] motion-safe:duration-300",
              idx === phraseIdx % safePhrases.length
                ? "w-6 bg-accent"
                : "w-1.5 bg-surface-3",
            ].join(" ")}
          />
        ))}
      </div>
    </section>
  );
}
