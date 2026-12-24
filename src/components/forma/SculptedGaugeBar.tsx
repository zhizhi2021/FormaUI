import { StatusBadge, type StatusTone } from "./StatusBadge";

export interface SculptedGaugeBarProps {
  eyebrow?: string;
  title: string;
  value: number;
  min?: number;
  max?: number;
  segments?: number;
  unit?: string;
  warnAt?: number;
  dangerAt?: number;
  onChange?: (next: number) => void;
  className?: string;
}

export function SculptedGaugeBar({
  eyebrow,
  title,
  value,
  min = 0,
  max = 100,
  segments = 20,
  unit = "%",
  warnAt = 70,
  dangerAt = 88,
  onChange,
  className = "",
}: SculptedGaugeBarProps) {
  const span = max - min || 1;
  const clamped = Math.max(min, Math.min(max, value));
  const activeCount = Math.round(((clamped - min) / span) * segments);

  const isDanger = clamped >= dangerAt;
  const isWarn = !isDanger && clamped >= warnAt;
  const tone: StatusTone = isDanger ? "danger" : isWarn ? "warn" : "ok";
  const statusText = isDanger ? "临界" : isWarn ? "偏高" : "正常";
  const activeBarClass = isDanger
    ? "bg-danger"
    : isWarn
      ? "bg-warn"
      : "bg-accent";

  const handlePick = (idx: number) => {
    if (!onChange) return;
    const next = Math.round(min + ((idx + 1) / segments) * span);
    onChange(Math.max(min, Math.min(max, next)));
  };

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

        <StatusBadge tone={tone} dot size="md">
          {statusText}
        </StatusBadge>
      </div>

      <div className="flex items-baseline justify-between gap-3">
        <div className="flex items-baseline gap-1.5">
          <span className="text-4xl font-semibold tracking-tight text-ink tabular-nums">
            {clamped}
          </span>
          <span className="text-sm font-medium text-ink-3">{unit}</span>
        </div>
        <span className="font-mono text-[11px] text-ink-3 tabular-nums">
          {activeCount} / {segments} 格
        </span>
      </div>

      <div
        role={onChange ? "group" : "meter"}
        aria-label={title}
        aria-valuemin={onChange ? undefined : min}
        aria-valuemax={onChange ? undefined : max}
        aria-valuenow={onChange ? undefined : clamped}
        className="flex items-center gap-1.5 rounded-[22px] bg-bg p-3 motion-safe:transition-colors motion-safe:duration-350 motion-safe:ease-atelier"
      >
        {Array.from({ length: segments }, (_, idx) => {
          const filled = idx < activeCount;
          const barClass = filled ? activeBarClass : "bg-surface-2";

          if (onChange) {
            const targetVal = Math.round(min + ((idx + 1) / segments) * span);
            return (
              <button
                key={idx}
                type="button"
                aria-label={`设置${title}为 ${targetVal}${unit}`}
                aria-pressed={idx === activeCount - 1}
                onClick={() => handlePick(idx)}
                className={`motion-safe:active:scale-y-95 h-11 flex-1 cursor-pointer rounded-full motion-safe:transition-[background-color,transform,translate,scale,rotate] motion-safe:duration-200 motion-safe:ease-atelier focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-safe:hover:scale-y-108 ${barClass}`}
              />
            );
          }

          return (
            <span
              key={idx}
              aria-hidden="true"
              className={`h-11 flex-1 rounded-full motion-safe:transition-colors motion-safe:duration-250 motion-safe:ease-atelier ${barClass}`}
            />
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] text-ink-3 tabular-nums">
        <span>
          MIN {min}
          {unit}
        </span>
        <span>
          告警 ≥ {warnAt}
          {unit} · 临界 ≥ {dangerAt}
          {unit}
        </span>
        <span>
          MAX {max}
          {unit}
        </span>
      </div>
    </div>
  );
}
