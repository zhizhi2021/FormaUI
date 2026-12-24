import { useMemo, useState } from "react";

export interface SculptedDateRangeProps {
  eyebrow?: string;
  title: string;
  value: [string, string];
  onChange: (next: [string, string]) => void;
  initialMonth?: string;
  className?: string;
}

const WEEKDAYS = ["一", "二", "三", "四", "五", "六", "日"];

function formatLocalDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function parseLocalDate(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

function diffDaysInclusive(startIso: string, endIso: string): number {
  const a = parseLocalDate(startIso);
  const b = parseLocalDate(endIso);
  const ms = Math.abs(b.getTime() - a.getTime());
  return Math.round(ms / 86_400_000) + 1;
}

function shiftMonth(year: number, monthIdx: number, delta: number) {
  const next = new Date(year, monthIdx + delta, 1);
  return { year: next.getFullYear(), monthIdx: next.getMonth() };
}

export function SculptedDateRange({
  eyebrow,
  title,
  value,
  onChange,
  initialMonth,
  className = "",
}: SculptedDateRangeProps) {
  const seed = parseLocalDate(initialMonth ? `${initialMonth}-01` : value[0]);
  const [view, setView] = useState({
    year: seed.getFullYear(),
    monthIdx: seed.getMonth(),
  });
  const [pickingEnd, setPickingEnd] = useState(false);

  const [startIso, endIso] =
    value[0] <= value[1] ? value : [value[1], value[0]];

  const days = useMemo(() => {
    const first = new Date(view.year, view.monthIdx, 1);
    const totalDays = new Date(view.year, view.monthIdx + 1, 0).getDate();
    const mondayOffset = (first.getDay() + 6) % 7;
    const cells: (string | null)[] = Array.from(
      { length: mondayOffset },
      () => null,
    );
    for (let d = 1; d <= totalDays; d += 1) {
      cells.push(formatLocalDate(new Date(view.year, view.monthIdx, d)));
    }
    return cells;
  }, [view.year, view.monthIdx]);

  const handleDayClick = (iso: string) => {
    if (!pickingEnd) {
      onChange([iso, iso]);
      setPickingEnd(true);
      return;
    }
    const next: [string, string] =
      iso < startIso ? [iso, startIso] : [startIso, iso];
    onChange(next);
    setPickingEnd(false);
  };

  const applyPreset = (kind: "7d" | "14d" | "month") => {
    setPickingEnd(false);
    if (kind === "month") {
      const start = formatLocalDate(new Date(view.year, view.monthIdx, 1));
      const end = formatLocalDate(new Date(view.year, view.monthIdx + 1, 0));
      onChange([start, end]);
      return;
    }
    const count = kind === "7d" ? 6 : 13;
    const endDate = new Date(view.year, view.monthIdx, 16);
    const startDate = new Date(endDate);
    startDate.setDate(endDate.getDate() - count);
    onChange([formatLocalDate(startDate), formatLocalDate(endDate)]);
  };

  const dayCount = diffDaysInclusive(startIso, endIso);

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

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            aria-label="上个月"
            onClick={() => setView((v) => shiftMonth(v.year, v.monthIdx, -1))}
            className="grid h-8 w-8 forma-action cursor-pointer place-items-center rounded-full bg-surface-2 text-ink hover:bg-surface-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>
          <span className="min-w-[88px] text-center font-mono text-xs font-semibold text-ink tabular-nums">
            {view.year}-{String(view.monthIdx + 1).padStart(2, "0")}
          </span>
          <button
            type="button"
            aria-label="下个月"
            onClick={() => setView((v) => shiftMonth(v.year, v.monthIdx, 1))}
            className="grid h-8 w-8 forma-action cursor-pointer place-items-center rounded-full bg-surface-2 text-ink hover:bg-surface-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M9 18l6-6-6-6" />
            </svg>
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {[
          { id: "7d" as const, label: "近 7 天" },
          { id: "14d" as const, label: "近 14 天" },
          { id: "month" as const, label: "本月" },
        ].map((preset) => (
          <button
            key={preset.id}
            type="button"
            onClick={() => applyPreset(preset.id)}
            className="forma-action cursor-pointer rounded-full bg-bg px-3 py-1 text-[11px] font-medium text-ink-2 hover:bg-surface-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            {preset.label}
          </button>
        ))}
        {pickingEnd && (
          <span className="ml-auto font-mono text-[10px] font-medium text-accent">
            请选择结束日期…
          </span>
        )}
      </div>

      <div className="space-y-1.5">
        <div
          aria-hidden="true"
          className="grid grid-cols-7 text-center text-[11px] font-medium text-ink-3"
        >
          {WEEKDAYS.map((w) => (
            <span key={w} className="py-1">
              {w}
            </span>
          ))}
        </div>

        <div key={`${view.year}-${view.monthIdx}`} className="forma-panel-in grid grid-cols-7 gap-y-1">
          {days.map((iso, idx) => {
            if (!iso) {
              return <span key={`empty-${idx}`} className="h-9" />;
            }
            const isStart = iso === startIso;
            const isEnd = iso === endIso;
            const isSingle = isStart && isEnd;
            const inRange = iso > startIso && iso < endIso;
            const dayNum = Number(iso.split("-")[2]);

            const bandClass = isSingle
              ? ""
              : isStart
                ? "rounded-l-full bg-accent/14"
                : isEnd
                  ? "rounded-r-full bg-accent/14"
                  : inRange
                    ? "bg-accent/14"
                    : "";

            return (
              <div
                key={iso}
                className={`flex h-9 items-center justify-center ${bandClass}`}
              >
                <button
                  type="button"
                  aria-label={iso}
                  aria-pressed={isStart || isEnd || inRange}
                  onClick={() => handleDayClick(iso)}
                  className={[
                    "grid h-8 w-8 forma-action cursor-pointer place-items-center rounded-full text-xs font-medium tabular-nums focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                    isStart || isEnd
                      ? "bg-accent font-semibold text-accent-fg"
                      : inRange
                        ? "text-ink hover:bg-accent/20"
                        : "text-ink-2 hover:bg-surface-2 hover:text-ink",
                  ].join(" ")}
                >
                  {dayNum}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-full bg-bg px-4 py-2 text-xs tabular-nums motion-safe:transition-colors motion-safe:duration-350 motion-safe:ease-atelier">
        <span className="font-mono text-[11px] font-medium text-ink">
          {startIso} <span className="text-ink-3">→</span> {endIso}
        </span>
        <span className="font-semibold text-accent">共 {dayCount} 天</span>
      </div>
    </div>
  );
}
