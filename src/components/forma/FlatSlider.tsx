import { useId, useState } from "react";

export interface FlatSliderProps {
  label?: string;
  value?: number;
  defaultValue?: number;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  onChange?: (next: number) => void;
  disabled?: boolean;
  showBounds?: boolean;
  className?: string;
}

export function FlatSlider({
  label,
  value: controlledValue,
  defaultValue = 50,
  min = 0,
  max = 100,
  step = 1,
  unit = "",
  onChange,
  disabled = false,
  showBounds = true,
  className = "",
}: FlatSliderProps) {
  const [internalValue, setInternalValue] = useState(defaultValue);
  const [engaging, setEngaging] = useState(false);

  const isControlled = controlledValue !== undefined;
  const currentValue = isControlled ? controlledValue : internalValue;
  const sliderId = useId();

  const span = Math.max(max - min, 1);
  const pct = Math.max(0, Math.min(100, ((currentValue - min) / span) * 100));

  const handleChange = (next: number) => {
    if (!isControlled) setInternalValue(next);
    onChange?.(next);
  };

  return (
    <div className={`space-y-2 ${disabled ? "opacity-50" : ""} ${className}`}>
      <div className="flex items-center justify-between gap-3">
        {label ? (
          <label
            htmlFor={sliderId}
            className="text-xs font-medium text-ink-2"
          >
            {label}
          </label>
        ) : (
          <span />
        )}

        <span
          className={[
            "rounded-full px-2.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums motion-safe:transition-colors motion-safe:duration-200 motion-safe:ease-atelier",
            engaging
              ? "forma-spring-pop bg-accent text-accent-fg"
              : "bg-surface-2 text-ink",
          ].join(" ")}
        >
          {currentValue}
          {unit}
        </span>
      </div>

      <div className="relative flex h-8 items-center">
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute h-3 w-full overflow-hidden rounded-full bg-surface-2 ${disabled ? "opacity-45" : ""}`}
        >
          <div className="h-full rounded-full bg-accent" style={{ width: `${pct}%` }} />
        </div>
        <input
          id={sliderId}
          type="range"
          min={min}
          max={max}
          step={step}
          value={currentValue}
          disabled={disabled}
          aria-valuetext={`${currentValue}${unit}`}
          onChange={(e) => handleChange(Number(e.target.value))}
          onPointerDown={() => setEngaging(true)}
          onPointerUp={() => setEngaging(false)}
          onPointerCancel={() => setEngaging(false)}
          onFocus={() => setEngaging(true)}
          onBlur={() => setEngaging(false)}
          className="forma-slider relative block w-full"
        />
      </div>

      {showBounds && (
        <div className="flex items-center justify-between px-0.5 font-mono text-[10px] text-ink-3 tabular-nums">
          <span>
            {min}
            {unit}
          </span>
          <span>
            {max}
            {unit}
          </span>
        </div>
      )}
    </div>
  );
}
