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

  const handleRangeChange = (next: "weekly" | "monthly") => {
    if (!isControlled) setInternalRange(next);
    setActiveIdx(null);
    onRangeChange?.(next);
  };

  return (
    <div
      className={`rounded-card-xl bg-surface p-7 motion-safe:transition-colors motion-safe:duration-300 motion-safe:ease-atelier ${className}`}
    >
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="font-mono text-[10px] tracking-widest text-ink-3 uppercase">
            Metrics / Pill Bar
          </span>
          <h3 className="mt-1 text-lg font-semibold tracking-tight text-ink">
            {title}
          </h3>
        </div>

        <SegmentedControl
          ariaLabel="统计周期"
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
          暂无统计数据
        </div>
      ) : (
        <div
          className="flex h-44 items-end justify-between gap-2 sm:gap-3.5"
          role="group"
          aria-label={title}
        >
          {data.map((item, idx) => {
            const pct = Math.max((item.value / max) * 100, 12);
            const isHot =
              activeIdx === idx || (activeIdx === null && item.value === max);
            return (
              <button
                key={item.label}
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
                      "absolute top-0 whitespace-nowrap rounded-full px-2 py-0.5 font-mono text-[11px] font-medium tabular-nums motion-safe:transition-[opacity,transform,translate,scale,rotate] motion-safe:duration-200",
                      idx === 0
                        ? "left-0"
                        : idx === data.length - 1
                          ? "right-0"
                          : "left-1/2 -translate-x-1/2",
                      isHot
                        ? "bg-surface-2 text-ink opacity-100 motion-safe:scale-100"
                        : "text-ink-3 opacity-0 motion-safe:scale-95",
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
                    }}
                    className={[
                      "block w-full max-w-[34px] rounded-full motion-safe:transition-[height,background-color] motion-safe:duration-400 motion-safe:ease-atelier",
                      isHot ? "bg-accent" : "bg-surface-2",
                    ].join(" ")}
                  />
                </span>

                <span
                  className={`text-[11px] font-medium motion-safe:transition-colors ${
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
