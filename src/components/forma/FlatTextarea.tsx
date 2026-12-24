import { useEffect, useId, useRef, type TextareaHTMLAttributes } from "react";

export interface FlatTextareaProps
  extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "onChange"> {
  label?: string;
  hint?: string;
  error?: string;
  value: string;
  onChange: (value: string) => void;
  autoResize?: boolean;
  showCount?: boolean;
  className?: string;
}

export function FlatTextarea({
  label,
  hint,
  error,
  value,
  onChange,
  autoResize = true,
  showCount = true,
  maxLength,
  rows = 3,
  disabled = false,
  className = "",
  ...rest
}: FlatTextareaProps) {
  const id = useId();
  const ref = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (!autoResize || !ref.current) return;
    ref.current.style.height = "auto";
    ref.current.style.height = `${Math.max(88, ref.current.scrollHeight)}px`;
  }, [value, autoResize]);

  return (
    <div className={`space-y-1.5 ${className}`}>
      {(label || (showCount && maxLength)) && (
        <div className="flex items-center justify-between gap-2">
          {label && (
            <label
              htmlFor={id}
              className="text-xs font-semibold tracking-tight text-ink"
            >
              {label}
            </label>
          )}
          {showCount && maxLength && (
            <span className="font-mono text-[11px] text-ink-3 tabular-nums">
              {value.length}/{maxLength}
            </span>
          )}
        </div>
      )}

      <textarea
        ref={ref}
        id={id}
        rows={rows}
        maxLength={maxLength}
        disabled={disabled}
        value={value}
        aria-invalid={Boolean(error)}
        onChange={(e) => onChange(e.target.value)}
        className={[
          "forma-field block w-full resize-none rounded-[20px] bg-surface-2 px-4 py-3 text-sm leading-relaxed text-ink placeholder:text-ink-3 focus:bg-bg focus:outline-2",
          error
            ? "outline-2 outline-danger focus:outline-danger"
            : "focus:outline-accent",
          disabled ? "cursor-not-allowed opacity-50" : "",
        ].join(" ")}
        {...rest}
      />

      {error ? (
        <p className="text-[11px] font-medium text-danger">{error}</p>
      ) : (
        hint && <p className="text-[11px] text-ink-3">{hint}</p>
      )}
    </div>
  );
}
