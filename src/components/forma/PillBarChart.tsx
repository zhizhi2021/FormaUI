import { useState } from "react";
import { SegmentedControl } from "./SegmentedControl";

export interface BarDatum {
  label: string;
  value: number;
}

export interface PillBarChartProps {
  title: string;
  unit?: string;
  weekly: BarDatum[];
  monthly: BarDatum[];
  range?: "weekly" | "monthly";
  defaultRange?: "weekly" | "monthly";
  onRangeChange?: (next: "weekly" | "monthly") => void;
  weeklyLabel?: string;
  monthlyLabel?: string;
  className?: string;
}

export function PillBarChart({
  title,
  unit = "",
  weekly,
  monthly,
  range: controlledRange,
  defaultRange = "weekly",
  onRangeChange,
  weeklyLabel = "本周",
  monthlyLabel = "本月",
  className = "",
}: PillBarChartProps) {
  const [internalRange, setInternalRange] = useState<"weekly" | "monthly">(
    defaultRange
  );
  const [activeIdx, setActiveIdx] = useState<number | null>(null);

  const isControlled = controlledRange !== undefined;
  const currentRange = isControlled ? controlledRange : internalRange;

  const data = currentRange === "weekly" ? weekly : monthly;
  const max = Math.max(...data.map((d) => d.value), 1);
  const dataSig = data.map((d) => `${d.label}:${d.value}`).join("|");

  const handleRangeChange = (next: "weekly" | "monthly") => {
    if (!isControlled) setInternalRange(next);
    setActiveIdx(null);
    onRangeChange?.(next);
  };

  const lang = typeof document !== "undefined" ? document.documentElement.lang : "zh-CN";
  const rangeAria =
    lang === "en-US"
      ? "Time range"
      : lang === "ru-RU"
      ? "Период"
      : lang === "zh-TW"
      ? "統計週期"
      : "统计周期";
  const emptyLabel =
    lang === "en-US"
      ? "No chart data yet"
      : lang === "ru-RU"
      ? "Нет данных"
      : lang === "zh-TW"
      ? "暫無統計資料"
      : "暂无统计数据";

  return (
    <div
      className={`rounded-card-xl bg-surface p-7 transition-colors duration-300 ease-atelier ${className}`}
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-base font-semibold tracking-tight text-ink">
          {title}
        </h3>

        <SegmentedControl
          ariaLabel={rangeAria}
          value={currentRange}
          onChange={handleRangeChange}
          options={[
            { value: "weekly", label: weeklyLabel },
            { value: "monthly", label: monthlyLabel },
          ]}
        />
      </div>

      {data.length === 0 ? (
        <div className="grid h-44 place-items-center rounded-2xl bg-bg text-xs text-ink-3">
          {emptyLabel}
        </div>
      ) : (
        <div
          key={`${currentRange}-${dataSig}`}
          className="flex h-44 items-end justify-between gap-2 sm:gap-3.5"
          role="group"
          aria-label={title}
        >
          {data.map((item, idx) => {
            const pct = Math.max((item.value / max) * 100, 12);
            const isHot =
              activeIdx === idx || (activeIdx === null && item.value === max);
            const delayMs = Math.min(idx * 32, 320);
            return (
              <button
                key={`${currentRange}-${item.label}`}
                type="button"
                aria-label={`${item.label}: ${item.value}${unit}`}
                onMouseEnter={() => setActiveIdx(idx)}
                onMouseLeave={() => setActiveIdx(null)}
                onFocus={() => setActiveIdx(idx)}
                onBlur={() => setActiveIdx(null)}
                onClick={() => setActiveIdx((prev) => (prev === idx ? null : idx))}
                className="flex h-full min-w-0 flex-1 forma-action cursor-pointer flex-col items-center justify-end gap-2.5 rounded-2xl px-0.5 py-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <span className="relative h-5 w-full">
                  <span
                    className={[
                      "absolute top-0 whitespace-nowrap rounded-full px-2 py-0.5 font-mono text-[11px] font-medium tabular-nums transition-[opacity,transform] duration-200 ease-atelier",
                      idx === 0
                        ? "left-0"
                        : idx === data.length - 1
                          ? "right-0"
                          : "left-1/2 -translate-x-1/2",
                      isHot
                        ? "translate-y-0 scale-100 bg-surface-2 text-ink opacity-100"
                        : "translate-y-1 scale-95 text-ink-3 opacity-0",
                    ].join(" ")}
                  >
                    {item.value}
                    {unit}
                  </span>
                </span>

                <span className="relative flex w-full flex-1 items-end justify-center">
                  <span
                    style={{
                      height: `${pct}%`,
                      animationDelay: `${delayMs}ms`,
                    }}
                    className={[
                      "forma-bar-rise block w-full max-w-[34px] rounded-full transition-colors duration-250 ease-atelier",
                      isHot ? "bg-accent" : "bg-surface-2",
                    ].join(" ")}
                  />
                </span>

                <span
                  className={`text-[11px] font-medium transition-colors duration-200 ${
                    isHot ? "text-ink" : "text-ink-3"
                  }`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
