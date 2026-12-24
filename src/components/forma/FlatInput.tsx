import { useId, type InputHTMLAttributes, type ReactNode } from "react";

export interface FlatInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "size"> {
  label?: string;
  hint?: string;
  error?: string;
  shape?: "rounded" | "pill";
  surface?: "bg" | "surface";
  leadingIcon?: ReactNode;
  trailing?: ReactNode;
  clearable?: boolean;
  onClear?: () => void;
}

export function FlatInput({
  label,
  hint,
  error,
  shape = "rounded",
  surface = "bg",
  leadingIcon,
  trailing,
  clearable = false,
  onClear,
  id: providedId,
  value,
  disabled,
  className = "",
  ...rest
}: FlatInputProps) {
  const autoId = useId();
  const inputId = providedId ?? autoId;
  const descId = useId();

  const hasValue =
    value !== undefined && value !== null && String(value).length > 0;
  const showClear = clearable && hasValue && !disabled;
  const message = error || hint;

  return (
    <div className="block space-y-1.5">
      {label && (
        <label
          htmlFor={inputId}
          className="block text-xs font-medium text-ink-2"
        >
          {label}
        </label>
      )}

      <div
        className={[
          "forma-field flex h-11 items-center gap-2.5 px-4",
          shape === "pill" ? "rounded-full" : "rounded-2xl",
          surface === "surface" ? "bg-surface" : "bg-bg",
          error
            ? "outline-2 outline-offset-0 outline-danger"
            : "focus-within:outline-2 focus-within:outline-offset-0 focus-within:outline-accent",
          disabled ? "cursor-not-allowed opacity-50" : "",
          className,
        ].join(" ")}
      >
        {leadingIcon && (
          <span className="shrink-0 text-ink-3" aria-hidden="true">
            {leadingIcon}
          </span>
        )}

        <input
          id={inputId}
          value={value}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={message ? descId : undefined}
          className="h-full min-w-0 flex-1 bg-transparent text-sm text-ink placeholder:text-ink-3 focus:outline-none disabled:cursor-not-allowed"
          {...rest}
        />

        {showClear && (
          <button
            type="button"
            aria-label="清空输入"
            onClick={onClear}
            className="grid h-6 w-6 shrink-0 forma-action cursor-pointer place-items-center rounded-full bg-surface-2 text-ink-2 hover:bg-surface-3 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent"
          >
            <svg
              width="11"
              height="11"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.6"
              strokeLinecap="round"
            >
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        )}

        {trailing && <span className="shrink-0">{trailing}</span>}
      </div>

      {message && (
        <p
          id={descId}
          role={error ? "alert" : undefined}
          className={`px-1 text-xs ${error ? "font-medium text-danger" : "text-ink-3"}`}
        >
          {message}
        </p>
      )}
    </div>
  );
}
