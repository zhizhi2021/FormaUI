import { useRef, useState } from "react";

export interface CarouselSlide {
  id: string;
  tag?: string;
  title: string;
  description: string;
  metric?: string;
  tone?: "bg" | "accent" | "ink";
}

export interface PillCarouselProps {
  eyebrow?: string;
  title: string;
  slides: CarouselSlide[];
  className?: string;
}

const SLIDE_TONE_CLASSES: Record<NonNullable<CarouselSlide["tone"]>, string> = {
  bg: "bg-bg text-ink",
  accent: "bg-accent text-accent-fg",
  ink: "bg-ink text-surface",
};

export function PillCarousel({
  eyebrow,
  title,
  slides,
  className = "",
}: PillCarouselProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [activeIdx, setActiveIdx] = useState(0);

  const goTo = (idx: number) => {
    const clamped = Math.max(0, Math.min(slides.length - 1, idx));
    setActiveIdx(clamped);
    const track = trackRef.current;
    if (!track) return;
    track.scrollTo({
      left: clamped * track.clientWidth,
      behavior: window.matchMedia("(prefers-reduced-motion: no-preference)").matches
        ? "smooth"
        : "instant",
    });
  };

  const handleScroll = () => {
    const track = trackRef.current;
    if (!track || track.clientWidth === 0) return;
    const nextIdx = Math.round(track.scrollLeft / track.clientWidth);
    if (nextIdx !== activeIdx && nextIdx >= 0 && nextIdx < slides.length) {
      setActiveIdx(nextIdx);
    }
  };

  const pad = (n: number) => String(n + 1).padStart(2, "0");

  return (
    <div
      className={`flex h-full flex-col justify-between gap-5 rounded-card-xl bg-surface p-7 motion-safe:transition-colors motion-safe:duration-350 motion-safe:ease-atelier ${className}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          {eyebrow && (
            <span className="font-mono text-[10px] tracking-widest text-ink-3 uppercase">
              {eyebrow}
            </span>
          )}
          <h3 className="mt-1 text-lg font-semibold tracking-tight text-ink">
            {title}
          </h3>
        </div>

        <div className="flex items-center gap-2">
          <span className="rounded-full bg-bg px-3 py-1 font-mono text-[11px] font-semibold text-ink-2 tabular-nums">
            {pad(activeIdx)} / {String(slides.length).padStart(2, "0")}
          </span>
          <button
            type="button"
            aria-label="上一张卡片"
            disabled={activeIdx === 0}
            onClick={() => goTo(activeIdx - 1)}
            className="grid h-8 w-8 forma-action cursor-pointer place-items-center rounded-full bg-surface-2 text-ink hover:bg-surface-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-35"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>
          <button
            type="button"
            aria-label="下一张卡片"
            disabled={activeIdx >= slides.length - 1}
            onClick={() => goTo(activeIdx + 1)}
            className="grid h-8 w-8 forma-action cursor-pointer place-items-center rounded-full bg-surface-2 text-ink hover:bg-surface-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-35"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M9 18l6-6-6-6" />
            </svg>
          </button>
        </div>
      </div>

      <div
        ref={trackRef}
        onScroll={handleScroll}
        className="forma-no-scrollbar flex snap-x snap-mandatory overflow-x-auto rounded-[26px]"
        aria-roledescription="carousel"
        aria-label={title}
      >
        {slides.map((slide, idx) => {
          const tone = slide.tone ?? "bg";
          const isMuted = tone === "bg";

          return (
            <div
              key={slide.id}
              className={`${idx === activeIdx ? "forma-panel-in" : ""} flex min-h-[190px] w-full shrink-0 snap-center flex-col justify-between gap-4 rounded-[26px] p-6 motion-safe:transition-colors motion-safe:duration-350 motion-safe:ease-atelier ${SLIDE_TONE_CLASSES[tone]}`}
            >
              <div className="flex items-start justify-between gap-3">
                {slide.tag && (
                  <span
                    className={`rounded-full px-3 py-1 font-mono text-[10px] font-semibold tracking-wider uppercase ${
                      isMuted
                        ? "bg-surface text-ink-2"
                        : "bg-current/16 text-current"
                    }`}
                  >
                    {slide.tag}
                  </span>
                )}
                {slide.metric && (
                  <span className="text-3xl font-semibold tracking-tight tabular-nums">
                    {slide.metric}
                  </span>
                )}
              </div>

              <div>
                <h4 className="text-lg font-semibold tracking-tight">
                  {slide.title}
                </h4>
                <p
                  className={`mt-1.5 text-sm leading-relaxed ${
                    isMuted ? "text-ink-2" : "opacity-85"
                  }`}
                >
                  {slide.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <div
        role="tablist"
        aria-label="轮播分页"
        className="flex items-center justify-center gap-1.5"
      >
        {slides.map((slide, idx) => {
          const active = idx === activeIdx;
          return (
            <button
              key={slide.id}
              type="button"
              role="tab"
              aria-selected={active}
              aria-label={`跳转到第 ${idx + 1} 张：${slide.title}`}
              onClick={() => goTo(idx)}
              className={`motion-safe:hover:scale-y-110 motion-safe:active:scale-95 h-2 cursor-pointer rounded-full motion-safe:transition-[width,background-color,scale] motion-safe:duration-250 motion-safe:ease-out-expo focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                active
                  ? "w-6 bg-accent"
                  : "w-2 bg-surface-3 hover:bg-ink-3"
              }`}
            />
          );
        })}
      </div>
    </div>
  );
}
