import { useState } from "react";
import { StatusBadge } from "./StatusBadge";

export interface RadarTargetBlip {
  id: string;
  label: string;
  x: number;
  y: number;
  latencyMs: number;
  throughput: string;
  tone: "ok" | "accent" | "warn";
}

export interface SculptedRadarScannerProps {
  eyebrow?: string;
  title?: string;
  targets: RadarTargetBlip[];
  className?: string;
}

const BLIP_FILL: Record<RadarTargetBlip["tone"], string> = {
  ok: "fill-ok",
  accent: "fill-accent",
  warn: "fill-warn",
};

/**
 * Pure-flat concentric SVG radar scanner (zero gradients, zero shadows).
 */
export function SculptedRadarScanner({
  eyebrow = "Spatial Telemetry",
  title = "边缘节点雷达探测",
  targets,
  className = "",
}: SculptedRadarScannerProps) {
  const [selectedId, setSelectedId] = useState(targets[0]?.id ?? "");
  const [scanning, setScanning] = useState(true);
  const active = targets.find((t) => t.id === selectedId) ?? targets[0];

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

        <button
          type="button"
          onClick={() => setScanning((s) => !s)}
          className="forma-action cursor-pointer rounded-full bg-bg px-3 py-1 font-mono text-[11px] font-semibold text-ink-2 hover:bg-surface-2 hover:text-ink"
        >
          {scanning ? "暂停扫描" : "恢复扫描"}
        </button>
      </div>

      <div className="flex flex-col items-center gap-5 sm:flex-row">
        {/* Concentric Pure-Flat SVG Radar */}
        <div className="grid h-44 w-44 shrink-0 place-items-center rounded-full bg-bg p-2">
          <svg viewBox="0 0 180 180" className="h-full w-full">
            <circle cx="90" cy="90" r="78" fill="none" stroke="currentColor" className="text-surface-3" strokeWidth="1.5" />
            <circle cx="90" cy="90" r="52" fill="none" stroke="currentColor" className="text-surface-3" strokeWidth="1.5" strokeDasharray="3 4" />
            <circle cx="90" cy="90" r="26" fill="none" stroke="currentColor" className="text-surface-3" strokeWidth="1.5" />
            <line x1="12" y1="90" x2="168" y2="90" stroke="currentColor" className="text-surface-2" strokeWidth="1.5" />
            <line x1="90" y1="12" x2="90" y2="168" stroke="currentColor" className="text-surface-2" strokeWidth="1.5" />

            {/* Pure-flat solid sweep wedge + arm */}
            <g className={scanning ? "forma-radar-sweep" : undefined}>
              <path
                d="M 90 90 L 90 12 A 78 78 0 0 1 138 28 Z"
                className="fill-accent"
                fillOpacity="0.12"
              />
              <line
                x1="90"
                y1="90"
                x2="90"
                y2="12"
                stroke="currentColor"
                className="text-accent"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            </g>

            {/* Target blips */}
            {targets.map((t) => {
              const isSelected = t.id === active?.id;
              return (
                <g
                  key={t.id}
                  role="button"
                  tabIndex={0}
                  aria-label={`选择目标 ${t.label}`}
                  onClick={() => setSelectedId(t.id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelectedId(t.id);
                    }
                  }}
                  className="cursor-pointer outline-none"
                >
                  {isSelected && (
                    <circle
                      cx={t.x}
                      cy={t.y}
                      r="10"
                      className={`${BLIP_FILL[t.tone]}`}
                      fillOpacity="0.22"
                    />
                  )}
                  <circle
                    cx={t.x}
                    cy={t.y}
                    r={isSelected ? "5.5" : "4.2"}
                    className={`${BLIP_FILL[t.tone]} stroke-surface`}
                    strokeWidth="2"
                  />
                </g>
              );
            })}
            <circle cx="90" cy="90" r="4" className="fill-accent" />
          </svg>
        </div>

        {/* Target Telemetry Panel */}
        {active && (
          <div
            key={active.id}
            className="forma-panel-in flex min-w-0 flex-1 flex-col gap-3 rounded-[22px] bg-bg p-4"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="truncate text-sm font-semibold text-ink">
                {active.label}
              </span>
              <StatusBadge tone={active.tone} size="sm">
                {active.tone === "warn" ? "轻波动" : "在线"}
              </StatusBadge>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-[14px] bg-surface px-3 py-2">
                <span className="block font-mono text-[10px] text-ink-3">延迟</span>
                <span className="font-mono text-sm font-semibold text-ink tabular-nums">
                  {active.latencyMs} ms
                </span>
              </div>
              <div className="rounded-[14px] bg-surface px-3 py-2">
                <span className="block font-mono text-[10px] text-ink-3">吞吐</span>
                <span className="font-mono text-sm font-semibold text-accent tabular-nums">
                  {active.throughput}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {targets.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSelectedId(t.id)}
                  className={`cursor-pointer rounded-full px-2.5 py-1 font-mono text-[10px] font-semibold ${
                    t.id === active.id
                      ? "bg-accent text-accent-fg"
                      : "bg-surface text-ink-2 hover:bg-surface-2"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
