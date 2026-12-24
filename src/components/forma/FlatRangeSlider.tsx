import { useId } from "react";

export interface RangePreset {
  label: string;
  range: [number, number];
}

export interface FlatRangeSliderProps {
  label: string;
  min?: number;
  max?: number;
  step?: number;
  minGap?: number;
  value: [number, number];
  onChange: (next: [number, number]) => void;
  formatValue?: (n: number) => string;
  presets?: RangePreset[];
  disabled?: boolean;
  className?: string;
}

export function FlatRangeSlider({
  label,
  min = 0,
  max = 100,
  step = 1,
  minGap = step,
  value,
  onChange,
  formatValue = (n) => `${n}`,
  presets,
  disabled = false,
  className = "",
}: FlatRangeSliderProps) {
  const id = useId();
  const [rawLow, rawHigh] = value;
  const low = Math.max(min, Math.min(rawLow, max));
  const high = Math.max(low, Math.min(rawHigh, max));
  const span = max - min || 1;
  const lowPct = ((low - min) / span) * 100;
  const highPct = ((high - min) / span) * 100;
  const prioritizeLow = low > max - span * 0.15;

  const handleLowChange = (raw: number) => {
    const clamped = Math.min(raw, high - minGap);
    onChange([Math.max(min, clamped), high]);
  };

  const handleHighChange = (raw: number) => {
    const clamped = Math.max(raw, low + minGap);
    onChange([low, Math.min(max, clamped)]);
  };

  return (
    <div className={`space-y-3 ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label
          htmlFor={`${id}-low`}
          className="text-xs font-semibold tracking-tight text-ink"
        >
          {label}
        </label>
        <span className="rounded-full bg-surface-2 px-3 py-1 font-mono text-[11px] font-semibold text-ink tabular-nums">
          {formatValue(low)} — {formatValue(high)}
        </span>
      </div>

      <div
        className={`group/range relative flex h-8 items-center ${disabled ? "opacity-50" : ""}`}
      >
        <div
          aria-hidden="true"
          className="h-3 w-full rounded-full bg-surface-2 motion-safe:transition-colors motion-safe:duration-350 motion-safe:ease-atelier"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute h-3 rounded-full bg-accent motion-safe:transition-[left,width,background-color] motion-safe:duration-200 motion-safe:ease-snappy motion-safe:group-has-[:active]/range:duration-0"
          style={{
            left: `${lowPct}%`,
            width: `${Math.max(0, highPct - lowPct)}%`,
          }}
        />

        <input
          id={`${id}-low`}
          type="range"
          min={min}
          max={max}
          step={step}
          value={low}
          disabled={disabled}
          aria-label={`${label} 最小值`}
          onChange={(e) => handleLowChange(Number(e.target.value))}
          className={`forma-range-dual absolute inset-0 h-8 w-full ${
            prioritizeLow ? "z-20" : "z-10"
          }`}
        />
        <input
          id={`${id}-high`}
          type="range"
          min={min}
          max={max}
          step={step}
          value={high}
          disabled={disabled}
          aria-label={`${label} 最大值`}
          onChange={(e) => handleHighChange(Number(e.target.value))}
          className={`forma-range-dual absolute inset-0 h-8 w-full ${
            prioritizeLow ? "z-10" : "z-20"
          }`}
        />
      </div>

      <div className="flex items-center justify-between font-mono text-[10px] text-ink-3 tabular-nums">
        <span>{formatValue(min)}</span>
        <span>{formatValue(max)}</span>
      </div>

      {presets && presets.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
          {presets.map((preset) => {
            const active =
              preset.range[0] === low && preset.range[1] === high;
            return (
              <button
                key={preset.label}
                type="button"
                disabled={disabled}
                aria-pressed={active}
                onClick={() => onChange(preset.range)}
                className={`forma-action cursor-pointer rounded-full px-3 py-1 text-[11px] font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-45 ${
                  active
                    ? "bg-accent text-accent-fg"
                    : "bg-surface-2 text-ink-2 hover:bg-surface-3 hover:text-ink"
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
