export interface FlatTimePickerProps {
  label?: string;
  value: string; // "HH:MM"
  onChange: (next: string) => void;
  presets?: string[];
  minuteStep?: number;
  className?: string;
}

function parseTime(value: string): [number, number] {
  const [h, m] = value.split(":").map(Number);
  return [
    Number.isFinite(h) ? Math.min(23, Math.max(0, h)) : 9,
    Number.isFinite(m) ? Math.min(59, Math.max(0, m)) : 0,
  ];
}

function pad2(n: number) {
  return String(n).padStart(2, "0");
}

export function FlatTimePicker({
  label,
  value,
  onChange,
  presets = ["09:00", "14:30", "18:00", "21:00"],
  minuteStep = 5,
  className = "",
}: FlatTimePickerProps) {
  const [hour, minute] = parseTime(value);

  const setHour = (next: number) => {
    const wrapped = (next + 24) % 24;
    onChange(`${pad2(wrapped)}:${pad2(minute)}`);
  };

  const setMinute = (next: number) => {
    const wrapped = (next + 60) % 60;
    onChange(`${pad2(hour)}:${pad2(wrapped)}`);
  };

  return (
    <div className={`space-y-3 ${className}`}>
      {label && (
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold tracking-tight text-ink">
            {label}
          </span>
          <span className="rounded-full bg-surface-2 px-3 py-0.5 font-mono text-xs font-semibold text-ink tabular-nums">
            {pad2(hour)}:{pad2(minute)}
          </span>
        </div>
      )}

      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 rounded-[22px] bg-bg p-3 motion-safe:transition-colors motion-safe:duration-350 motion-safe:ease-atelier">
        <div className="flex items-center justify-between rounded-full bg-surface p-1">
          <button
            type="button"
            aria-label="减少小时"
            onClick={() => setHour(hour - 1)}
            className="grid h-8 w-8 forma-action cursor-pointer place-items-center rounded-full bg-surface-2 text-ink hover:bg-surface-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            −
          </button>
          <span key={hour} className="forma-spring-pop font-mono text-base font-semibold text-ink tabular-nums">
            {pad2(hour)}
          </span>
          <button
            type="button"
            aria-label="增加小时"
            onClick={() => setHour(hour + 1)}
            className="grid h-8 w-8 forma-action cursor-pointer place-items-center rounded-full bg-surface-2 text-ink hover:bg-surface-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            +
          </button>
        </div>

        <span className="font-mono text-lg font-bold text-ink-3">:</span>

        <div className="flex items-center justify-between rounded-full bg-surface p-1">
          <button
            type="button"
            aria-label="减少分钟"
            onClick={() => setMinute(minute - minuteStep)}
            className="grid h-8 w-8 forma-action cursor-pointer place-items-center rounded-full bg-surface-2 text-ink hover:bg-surface-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            −
          </button>
          <span key={minute} className="forma-spring-pop font-mono text-base font-semibold text-ink tabular-nums">
            {pad2(minute)}
          </span>
          <button
            type="button"
            aria-label="增加分钟"
            onClick={() => setMinute(minute + minuteStep)}
            className="grid h-8 w-8 forma-action cursor-pointer place-items-center rounded-full bg-surface-2 text-ink hover:bg-surface-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            +
          </button>
        </div>
      </div>

      {presets.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          {presets.map((preset) => {
            const active = preset === `${pad2(hour)}:${pad2(minute)}`;
            return (
              <button
                key={preset}
                type="button"
                aria-pressed={active}
                onClick={() => onChange(preset)}
                className={`forma-action cursor-pointer rounded-full px-3 py-1 font-mono text-[11px] font-semibold tabular-nums ${
                  active
                    ? "bg-accent text-accent-fg"
                    : "bg-surface-2 text-ink-2 hover:bg-surface-3 hover:text-ink"
                }`}
              >
                {preset}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
