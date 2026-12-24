import { useId, useState } from "react";

export interface RadioOption<T extends string> {
  value: T;
  label: string;
  description?: string;
  badge?: string;
  disabled?: boolean;
}

export interface SculptedRadioGroupProps<T extends string> {
  options: RadioOption<T>[];
  value?: T;
  defaultValue?: T;
  onChange?: (value: T) => void;
  label?: string;
  variant?: "card" | "pill";
  name?: string;
  className?: string;
}

export function SculptedRadioGroup<T extends string>({
  options,
  value: controlledValue,
  defaultValue,
  onChange,
  label,
  variant = "card",
  name: providedName,
  className = "",
}: SculptedRadioGroupProps<T>) {
  const [internalValue, setInternalValue] = useState<T>(
    defaultValue ?? options[0]?.value
  );
  const autoName = useId();
  const groupName = providedName ?? autoName;

  const isControlled = controlledValue !== undefined;
  const activeValue = isControlled ? controlledValue : internalValue;

  const handleSelect = (next: T) => {
    if (!isControlled) setInternalValue(next);
    onChange?.(next);
  };

  if (variant === "pill") {
    return (
      <fieldset className={`space-y-2 ${className}`}>
        {label && (
          <legend className="text-xs font-medium text-ink-2">{label}</legend>
        )}
        <div className="flex flex-wrap gap-2">
          {options.map((opt) => {
            const checked = opt.value === activeValue;
            return (
              <label
                key={opt.value}
                className={[
                  "inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold",
                  "motion-safe:transition-[color,background-color,transform,translate,scale,rotate] motion-safe:duration-250 motion-safe:ease-spring motion-safe:active:scale-[0.95]",
                  "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent",
                  opt.disabled ? "cursor-not-allowed opacity-45" : "",
                  checked
                    ? "bg-accent text-accent-fg"
                    : "bg-bg text-ink-2 hover:bg-surface-2 hover:text-ink",
                ].join(" ")}
              >
                <input
                  type="radio"
                  name={groupName}
                  value={opt.value}
                  checked={checked}
                  disabled={opt.disabled}
                  onChange={() => handleSelect(opt.value)}
                  className="sr-only"
                />
                <span>{opt.label}</span>
              </label>
            );
          })}
        </div>
      </fieldset>
    );
  }

  return (
    <fieldset className={`space-y-2 ${className}`}>
      {label && (
        <legend className="mb-2 text-xs font-medium text-ink-2">{label}</legend>
      )}
      <div className="space-y-2.5">
        {options.map((opt) => {
          const checked = opt.value === activeValue;
          return (
            <label
              key={opt.value}
              className={[
                "group flex cursor-pointer items-center justify-between gap-3 rounded-2xl px-4 py-3",
                "motion-safe:transition-[color,background-color,transform,translate,scale,rotate] motion-safe:duration-250 motion-safe:ease-spring motion-safe:active:scale-[0.985]",
                "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent",
                opt.disabled ? "cursor-not-allowed opacity-45" : "",
                checked
                  ? "bg-surface-2 outline-2 outline-offset-[-2px] outline-accent"
                  : "bg-bg hover:bg-surface-2/80",
              ].join(" ")}
            >
              <input
                type="radio"
                name={groupName}
                value={opt.value}
                checked={checked}
                disabled={opt.disabled}
                onChange={() => handleSelect(opt.value)}
                className="sr-only"
              />

              <span className="flex min-w-0 items-center gap-3">
                <span
                  aria-hidden="true"
                  className={[
                    "grid h-5 w-5 shrink-0 place-items-center rounded-full motion-safe:transition-colors motion-safe:duration-200",
                    checked ? "forma-spring-pop bg-accent" : "bg-surface-3",
                  ].join(" ")}
                >
                  {checked && (
                    <span className="forma-radio-dot h-2 w-2 rounded-full bg-accent-fg" />
                  )}
                </span>

                <span className="min-w-0">
                  <span className="block truncate text-[13px] font-semibold text-ink">
                    {opt.label}
                  </span>
                  {opt.description && (
                    <span className="mt-0.5 block truncate text-xs text-ink-2">
                      {opt.description}
                    </span>
                  )}
                </span>
              </span>

              {opt.badge && (
                <span
                  className={`shrink-0 rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold ${
                    checked
                      ? "bg-surface text-ink"
                      : "bg-surface-2 text-ink-3"
                  }`}
                >
                  {opt.badge}
                </span>
              )}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
