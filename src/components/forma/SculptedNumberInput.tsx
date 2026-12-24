import { useEffect, useId, useState, type KeyboardEvent } from "react";

export interface SculptedNumberInputProps {
  label?: string;
  hint?: string;
  value: number;
  onChange: (next: number) => void;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  disabled?: boolean;
  className?: string;
}

function getStepPrecision(step: number) {
  const s = String(step);
  const dot = s.indexOf(".");
  return dot === -1 ? 0 : s.length - dot - 1;
}

function roundToPrecision(n: number, precision: number) {
  if (precision === 0) return Math.round(n);
  const factor = 10 ** precision;
  return Math.round(n * factor) / factor;
}

export function SculptedNumberInput({
  label,
  hint,
  value,
  onChange,
  min,
  max,
  step = 1,
  unit,
  disabled = false,
  className = "",
}: SculptedNumberInputProps) {
  const id = useId();
  const precision = getStepPrecision(step);
  const [focused, setFocused] = useState(false);
  const [draft, setDraft] = useState(String(value));

  useEffect(() => {
    if (!focused) {
      setDraft(String(value));
    }
  }, [value, focused]);

  const clamp = (n: number) => {
    let next = roundToPrecision(n, precision);
    if (min !== undefined) next = Math.max(min, next);
    if (max !== undefined) next = Math.min(max, next);
    return next;
  };

  const commit = (raw: string) => {
    const parsed = Number(raw.trim());
    if (raw.trim() === "" || Number.isNaN(parsed)) {
      setDraft(String(value));
      return;
    }
    const next = clamp(parsed);
    setDraft(String(next));
    if (next !== value) onChange(next);
  };

  const nudge = (delta: number) => {
    if (disabled) return;
    const next = clamp(value + delta);
    setDraft(String(next));
    if (next !== value) onChange(next);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    const mult = e.shiftKey ? 10 : 1;
    if (e.key === "ArrowUp") {
      e.preventDefault();
      nudge(step * mult);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      nudge(-step * mult);
    } else if (e.key === "Enter") {
      commit(draft);
    }
  };

  const atMin = min !== undefined && value <= min;
  const atMax = max !== undefined && value >= max;

  return (
    <div className={`space-y-2 ${className}`}>
      {label && (
        <label
          htmlFor={id}
          className="block text-xs font-semibold tracking-tight text-ink"
        >
          {label}
        </label>
      )}

      <div
        className={`forma-field flex h-12 items-center gap-2 rounded-full bg-surface-2 p-1.5 focus-within:outline-2 focus-within:outline-accent ${
          disabled ? "opacity-50" : ""
        }`}
      >
        <button
          type="button"
          aria-label={label ? `减少${label}` : "减少数值"}
          disabled={disabled || atMin}
          onClick={() => nudge(-step)}
          className="grid h-9 w-9 shrink-0 forma-action cursor-pointer place-items-center rounded-full bg-surface text-ink hover:bg-surface-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-40"
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M5 12h14" />
          </svg>
        </button>

        <div className="flex min-w-0 flex-1 items-baseline justify-center gap-1">
          <input
            id={id}
            type="text"
            inputMode="decimal"
            disabled={disabled}
            value={draft}
            aria-valuemin={min}
            aria-valuemax={max}
            aria-valuenow={value}
            onFocus={() => setFocused(true)}
            onBlur={() => {
              setFocused(false);
              commit(draft);
            }}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={handleKeyDown}
            className="w-full min-w-0 bg-transparent text-center text-sm font-semibold text-ink tabular-nums outline-none"
          />
          {unit && (
            <span className="shrink-0 font-mono text-[11px] font-medium text-ink-3">
              {unit}
            </span>
          )}
        </div>

        <button
          type="button"
          aria-label={label ? `增加${label}` : "增加数值"}
          disabled={disabled || atMax}
          onClick={() => nudge(step)}
          className="grid h-9 w-9 shrink-0 forma-action cursor-pointer place-items-center rounded-full bg-surface text-ink hover:bg-surface-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-40"
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M12 5v14M5 12h14" />
          </svg>
        </button>
      </div>

      {hint && <p className="text-[11px] text-ink-3">{hint}</p>}
    </div>
  );
}
