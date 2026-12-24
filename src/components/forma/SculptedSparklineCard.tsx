import { useMemo, useState } from "react";
import { StatusBadge, type StatusTone } from "./StatusBadge";

export interface SparklinePoint {
  label: string;
  value: number;
}

export interface SparklineSeries {
  id: string;
  label: string;
  points: SparklinePoint[];
}

export interface SculptedSparklineCardProps {
  eyebrow?: string;
  title: string;
  unit?: string;
  delta?: string;
  deltaTone?: StatusTone;
  series: SparklineSeries[];
  defaultSeriesId?: string;
  className?: string;
}

function buildSmoothPath(coords: { x: number; y: number }[]) {
  if (coords.length === 0) return "";
  if (coords.length === 1) return `M ${coords[0].x} ${coords[0].y}`;
  let d = `M ${coords[0].x.toFixed(2)} ${coords[0].y.toFixed(2)}`;
  for (let i = 0; i < coords.length - 1; i += 1) {
    const p0 = coords[i];
    const p1 = coords[i + 1];
    const cx = ((p0.x + p1.x) / 2).toFixed(2);
    d += ` C ${cx} ${p0.y.toFixed(2)}, ${cx} ${p1.y.toFixed(2)}, ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`;
  }
  return d;
}

export function SculptedSparklineCard({
  eyebrow,
  title,
  unit = "",
  delta,
  deltaTone = "ok",
  series,
  defaultSeriesId,
  className = "",
}: SculptedSparklineCardProps) {
  const [seriesId, setSeriesId] = useState(
    defaultSeriesId ?? series[0]?.id ?? "",
  );
  const activeSeries =
    series.find((item) => item.id === seriesId) ?? series[0];
  const points = activeSeries?.points ?? [];
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const resolvedIndex =
    activeIndex !== null && activeIndex < points.length
      ? activeIndex
      : Math.max(0, points.length - 1);

  const { coords, path, minVal, maxVal } = useMemo(() => {
    if (points.length === 0) {
      return { coords: [], path: "", minVal: 0, maxVal: 100 };
    }
    const vals = points.map((p) => p.value);
    const rawMin = Math.min(...vals);
    const rawMax = Math.max(...vals);
    const span = rawMax - rawMin || 1;
    const padX = 4;
    const padY = 14;
    const usableX = 100 - padX * 2;
    const usableY = 100 - padY * 2;

    const mapped = points.map((p, idx) => ({
      x:
        points.length === 1
          ? 50
          : padX + (idx / (points.length - 1)) * usableX,
      y: padY + (1 - (p.value - rawMin) / span) * usableY,
    }));

    return {
      coords: mapped,
      path: buildSmoothPath(mapped),
      minVal: rawMin,
      maxVal: rawMax,
    };
  }, [points]);

  const currentPoint = points[resolvedIndex];
  const currentCoord = coords[resolvedIndex];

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

        {series.length > 1 && (
          <div
            role="group"
            aria-label="趋势周期切换"
            className="flex items-center gap-1 rounded-full bg-bg p-1 motion-safe:transition-colors motion-safe:duration-350 motion-safe:ease-atelier"
          >
            {series.map((item) => {
              const selected = item.id === activeSeries?.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => {
                    setSeriesId(item.id);
                    setActiveIndex(null);
                  }}
                  className={`forma-action cursor-pointer rounded-full px-3 py-1 text-[11px] font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                    selected
                      ? "bg-surface text-ink"
                      : "text-ink-2 hover:text-ink"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex items-baseline gap-2">
          <span className="text-4xl font-semibold tracking-tight text-ink tabular-nums">
            {currentPoint ? currentPoint.value : "—"}
          </span>
          {unit && (
            <span className="text-sm font-medium text-ink-3">{unit}</span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {currentPoint && (
            <span className="rounded-full bg-surface-2 px-2.5 py-1 font-mono text-[11px] font-medium text-ink-2 tabular-nums">
              {currentPoint.label}
            </span>
          )}
          {delta && (
            <StatusBadge tone={deltaTone} size="sm">
              {delta}
            </StatusBadge>
          )}
        </div>
      </div>

      <div
        className="relative h-32 w-full rounded-2xl bg-bg/60 motion-safe:transition-colors motion-safe:duration-350 motion-safe:ease-atelier"
        onMouseLeave={() => setActiveIndex(null)}
      >
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="h-full w-full overflow-visible"
          aria-hidden="true"
        >
          <line
            x1="4"
            y1="50"
            x2="96"
            y2="50"
            strokeWidth="1"
            strokeDasharray="2 3"
            vectorEffect="non-scaling-stroke"
            className="stroke-surface-3"
          />
          {path && (
            <path
              d={path}
              fill="none"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
              className="stroke-accent motion-safe:transition-[d] motion-safe:duration-300 motion-safe:ease-out-expo"
            />
          )}
        </svg>

        {currentCoord && (
          <>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-3 bottom-3 -translate-x-px border-l border-dashed border-ink-3/60 motion-safe:transition-[left] motion-safe:duration-150 motion-safe:ease-out-expo"
              style={{ left: `${currentCoord.x}%` }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-accent bg-surface motion-safe:transition-[left,top] motion-safe:duration-150 motion-safe:ease-out-expo"
              style={{
                left: `${currentCoord.x}%`,
                top: `${currentCoord.y}%`,
              }}
            />
          </>
        )}

        <div className="absolute inset-0 flex">
          {points.map((pt, idx) => (
            <button
              key={`${activeSeries?.id}-${pt.label}-${idx}`}
              type="button"
              aria-label={`${pt.label}: ${pt.value}${unit}`}
              onMouseEnter={() => setActiveIndex(idx)}
              onFocus={() => setActiveIndex(idx)}
              onClick={() => setActiveIndex(idx)}
              className="hover:bg-accent/5 motion-safe:transition-colors motion-safe:duration-150 h-full flex-1 cursor-crosshair bg-transparent focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent"
            />
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between font-mono text-[10px] text-ink-3 tabular-nums">
        <span>{points[0]?.label ?? ""}</span>
        <span>
          MIN {minVal}
          {unit} · MAX {maxVal}
          {unit}
        </span>
        <span>{points[points.length - 1]?.label ?? ""}</span>
      </div>
    </div>
  );
}
