import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";

export interface FlatSelectOption<T extends string> {
  value: T;
  label: string;
  description?: string;
  badge?: string;
  disabled?: boolean;
}

export interface FlatSelectProps<T extends string> {
  options: FlatSelectOption<T>[];
  value?: T;
  defaultValue?: T;
  onChange?: (value: T) => void;
  label?: string;
  placeholder?: string;
  surface?: "bg" | "surface";
  disabled?: boolean;
  className?: string;
}

export function FlatSelect<T extends string>({
  options,
  value: controlledValue,
  defaultValue,
  onChange,
  label,
  placeholder = "请选择",
  surface = "bg",
  disabled = false,
  className = "",
}: FlatSelectProps<T>) {
  const [internalValue, setInternalValue] = useState<T | undefined>(
    defaultValue ?? options[0]?.value
  );
  const [open, setOpen] = useState(false);
  const [highlightIdx, setHighlightIdx] = useState(0);

  const isControlled = controlledValue !== undefined;
  const currentValue = isControlled ? controlledValue : internalValue;
  const selectedOpt = options.find((opt) => opt.value === currentValue);

  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const labelId = useId();
  const listboxId = useId();

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  const enabledIndices = options
    .map((o, i) => (o.disabled ? -1 : i))
    .filter((i) => i >= 0);

  const openMenu = () => {
    if (disabled || enabledIndices.length === 0) return;
    const currentIdx = options.findIndex((o) => o.value === currentValue);
    setHighlightIdx(currentIdx >= 0 ? currentIdx : enabledIndices[0]);
    setOpen(true);
  };

  const commit = (idx: number) => {
    const opt = options[idx];
    if (!opt || opt.disabled) return;
    if (!isControlled) setInternalValue(opt.value);
    onChange?.(opt.value);
    setOpen(false);
    triggerRef.current?.focus();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;

    if (!open) {
      if (
        e.key === "ArrowDown" ||
        e.key === "ArrowUp" ||
        e.key === "Enter" ||
        e.key === " "
      ) {
        e.preventDefault();
        openMenu();
      }
      return;
    }

    const pos = enabledIndices.indexOf(highlightIdx);
    if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlightIdx(enabledIndices[(pos + 1) % enabledIndices.length]);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightIdx(
        enabledIndices[
          (pos - 1 + enabledIndices.length) % enabledIndices.length
        ]
      );
    } else if (e.key === "Home") {
      e.preventDefault();
      setHighlightIdx(enabledIndices[0]);
    } else if (e.key === "End") {
      e.preventDefault();
      setHighlightIdx(enabledIndices[enabledIndices.length - 1]);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      commit(highlightIdx);
    }
  };

  return (
    <div ref={containerRef} className={`relative space-y-1.5 ${className}`}>
      {label && (
        <span id={labelId} className="block text-xs font-medium text-ink-2">
          {label}
        </span>
      )}

      <button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        role="combobox"
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-controls={listboxId}
        aria-labelledby={label ? labelId : undefined}
        onClick={() => (open ? setOpen(false) : openMenu())}
        onKeyDown={handleKeyDown}
        className={[
          "flex h-11 w-full cursor-pointer items-center justify-between gap-3 rounded-2xl px-4 text-left text-sm motion-safe:transition-colors motion-safe:duration-250 motion-safe:ease-atelier",
          "focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-accent",
          "disabled:cursor-not-allowed disabled:opacity-50",
          surface === "surface" ? "bg-surface" : "bg-bg",
          open ? "outline-2 outline-offset-0 outline-accent" : "",
        ].join(" ")}
      >
        <span className="flex min-w-0 items-center gap-2">
          <span
            className={`truncate font-medium ${selectedOpt ? "text-ink" : "text-ink-3"}`}
          >
            {selectedOpt ? selectedOpt.label : placeholder}
          </span>
          {selectedOpt?.badge && (
            <span className="shrink-0 rounded-full bg-surface-2 px-2 py-0.5 font-mono text-[10px] font-semibold text-ink-2">
              {selectedOpt.badge}
            </span>
          )}
        </span>

        <svg
          width="15"
          height="15"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={[
            "shrink-0 text-ink-3 motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-spring",
            open ? "motion-safe:rotate-180 text-ink" : "",
          ].join(" ")}
        >
          <path className={open ? "motion-reduce:hidden" : undefined} d="M6 9l6 6 6-6" />
          {open && <path className="motion-safe:hidden" d="M6 15l6-6 6 6" />}
        </svg>
      </button>

      {open && (
        <ul
          id={listboxId}
          role="listbox"
          aria-labelledby={label ? labelId : undefined}
          className="forma-pop-in absolute top-full right-0 left-0 z-40 mt-2 origin-top space-y-1 rounded-[24px] bg-surface p-1.5 outline-2 outline-surface-2"
        >
          {options.map((opt, idx) => {
            const isSelected = opt.value === currentValue;
            const isHighlighted = idx === highlightIdx;
            return (
              <li
                key={opt.value}
                role="option"
                aria-selected={isSelected}
                aria-disabled={opt.disabled || undefined}
                onMouseEnter={() => {
                  if (!opt.disabled) setHighlightIdx(idx);
                }}
                onClick={() => commit(idx)}
                className={[
                  "flex cursor-pointer items-center justify-between gap-3 rounded-[18px] px-3.5 py-2.5 motion-safe:transition-colors motion-safe:duration-150",
                  opt.disabled ? "cursor-not-allowed opacity-40" : "",
                  isHighlighted && !opt.disabled
                    ? "bg-surface-2"
                    : isSelected
                      ? "bg-bg"
                      : "",
                ].join(" ")}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="truncate text-[13px] font-semibold text-ink">
                      {opt.label}
                    </span>
                    {opt.badge && (
                      <span className="shrink-0 rounded-full bg-surface-3 px-2 py-0.5 font-mono text-[10px] font-semibold text-ink">
                        {opt.badge}
                      </span>
                    )}
                  </div>
                  {opt.description && (
                    <div className="mt-0.5 truncate text-xs text-ink-2">
                      {opt.description}
                    </div>
                  )}
                </div>

                {isSelected && (
                  <span
                    aria-hidden="true"
                    className="forma-spring-pop grid h-5 w-5 shrink-0 place-items-center rounded-full bg-accent text-accent-fg"
                  >
                    <svg
                      width="11"
                      height="11"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path className="forma-check-draw" d="M20 6L9 17l-5-5" />
                    </svg>
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
