import { useId, useRef, useState } from "react";

export interface FlatOtpInputProps {
  length?: number;
  value?: string;
  defaultValue?: string;
  onChange?: (code: string) => void;
  onComplete?: (code: string) => void;
  label?: string;
  hint?: string;
  error?: string;
  disabled?: boolean;
  className?: string;
}

export function FlatOtpInput({
  length = 6,
  value: controlledValue,
  defaultValue = "",
  onChange,
  onComplete,
  label = "一次性验证码",
  hint,
  error,
  disabled = false,
  className = "",
}: FlatOtpInputProps) {
  const [internalValue, setInternalValue] = useState(
    defaultValue.replace(/\D/g, "").slice(0, length)
  );
  const [focused, setFocused] = useState(false);

  const isControlled = controlledValue !== undefined;
  const code = (isControlled ? controlledValue : internalValue)
    .replace(/\D/g, "")
    .slice(0, length);

  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();
  const hintId = useId();
  const errorId = useId();

  const updateCode = (raw: string) => {
    const clean = raw.replace(/\D/g, "").slice(0, length);
    if (!isControlled) setInternalValue(clean);
    onChange?.(clean);
    if (clean.length === length && clean !== code) {
      onComplete?.(clean);
    }
  };

  const activeSlot = Math.min(code.length, length - 1);
  const isComplete = code.length === length && !error;

  const describedBy = [hint ? hintId : null, error ? errorId : null]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={`space-y-2 ${disabled ? "opacity-50" : ""} ${className}`}>
      {label && (
        <label
          htmlFor={inputId}
          className="block text-xs font-medium text-ink-2"
        >
          {label}
        </label>
      )}

      {/* Hint placed visually above the input so autofill/mobile keyboards never obscure it */}
      {hint && (
        <p id={hintId} className="text-xs text-ink-3">
          {hint}
        </p>
      )}

      <div
        className="relative"
        onClick={() => inputRef.current?.focus()}
      >
        <input
          ref={inputRef}
          id={inputId}
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern={`\\d{${length}}`}
          maxLength={length}
          value={code}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy || undefined}
          onChange={(e) => updateCode(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          className="absolute inset-0 z-10 h-full w-full cursor-text bg-transparent text-base opacity-0 disabled:cursor-not-allowed"
        />

        <div
          aria-hidden="true"
          className="grid gap-2"
          style={{
            gridTemplateColumns: `repeat(${length}, minmax(0, 1fr))`,
          }}
        >
          {Array.from({ length }, (_, idx) => {
            const char = code[idx] ?? "";
            const isCaret = focused && idx === activeSlot && !disabled;
            return (
              <div
                key={idx}
                className={[
                  "grid h-13 place-items-center rounded-2xl font-mono text-xl font-semibold tabular-nums motion-safe:transition-colors motion-safe:duration-200 motion-safe:ease-atelier",
                  isCaret ? "forma-spring-pop" : "",
                  error
                    ? "bg-danger-soft text-danger outline-2 outline-offset-[-2px] outline-danger"
                    : isComplete
                      ? "bg-ok-soft text-ok"
                      : isCaret
                        ? "bg-surface-2 text-ink outline-2 outline-offset-[-2px] outline-accent"
                        : char
                          ? "bg-surface-2 text-ink"
                          : "bg-bg text-ink-3",
                ].join(" ")}
              >
                {char || (isCaret ? <span className="h-5 w-0.5 rounded-full bg-accent" /> : "·")}
              </div>
            );
          })}
        </div>
      </div>

      {error && (
        <p id={errorId} role="alert" className="text-xs font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
