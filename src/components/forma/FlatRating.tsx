import { useId, useState } from "react";

export interface FlatRatingProps {
  value?: number;
  defaultValue?: number;
  max?: number;
  allowHalf?: boolean;
  onChange?: (next: number) => void;
  label?: string;
  labels?: string[];
  disabled?: boolean;
  className?: string;
}

const STAR_PATH =
  "M12 2.75l2.82 5.72 6.31.92-4.57 4.45 1.08 6.29L12 17.16l-5.64 2.97 1.08-6.29L2.87 9.39l6.31-.92L12 2.75z";

const DEFAULT_LABELS = ["未评分", "较差", "一般", "良好", "不错", "极佳"];

export function FlatRating({
  value: controlledValue,
  defaultValue = 4.5,
  max = 5,
  allowHalf = true,
  onChange,
  label = "体验评分",
  labels = DEFAULT_LABELS,
  disabled = false,
  className = "",
}: FlatRatingProps) {
  const [internalValue, setInternalValue] = useState(defaultValue);
  const [previewValue, setPreviewValue] = useState<number | null>(null);

  const isControlled = controlledValue !== undefined;
  const currentValue = isControlled ? controlledValue : internalValue;
  const shownValue = previewValue ?? currentValue;
  const step = allowHalf ? 0.5 : 1;

  const inputId = useId();
  const clipBaseId = useId();

  const updateValue = (next: number) => {
    const clamped = Math.max(0, Math.min(max, next));
    if (!isControlled) setInternalValue(clamped);
    onChange?.(clamped);
  };

  const labelText =
    labels[Math.min(labels.length - 1, Math.round(shownValue))] ?? "";

  return (
    <div className={`space-y-2 ${disabled ? "opacity-50" : ""} ${className}`}>
      <div className="flex items-center justify-between gap-2">
        {label ? (
          <label htmlFor={inputId} className="text-xs font-medium text-ink-2">
            {label}
          </label>
        ) : (
          <span />
        )}

        <output
          htmlFor={inputId}
          aria-hidden="true"
          className="rounded-full bg-surface-2 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-ink tabular-nums"
        >
          {shownValue.toFixed(allowHalf ? 1 : 0)} / {max}
          {labelText ? ` · ${labelText}` : ""}
        </output>
      </div>

      <div
        className="relative inline-flex items-center"
        onPointerLeave={() => setPreviewValue(null)}
        onPointerMove={(e) => {
          if (disabled || e.pointerType === "touch") return;
          const rect = e.currentTarget.getBoundingClientRect();
          const ratio = Math.max(
            0,
            Math.min(1, (e.clientX - rect.left) / Math.max(rect.width, 1))
          );
          const raw = ratio * max;
          const snapped = Math.round(raw / step) * step;
          setPreviewValue(Math.max(step, Math.min(max, snapped)));
        }}
      >
        <input
          id={inputId}
          type="range"
          min={0}
          max={max}
          step={step}
          value={currentValue}
          disabled={disabled}
          aria-valuetext={`${currentValue} / ${max} 星`}
          onChange={(e) => updateValue(Number(e.target.value))}
          onBlur={() => setPreviewValue(null)}
          className="peer absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
        />

        <div
          aria-hidden="true"
          className="inline-flex items-center gap-1.5 rounded-full bg-bg px-3 py-2 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent"
        >
          {Array.from({ length: max }, (_, idx) => {
            const fillRatio = Math.max(0, Math.min(1, shownValue - idx));
            const clipId = `${clipBaseId}-star-${idx}`;
            return (
              <svg
                key={idx}
                width="24"
                height="24"
                viewBox="0 0 24 24"
                className={`shrink-0 motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-spring ${
                  previewValue !== null && Math.ceil(shownValue) === idx + 1
                    ? "motion-safe:scale-110"
                    : ""
                }`}
              >
                <defs>
                  <clipPath id={clipId}>
                    <rect x="0" y="0" width={fillRatio * 24} height="24" />
                  </clipPath>
                </defs>
                <path
                  d={STAR_PATH}
                  className="fill-surface-3 motion-safe:transition-colors motion-safe:duration-200"
                />
                {fillRatio > 0 && (
                  <path
                    d={STAR_PATH}
                    clipPath={`url(#${clipId})`}
                    className="forma-spring-pop origin-center fill-accent motion-safe:transition-colors motion-safe:duration-200"
                  />
                )}
              </svg>
            );
          })}
        </div>
      </div>
    </div>
  );
}
