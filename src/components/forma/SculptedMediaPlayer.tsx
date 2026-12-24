import { useEffect, useState } from "react";

export interface SculptedMediaPlayerProps {
  eyebrow?: string;
  title: string;
  artist: string;
  durationSec: number;
  initialTimeSec?: number;
  chapter?: string;
  className?: string;
}

const SPEEDS = [1, 1.25, 1.5, 2] as const;

function formatTime(sec: number) {
  const safe = Math.max(0, Math.floor(sec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function SculptedMediaPlayer({
  eyebrow,
  title,
  artist,
  durationSec,
  initialTimeSec = 84,
  chapter,
  className = "",
}: SculptedMediaPlayerProps) {
  const [playing, setPlaying] = useState(false);
  const [currentSec, setCurrentSec] = useState(
    Math.min(durationSec, Math.max(0, initialTimeSec)),
  );
  const [speedIdx, setSpeedIdx] = useState(0);
  const [muted, setMuted] = useState(false);

  const speed = SPEEDS[speedIdx];
  const pct = durationSec > 0 ? (currentSec / durationSec) * 100 : 0;

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setCurrentSec((prev) => {
        const next = prev + 0.25 * speed;
        if (next >= durationSec) {
          setPlaying(false);
          return durationSec;
        }
        return next;
      });
    }, 250);
    return () => window.clearInterval(timer);
  }, [playing, speed, durationSec]);

  const jump = (delta: number) => {
    setCurrentSec((prev) => Math.max(0, Math.min(durationSec, prev + delta)));
  };

  return (
    <div
      className={`flex h-full flex-col justify-between gap-5 rounded-card-xl bg-surface p-7 motion-safe:transition-colors motion-safe:duration-350 motion-safe:ease-atelier ${className}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-4">
          <div
            aria-hidden="true"
            className={`grid h-14 w-14 shrink-0 place-items-center rounded-full bg-bg motion-safe:transition-colors motion-safe:duration-350 motion-safe:ease-atelier ${
              playing ? "forma-spinner [--forma-spin-duration:10s]" : ""
            }`}
          >
            <span className="grid h-9 w-9 place-items-center rounded-full bg-ink text-surface">
              <span className="h-3 w-3 rounded-full bg-accent" />
            </span>
          </div>

          <div className="min-w-0">
            {eyebrow && (
              <span className="font-mono text-[10px] tracking-widest text-ink-3 uppercase">
                {eyebrow}
              </span>
            )}
            <h3 className="truncate text-lg font-semibold tracking-tight text-ink">
              {title}
            </h3>
            <p className="truncate text-xs text-ink-2">
              {artist}
              {chapter ? ` · ${chapter}` : ""}
            </p>
          </div>
        </div>

        <button
          type="button"
          aria-label={`播放倍速 ${speed} 倍`}
          onClick={() => setSpeedIdx((i) => (i + 1) % SPEEDS.length)}
          className="shrink-0 forma-action cursor-pointer rounded-full bg-surface-2 px-3 py-1 font-mono text-[11px] font-semibold text-ink tabular-nums hover:bg-surface-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          {speed.toFixed(speed === 1 || speed === 2 ? 1 : 2)}×
        </button>
      </div>

      <div className="space-y-1.5">
        <div className="relative flex h-8 items-center">
          <div aria-hidden="true" className="pointer-events-none absolute h-3 w-full overflow-hidden rounded-full bg-surface-2">
            <div className="h-full rounded-full bg-accent" style={{ width: `${pct}%` }} />
          </div>
          <input
            type="range"
            min={0}
            max={durationSec}
            step={1}
            value={Math.floor(currentSec)}
            aria-label="播放进度"
            onChange={(e) => setCurrentSec(Number(e.target.value))}
            className="forma-slider relative block w-full"
          />
        </div>
        <div className="flex items-center justify-between font-mono text-[11px] text-ink-3 tabular-nums">
          <span>{formatTime(currentSec)}</span>
          <span>-{formatTime(durationSec - currentSec)}</span>
          <span>{formatTime(durationSec)}</span>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 rounded-full bg-bg p-2 motion-safe:transition-colors motion-safe:duration-350 motion-safe:ease-atelier">
        <button
          type="button"
          aria-label={muted ? "取消静音" : "静音"}
          aria-pressed={muted}
          onClick={() => setMuted((v) => !v)}
          className={`grid h-10 w-10 forma-action cursor-pointer place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
            muted
              ? "bg-danger-soft text-danger"
              : "bg-surface text-ink-2 hover:text-ink"
          }`}
        >
          {muted ? (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M11 5L6 9H2v6h4l5 4V5z" />
              <path d="M23 9l-6 6M17 9l6 6" />
            </svg>
          ) : (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M11 5L6 9H2v6h4l5 4V5z" />
              <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
              <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
            </svg>
          )}
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="后退 15 秒"
            onClick={() => jump(-15)}
            className="forma-action cursor-pointer rounded-full bg-surface px-3 py-1.5 font-mono text-[11px] font-semibold text-ink-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            -15s
          </button>

          <button
            type="button"
            aria-label={playing ? "暂停" : "播放"}
            onClick={() => {
              if (currentSec >= durationSec) setCurrentSec(0);
              setPlaying((v) => !v);
            }}
            className="grid h-11 w-11 forma-action cursor-pointer place-items-center rounded-full bg-accent text-accent-fg hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            {playing ? (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <rect x="6" y="5" width="4" height="14" rx="1.5" />
                <rect x="14" y="5" width="4" height="14" rx="1.5" />
              </svg>
            ) : (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="translate-x-0.5">
                <path d="M6 4l15 8-15 8V4z" />
              </svg>
            )}
          </button>

          <button
            type="button"
            aria-label="前进 15 秒"
            onClick={() => jump(15)}
            className="forma-action cursor-pointer rounded-full bg-surface px-3 py-1.5 font-mono text-[11px] font-semibold text-ink-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            +15s
          </button>
        </div>

        <span
          aria-live="polite"
          className="inline-flex h-10 items-center gap-1.5 rounded-full bg-surface px-3 text-[11px] font-medium text-ink-2"
        >
          <span
            aria-hidden="true"
            className={`h-2 w-2 rounded-full ${
              playing ? "bg-ok" : "bg-surface-3"
            }`}
          />
          <span className="hidden sm:inline">
            {playing ? "播放中" : "已暂停"}
          </span>
        </span>
      </div>
    </div>
  );
}
