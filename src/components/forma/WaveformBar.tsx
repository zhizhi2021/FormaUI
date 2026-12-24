import { useEffect, useState, type KeyboardEvent } from "react";

export interface WaveformBarProps {
  title: string;
  subtitle?: string;
  durationLabel?: string;
  totalSeconds?: number;
  bars?: number[];
  progress?: number;
  defaultProgress?: number;
  onProgressChange?: (next: number) => void;
  playing?: boolean;
  onPlayingChange?: (playing: boolean) => void;
  className?: string;
}

const DEFAULT_BARS = [
  24, 38, 62, 46, 82, 54, 92, 68, 42, 74, 88, 50,
  30, 56, 78, 95, 64, 44, 72, 86, 52, 34, 60, 80,
  48, 28, 58, 76, 90, 62, 40, 68, 84, 54, 36, 66,
  82, 46, 32, 60, 74, 50, 26, 48, 68, 42, 30, 22,
];

function formatSeconds(sec: number): string {
  const clamped = Math.max(0, Math.round(sec));
  const mins = Math.floor(clamped / 60);
  const rem = clamped % 60;
  return `${String(mins).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
}

export function WaveformBar({
  title,
  subtitle = "Ambient Preview",
  durationLabel,
  totalSeconds = 84,
  bars = DEFAULT_BARS,
  progress: controlledProgress,
  defaultProgress = 16,
  onProgressChange,
  playing: controlledPlaying,
  onPlayingChange,
  className = "",
}: WaveformBarProps) {
  const [internalPlaying, setInternalPlaying] = useState(false);
  const [internalProgress, setInternalProgress] = useState(defaultProgress);

  const isPlayingControlled = controlledPlaying !== undefined;
  const isPlaying = isPlayingControlled ? controlledPlaying : internalPlaying;

  const isProgressControlled = controlledProgress !== undefined;
  const currentProgress = Math.max(
    0,
    Math.min(bars.length, isProgressControlled ? controlledProgress : internalProgress)
  );

  const setProgressValue = (next: number) => {
    const clamped = Math.max(0, Math.min(bars.length, next));
    if (!isProgressControlled) setInternalProgress(clamped);
    onProgressChange?.(clamped);
  };

  const togglePlaying = () => {
    const next = !isPlaying;
    if (!isPlayingControlled) setInternalPlaying(next);
    onPlayingChange?.(next);
  };

  useEffect(() => {
    if (!isPlaying || bars.length === 0) return;
    const timer = window.setInterval(() => {
      if (isProgressControlled) {
        onProgressChange?.(currentProgress >= bars.length ? 0 : currentProgress + 1);
      } else {
        setInternalProgress((prev) => (prev >= bars.length ? 0 : prev + 1));
      }
    }, 220);
    return () => window.clearInterval(timer);
  }, [isPlaying, bars.length, isProgressControlled, currentProgress, onProgressChange]);

  const handleSliderKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight" || e.key === "ArrowUp") {
      e.preventDefault();
      setProgressValue(currentProgress + 1);
    } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
      e.preventDefault();
      setProgressValue(currentProgress - 1);
    } else if (e.key === "Home") {
      e.preventDefault();
      setProgressValue(0);
    } else if (e.key === "End") {
      e.preventDefault();
      setProgressValue(bars.length);
    }
  };

  const elapsedSeconds =
    bars.length > 0 ? (currentProgress / bars.length) * totalSeconds : 0;
  const totalDisplay = durationLabel ?? formatSeconds(totalSeconds);

  return (
    <div
      className={`flex flex-wrap items-center gap-3.5 rounded-card-xl bg-surface p-4 motion-safe:transition-colors motion-safe:duration-350 motion-safe:ease-atelier sm:flex-nowrap sm:gap-4 sm:pr-6 ${className}`}
    >
      <button
        type="button"
        aria-label={isPlaying ? "暂停" : "播放"}
        onClick={togglePlaying}
        className="grid h-12 w-12 shrink-0 forma-action cursor-pointer place-items-center rounded-full bg-accent text-accent-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        {isPlaying ? (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <rect x="6" y="5" width="4" height="14" rx="2" />
            <rect x="14" y="5" width="4" height="14" rx="2" />
          </svg>
        ) : (
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="currentColor"
            className="translate-x-0.5"
            aria-hidden="true"
          >
            <path d="M7 5.5v13a1 1 0 0 0 1.5.86l11-6.5a1 1 0 0 0 0-1.72l-11-6.5A1 1 0 0 0 7 5.5z" />
          </svg>
        )}
      </button>

      <div className="min-w-0 flex-1 sm:min-w-[120px] sm:flex-none">
        <div className="truncate text-[14px] font-semibold tracking-tight text-ink">
          {title}
        </div>
        <div className="text-[11px] text-ink-3">{subtitle}</div>
      </div>

      <div
        role="slider"
        tabIndex={0}
        aria-label="音频波形进度"
        aria-valuemin={0}
        aria-valuemax={bars.length}
        aria-valuenow={currentProgress}
        aria-valuetext={`${formatSeconds(elapsedSeconds)} / ${totalDisplay}`}
        onKeyDown={handleSliderKeyDown}
        className="order-3 flex h-10 basis-full items-center gap-0 rounded-full px-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:order-none sm:min-w-[180px] sm:flex-1 sm:basis-auto sm:px-1"
      >
        {bars.map((height, idx) => {
          const active = idx < currentProgress;
          const isHead = isPlaying && idx === currentProgress - 1;
          return (
            <button
              key={idx}
              type="button"
              tabIndex={-1}
              onClick={() => setProgressValue(idx + 1)}
              aria-label={`跳转至第 ${idx + 1} 段`}
              className="group flex h-full flex-1 cursor-pointer items-center justify-center"
            >
              <span
                style={{ height: `${height}%` }}
                className={[
                  "block min-h-[6px] w-[3px] rounded-full motion-safe:group-hover:scale-y-110 motion-safe:group-active:scale-y-95 motion-safe:duration-200 motion-safe:ease-spring motion-safe:transition-[height,transform,translate,scale,rotate,background-color] sm:w-[4px]",
                  active
                    ? "bg-accent"
                    : "bg-surface-2 group-hover:bg-surface-3",
                  isHead ? "forma-wave-live" : "",
                ].join(" ")}
              />
            </button>
          );
        })}
      </div>

      <span className="shrink-0 rounded-full bg-surface-2 px-3 py-1 font-mono text-[11px] font-medium text-ink tabular-nums">
        {formatSeconds(elapsedSeconds)} / {totalDisplay}
      </span>
    </div>
  );
}
