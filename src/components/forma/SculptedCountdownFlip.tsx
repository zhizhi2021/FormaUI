import { useEffect, useState } from "react";

export interface SculptedCountdownFlipProps {
  eyebrow?: string;
  title?: string;
  initialSeconds?: number;
  className?: string;
}

function decompose(sec: number) {
  const safe = Math.max(0, sec);
  const d = Math.floor(safe / 86400);
  const h = Math.floor((safe % 86400) / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  return [
    { key: "d", label: "天", value: String(d).padStart(2, "0") },
    { key: "h", label: "时", value: String(h).padStart(2, "0") },
    { key: "m", label: "分", value: String(m).padStart(2, "0") },
    { key: "s", label: "秒", value: String(s).padStart(2, "0") },
  ];
}

/**
 * Live split-flap mechanical countdown clock with per-unit flip transitions.
 */
export function SculptedCountdownFlip({
  eyebrow = "Split-Flap Timer",
  title = "灰度窗口自动切换倒计时",
  initialSeconds = 5432,
  className = "",
}: SculptedCountdownFlipProps) {
  const [remaining, setRemaining] = useState(initialSeconds);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || remaining <= 0) return;
    const t = window.setInterval(() => {
      setRemaining((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(t);
  }, [paused, remaining > 0]);

  const units = decompose(remaining);

  return (
    <section
      className={`flex min-w-0 flex-col justify-between gap-4 rounded-card-xl bg-surface p-6 text-ink sm:p-7 ${className}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="block font-mono text-[10px] font-semibold tracking-widest text-ink-3 uppercase">
            {eyebrow}
          </span>
          <h3 className="mt-1 text-base font-semibold tracking-tight">
            {title}
          </h3>
        </div>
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
              setRemaining(initialSeconds);
              setPaused(false);
            }}
            className="forma-action cursor-pointer rounded-full bg-bg px-3 py-1 font-mono text-[11px] font-semibold text-accent hover:bg-surface-2"
          >
            重置
          </button>
        </div>
      </div>

      <div
        role="timer"
        aria-label={`${title}：${units.map((u) => `${u.value}${u.label}`).join("")}`}
        className="grid grid-cols-4 gap-2.5 tabular-nums"
      >
        {units.map((u) => (
          <div
            key={u.key}
            className="flex flex-col items-center gap-1.5 rounded-[20px] bg-bg px-2 py-3.5"
          >
            <div className="relative grid h-11 w-full place-items-center overflow-hidden rounded-[12px] bg-surface">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-1/2 z-10 h-px bg-bg"
              />
              <span
                key={`${u.key}-${u.value}`}
                className={`forma-flap-in font-mono text-2xl font-semibold leading-none ${
                  u.key === "s" ? "text-accent" : "text-ink"
                }`}
              >
                {u.value}
              </span>
            </div>
            <span className="font-mono text-[10px] font-semibold text-ink-3">
              {u.label}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
