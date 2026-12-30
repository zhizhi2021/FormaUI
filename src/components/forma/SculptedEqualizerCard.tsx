import { useState, type CSSProperties } from "react";
import { SegmentedControl } from "./SegmentedControl";

export type EqualizerPreset = "idle" | "normal" | "peak";

export interface SculptedEqualizerCardProps {
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  bars?: number;
  defaultPreset?: EqualizerPreset;
  tone?: "accent" | "ok" | "violet" | "mint";
  className?: string;
}

const BAR_HEIGHTS = [
  42, 68, 54, 86, 62, 95, 72, 48, 88, 76, 58, 92, 64, 50, 80, 60,
];

const PRESET_META: Record<
  EqualizerPreset,
  { label: string; factor: number; speed: number; readout: string }
> = {
  idle: { label: "静默", factor: 0.22, speed: 0, readout: "12 req/s" },
  normal: { label: "标准", factor: 0.72, speed: 1, readout: "1,480 req/s" },
  peak: { label: "高负载", factor: 1, speed: 0.58, readout: "4,920 req/s" },
};

const TONE_BAR: Record<NonNullable<SculptedEqualizerCardProps["tone"]>, string> = {
  accent: "bg-accent",
  ok: "bg-ok",
  violet: "bg-violet",
  mint: "bg-mint",
};

/**
 * Pure-flat harmonic bar equalizer card for live audio, voice AI, or throughput telemetry.
 */
export function SculptedEqualizerCard({
  eyebrow = "Telemetry / Spectrum",
  title = "实时算力吞吐频谱",
  subtitle = "14 通道纯扁平胶囊谐波律动",
  bars = 14,
  defaultPreset = "normal",
  tone = "accent",
  className = "",
}: SculptedEqualizerCardProps) {
  const [preset, setPreset] = useState<EqualizerPreset>(defaultPreset);
  const meta = PRESET_META[preset];
  const activeCount = Math.min(bars, BAR_HEIGHTS.length);

  return (
    <section
      className={`flex min-w-0 flex-col justify-between gap-5 rounded-card-xl bg-surface p-6 text-ink sm:p-7 ${className}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <span className="block font-mono text-[10px] font-semibold tracking-widest text-ink-3 uppercase">
            {eyebrow}
          </span>
          <h3 className="mt-1 text-base font-semibold tracking-tight sm:text-lg">
            {title}
          </h3>
          <p className="mt-0.5 text-xs text-ink-2">{subtitle}</p>
        </div>

        <SegmentedControl<EqualizerPreset>
          ariaLabel="切换频谱负载模式"
          size="sm"
          value={preset}
          onChange={setPreset}
          options={[
            { value: "idle", label: "静默" },
            { value: "normal", label: "标准" },
            { value: "peak", label: "高负载" },
          ]}
        />
      </div>

      {/* Equalizer Pill Bars */}
      <div
        role="img"
        aria-label={`${title}，当前档位 ${meta.label}，吞吐 ${meta.readout}`}
        className="flex h-28 items-end justify-between gap-1.5 rounded-[22px] bg-bg px-5 py-4"
      >
        {BAR_HEIGHTS.slice(0, activeCount).map((baseH, idx) => {
          const heightPct = Math.max(14, Math.round(baseH * meta.factor));
          const durMs = Math.round((680 + (idx % 5) * 140) * (meta.speed || 1));
          const style = {
            height: `${heightPct}%`,
            animationDelay: `${idx * 75}ms`,
            "--forma-eq-dur": `${durMs}ms`,
          } as CSSProperties;

          return (
            <span
              key={idx}
              style={style}
              className={[
                "block flex-1 rounded-full motion-safe:transition-[height,background-color] motion-safe:duration-350 motion-safe:ease-out-expo",
                preset === "idle"
                  ? "bg-surface-3"
                  : `forma-eq-bar ${TONE_BAR[tone]}`,
              ].join(" ")}
            />
          );
        })}
      </div>

      <div className="flex items-center justify-between gap-3 text-xs">
        <span className="font-mono text-ink-3">MODE · {meta.label}</span>
        <span className="font-mono text-sm font-semibold text-ink tabular-nums">
          {meta.readout}
        </span>
      </div>
    </section>
  );
}
