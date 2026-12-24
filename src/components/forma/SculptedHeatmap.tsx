import { useMemo, useState } from "react";

export interface HeatmapCell {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
  note?: string;
}

export interface SculptedHeatmapProps {
  eyebrow?: string;
  title: string;
  cells: HeatmapCell[];
  weeks?: number;
  unit?: string;
  className?: string;
}

const LEVEL_CLASSES: Record<0 | 1 | 2 | 3 | 4, string> = {
  0: "bg-surface-2",
  1: "bg-accent/20",
  2: "bg-accent/45",
  3: "bg-accent/72",
  4: "bg-accent",
};

const WEEKDAY_LABELS = ["一", "", "三", "", "五", "", ""];

export function SculptedHeatmap({
  eyebrow,
  title,
  cells,
  weeks = 12,
  unit = "次提交",
  className = "",
}: SculptedHeatmapProps) {
  const [hovered, setHovered] = useState<HeatmapCell | null>(null);
  const [filterLevel, setFilterLevel] = useState<0 | 1 | 2 | 3 | 4 | null>(
    null,
  );

  const { columns, total, longestStreak } = useMemo(() => {
    const slice = cells.slice(-weeks * 7);
    const cols: HeatmapCell[][] = [];
    for (let w = 0; w < weeks; w += 1) {
      const start = w * 7;
      const chunk = slice.slice(start, start + 7);
      if (chunk.length > 0) cols.push(chunk);
    }

    let sum = 0;
    let streak = 0;
    let maxStreak = 0;
    for (const c of slice) {
      sum += c.count;
      if (c.count > 0) {
        streak += 1;
        if (streak > maxStreak) maxStreak = streak;
      } else {
        streak = 0;
      }
    }

    return { columns: cols, total: sum, longestStreak: maxStreak };
  }, [cells, weeks]);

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

        <div
          aria-live="polite"
          className="inline-flex min-h-[30px] items-center gap-2 rounded-full bg-bg px-3.5 py-1.5 text-xs text-ink-2 tabular-nums motion-safe:transition-colors motion-safe:duration-350 motion-safe:ease-atelier"
        >
          {hovered ? (
            <>
              <span className="font-mono text-[11px] font-medium text-ink">
                {hovered.date}
              </span>
              <span className="text-ink-3">·</span>
              <span className="font-semibold text-accent">
                {hovered.count} {unit}
              </span>
              {hovered.note && (
                <span className="hidden text-ink-3 sm:inline">
                  （{hovered.note}）
                </span>
              )}
            </>
          ) : (
            <>
              <span className="font-semibold text-ink">
                {total} {unit}
              </span>
              <span className="text-ink-3">·</span>
              <span>最长连续 {longestStreak} 天</span>
            </>
          )}
        </div>
      </div>

      <div
        className="flex items-stretch gap-2"
        onMouseLeave={() => setHovered(null)}
      >
        <div
          aria-hidden="true"
          className="grid shrink-0 grid-rows-7 gap-1.5 py-0.5 text-[10px] font-medium text-ink-3"
        >
          {WEEKDAY_LABELS.map((label, idx) => (
            <span key={idx} className="grid place-items-center leading-none">
              {label}
            </span>
          ))}
        </div>

        <div
          className="grid min-w-0 flex-1 gap-1.5"
          style={{
            gridTemplateColumns: `repeat(${Math.max(1, columns.length)}, minmax(0, 1fr))`,
          }}
        >
          {columns.map((col, colIdx) => (
            <div key={colIdx} className="grid grid-rows-7 gap-1.5">
              {col.map((cell) => {
                const dimmed =
                  filterLevel !== null && cell.level !== filterLevel;
                const isSelected = hovered?.date === cell.date;
                return (
                  <button
                    key={cell.date}
                    type="button"
                    aria-label={`${cell.date}，${cell.count} ${unit}${cell.note ? `，${cell.note}` : ""}`}
                    onMouseEnter={() => setHovered(cell)}
                    onFocus={() => setHovered(cell)}
                    onClick={() =>
                      setHovered((prev) =>
                        prev?.date === cell.date ? null : cell,
                      )
                    }
                    className={[
                      "motion-safe:hover:scale-110 motion-safe:active:scale-95 aspect-square w-full cursor-pointer rounded-[6px] motion-safe:transition-[opacity,transform,translate,scale,rotate,background-color] motion-safe:duration-200 motion-safe:ease-atelier focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
                      LEVEL_CLASSES[cell.level],
                      dimmed ? "opacity-20" : "opacity-100",
                      isSelected
                        ? "outline-2 outline-ink outline-offset-1"
                        : "",
                    ].join(" ")}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-[11px] text-ink-3">
          {filterLevel !== null
            ? `已筛选强度 L${filterLevel}，再次点击取消`
            : `近 ${columns.length} 周研发活跃度分布`}
        </span>

        <div
          role="group"
          aria-label="活跃强度筛选"
          className="flex items-center gap-1.5"
        >
          <span className="mr-0.5 text-[10px] text-ink-3">低</span>
          {([0, 1, 2, 3, 4] as const).map((lvl) => {
            const active = filterLevel === lvl;
            return (
              <button
                key={lvl}
                type="button"
                aria-label={`筛选活跃强度 ${lvl}`}
                aria-pressed={active}
                onClick={() =>
                  setFilterLevel((prev) => (prev === lvl ? null : lvl))
                }
                className={[
                  "h-3.5 w-3.5 cursor-pointer rounded-[4px] motion-safe:transition-transform motion-safe:duration-150 motion-safe:ease-atelier focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                  LEVEL_CLASSES[lvl],
                  active
                    ? "motion-safe:scale-110 outline-2 outline-ink outline-offset-1"
                    : "motion-safe:hover:scale-110",
                ].join(" ")}
              />
            );
          })}
          <span className="ml-0.5 text-[10px] text-ink-3">高</span>
        </div>
      </div>
    </div>
  );
}
