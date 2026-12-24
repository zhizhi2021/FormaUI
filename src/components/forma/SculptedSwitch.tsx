import { useId, useState } from "react";

export interface SculptedSwitchProps {
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (next: boolean) => void;
  label?: string;
  description?: string;
  disabled?: boolean;
  className?: string;
}

export function SculptedSwitch({
  checked: controlledChecked,
  defaultChecked = false,
  onChange,
  label,
  description,
  disabled = false,
  className = "",
}: SculptedSwitchProps) {
  const [internalChecked, setInternalChecked] = useState(defaultChecked);
  const isControlled = controlledChecked !== undefined;
  const isChecked = isControlled ? controlledChecked : internalChecked;

  const labelId = useId();
  const descId = useId();

  const toggle = () => {
    if (disabled) return;
    const next = !isChecked;
    if (!isControlled) setInternalChecked(next);
    onChange?.(next);
  };

  return (
    <div
      className={`flex items-center justify-between gap-4 ${disabled ? "opacity-50" : ""} ${className}`}
    >
      {(label || description) && (
        <div
          onClick={toggle}
          className={`min-w-0 flex-1 ${disabled ? "cursor-not-allowed" : "cursor-pointer"}`}
        >
          {label && (
            <div
              id={labelId}
              className="text-[13px] font-semibold tracking-tight text-ink"
            >
              {label}
            </div>
          )}
          {description && (
            <div id={descId} className="mt-0.5 text-xs text-ink-2">
              {description}
            </div>
          )}
        </div>
      )}

      <button
        type="button"
        role="switch"
        aria-checked={isChecked}
        aria-labelledby={label ? labelId : undefined}
        aria-describedby={description ? descId : undefined}
        disabled={disabled}
        onClick={toggle}
        className={[
          "group relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full p-1 motion-safe:transition-colors motion-safe:duration-250 motion-safe:ease-atelier",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
          "disabled:cursor-not-allowed",
          isChecked ? "bg-accent" : "bg-surface-3",
        ].join(" ")}
      >
        <span
          aria-hidden="true"
          className={[
            "block h-5 w-5 rounded-full motion-safe:transition-[transform,translate,scale,rotate,background-color] motion-safe:duration-350 motion-safe:ease-spring",
            isChecked
              ? "origin-right motion-reduce:ml-5 motion-safe:translate-x-5 bg-accent-fg motion-safe:group-active:scale-x-125 motion-safe:group-disabled:scale-x-100"
              : "origin-left motion-safe:translate-x-0 bg-surface motion-safe:group-active:scale-x-125 motion-safe:group-disabled:scale-x-100",
          ].join(" ")}
        />
      </button>
    </div>
  );
}
