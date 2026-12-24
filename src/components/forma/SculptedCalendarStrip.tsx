import { useMemo, useState } from "react";
import { StatusBadge } from "./StatusBadge";

export interface CalendarEvent {
  id: string;
  title: string;
  time: string;
  tone?: "ok" | "accent" | "warn" | "danger" | "neutral";
}

export interface SculptedCalendarStripProps {
  selectedDate?: Date;
  defaultDate?: Date;
  onSelectDate?: (date: Date) => void;
  events?: Record<string, CalendarEvent[]>;
  className?: string;
}

const WEEKDAYS = ["一", "二", "三", "四", "五", "六", "日"];

function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function startOfWeekMonday(date: Date): Date {
  const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = copy.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  copy.setDate(copy.getDate() + diff);
  return copy;
}

function addDays(date: Date, days: number): Date {
  const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  copy.setDate(copy.getDate() + days);
  return copy;
}

const DOT_TONES: Record<string, string> = {
  ok: "bg-ok",
  accent: "bg-accent",
  warn: "bg-warn",
  danger: "bg-danger",
  neutral: "bg-ink-3",
};

export function SculptedCalendarStrip({
  selectedDate: controlledDate,
  defaultDate,
  onSelectDate,
  events = {},
  className = "",
}: SculptedCalendarStripProps) {
  const [internalDate, setInternalDate] = useState<Date>(
    () => defaultDate ?? new Date()
  );
  const [weekAnchor, setWeekAnchor] = useState<Date>(() =>
    startOfWeekMonday(defaultDate ?? controlledDate ?? new Date())
  );

  const isControlled = controlledDate !== undefined;
  const activeDate = isControlled ? controlledDate : internalDate;
  const activeKey = toDateKey(activeDate);

  const days = useMemo(
    () => Array.from({ length: 7 }, (_, i) => addDays(weekAnchor, i)),
    [weekAnchor]
  );

  const weekKey = toDateKey(weekAnchor);
  const monthLabel = `${weekAnchor.getFullYear()} 年 ${weekAnchor.getMonth() + 1} 月`;
  const activeEvents = events[activeKey] ?? [];

  const selectDate = (d: Date) => {
    if (!isControlled) setInternalDate(d);
    onSelectDate?.(d);
  };

  const goToday = () => {
    const today = defaultDate ?? new Date();
    setWeekAnchor(startOfWeekMonday(today));
    selectDate(today);
  };

  return (
    <div className={`flex flex-col justify-between gap-5 ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="font-mono text-[10px] tracking-widest text-ink-3 uppercase">
            Schedule Strip
          </span>
          <h2 className="mt-1 text-lg font-semibold tracking-tight tabular-nums">
            {monthLabel}
          </h2>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={goToday}
            className="forma-action cursor-pointer rounded-full bg-surface-2 px-3 py-1 text-xs font-semibold text-ink hover:bg-surface-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            回到基准日
          </button>
          <button
            type="button"
            aria-label="上一周"
            onClick={() => setWeekAnchor((prev) => addDays(prev, -7))}
            className="grid h-8 w-8 forma-action cursor-pointer place-items-center rounded-full bg-surface-2 text-ink hover:bg-surface-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>
          <button
            type="button"
            aria-label="下一周"
            onClick={() => setWeekAnchor((prev) => addDays(prev, 7))}
            className="grid h-8 w-8 forma-action cursor-pointer place-items-center rounded-full bg-surface-2 text-ink hover:bg-surface-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M9 18l6-6-6-6" />
            </svg>
          </button>
        </div>
      </div>

      <div
        key={weekKey}
        className="forma-panel-in grid grid-cols-7 gap-1.5"
        role="group"
        aria-label="选择日期"
      >
        {days.map((day, idx) => {
          const key = toDateKey(day);
          const isSelected = key === activeKey;
          const dayEvents = events[key] ?? [];
          return (
            <button
              key={key}
              type="button"
              aria-pressed={isSelected}
              aria-label={`${day.getMonth() + 1}月${day.getDate()}日 周${WEEKDAYS[idx]}`}
              onClick={() => selectDate(day)}
              className={[
                "flex forma-action cursor-pointer flex-col items-center gap-1.5 rounded-[22px] py-2.5",
                "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                isSelected
                  ? "bg-accent text-accent-fg"
                  : "bg-bg text-ink hover:bg-surface-2",
              ].join(" ")}
            >
              <span
                className={`text-[10px] font-medium ${
                  isSelected ? "opacity-80" : "text-ink-3"
                }`}
              >
                {WEEKDAYS[idx]}
              </span>
              <span className="text-[15px] font-semibold tabular-nums">
                {day.getDate()}
              </span>
              <span className="flex h-1.5 items-center gap-1" aria-hidden="true">
                {dayEvents.slice(0, 2).map((ev) => (
                  <span
                    key={ev.id}
                    className={`h-1.5 w-1.5 rounded-full ${
                      isSelected
                        ? "bg-accent-fg"
                        : DOT_TONES[ev.tone ?? "accent"]
                    }`}
                  />
                ))}
              </span>
            </button>
          );
        })}
      </div>

      <div className="space-y-2 border-t border-surface-2 pt-4">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[11px] font-medium text-ink-3 tabular-nums">
            {activeKey}
          </span>
          <StatusBadge tone={activeEvents.length > 0 ? "accent" : "neutral"}>
            {activeEvents.length} 项日程
          </StatusBadge>
        </div>

        <div key={activeKey} className="forma-panel-in space-y-2">
          {activeEvents.length === 0 ? (
            <div className="rounded-2xl bg-bg px-4 py-5 text-center text-xs text-ink-3">
              当天暂无排期，保持专注。
            </div>
          ) : (
            activeEvents.map((ev) => (
              <div
                key={ev.id}
                className="flex items-center justify-between gap-3 rounded-2xl bg-bg px-4 py-3"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    aria-hidden="true"
                    className={`h-2 w-2 shrink-0 rounded-full ${
                      DOT_TONES[ev.tone ?? "accent"]
                    }`}
                  />
                  <span className="truncate text-[13px] font-semibold text-ink">
                    {ev.title}
                  </span>
                </div>
                <span className="shrink-0 font-mono text-[11px] text-ink-3 tabular-nums">
                  {ev.time}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
