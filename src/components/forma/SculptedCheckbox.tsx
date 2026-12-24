import { useEffect, useId, useRef, useState } from "react";

export interface SculptedCheckboxProps {
  checked?: boolean;
  defaultChecked?: boolean;
  indeterminate?: boolean;
  onChange?: (next: boolean) => void;
  label?: string;
  description?: string;
  ariaLabel?: string;
  disabled?: boolean;
  className?: string;
}

export function SculptedCheckbox({
  checked: controlledChecked,
  defaultChecked = false,
  indeterminate = false,
  onChange,
  label,
  description,
  ariaLabel,
  disabled = false,
  className = "",
}: SculptedCheckboxProps) {
  const [internalChecked, setInternalChecked] = useState(defaultChecked);
  const isControlled = controlledChecked !== undefined;
  const isChecked = isControlled ? controlledChecked : internalChecked;

  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();
  const descId = useId();

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.indeterminate = indeterminate;
    }
  }, [indeterminate]);

  const handleToggle = (next: boolean) => {
    if (disabled) return;
    if (!isControlled) setInternalChecked(next);
    onChange?.(next);
  };

  const filled = isChecked || indeterminate;

  return (
    <label
      htmlFor={inputId}
      className={[
        "group flex items-start gap-3 select-none",
        disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer",
        className,
      ].join(" ")}
    >
      <input
        ref={inputRef}
        id={inputId}
        type="checkbox"
        checked={isChecked}
        disabled={disabled}
        aria-label={ariaLabel}
        aria-describedby={description ? descId : undefined}
        onChange={(e) => handleToggle(e.target.checked)}
        className="peer sr-only"
      />

      <span
        aria-hidden="true"
        className={[
          "mt-0.5 grid h-[22px] w-[22px] shrink-0 place-items-center rounded-[9px]",
          "motion-safe:transition-[transform,translate,scale,rotate,background-color] motion-safe:duration-250 motion-safe:ease-spring motion-safe:group-active:scale-85",
          "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent",
          filled
            ? "forma-spring-pop bg-accent text-accent-fg"
            : "bg-surface-2 text-transparent group-hover:bg-surface-3",
        ].join(" ")}
      >
        {indeterminate ? (
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="3.2"
            strokeLinecap="round"
          >
            <path d="M6 12h12" />
          </svg>
        ) : isChecked ? (
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path className="forma-check-draw" d="M20 6L9 17l-5-5" />
          </svg>
        ) : null}
      </span>

      {(label || description) && (
        <span className="min-w-0 flex-1">
          {label && (
            <span
              className={[
                "block text-[13px] font-semibold tracking-tight motion-safe:transition-colors motion-safe:duration-200",
                isChecked ? "text-ink" : "text-ink-2 group-hover:text-ink",
              ].join(" ")}
            >
              {label}
            </span>
          )}
          {description && (
            <span id={descId} className="mt-0.5 block text-xs text-ink-3">
              {description}
            </span>
          )}
        </span>
      )}
    </label>
  );
}
