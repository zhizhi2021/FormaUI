import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
  disabled?: boolean;
}

export interface SegmentedControlProps<T extends string> {
  options: SegmentedOption<T>[];
  value?: T;
  defaultValue?: T;
  onChange?: (value: T) => void;
  size?: "sm" | "md";
  ariaLabel: string;
  className?: string;
}

export function SegmentedControl<T extends string>({
  options,
  value: controlledValue,
  defaultValue,
  onChange,
  size = "sm",
  ariaLabel,
  className = "",
}: SegmentedControlProps<T>) {
  const [internalValue, setInternalValue] = useState<T>(
    defaultValue ?? options[0]?.value
  );
  const isControlled = controlledValue !== undefined;
  const activeValue = isControlled ? controlledValue : internalValue;

  const trackRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [thumb, setThumb] = useState<{ left: number; width: number } | null>(
    null
  );
  const [measured, setMeasured] = useState(false);

  const activeIndex = Math.max(
    options.findIndex((o) => o.value === activeValue),
    0
  );

  const updateThumb = useCallback(() => {
    const activeEl = itemRefs.current[activeIndex];
    const trackEl = trackRef.current;
    if (!activeEl || !trackEl) return;
    setThumb({
      left: activeEl.offsetLeft,
      width: activeEl.offsetWidth,
    });
    setMeasured(true);
  }, [activeIndex]);

  useLayoutEffect(() => {
    updateThumb();
  }, [updateThumb, options]);

  useEffect(() => {
    const trackEl = trackRef.current;
    if (!trackEl || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => updateThumb());
    observer.observe(trackEl);
    return () => observer.disconnect();
  }, [updateThumb]);

  const select = (next: T) => {
    if (!isControlled) setInternalValue(next);
    onChange?.(next);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    const enabledIndices = options
      .map((opt, i) => (opt.disabled ? -1 : i))
      .filter((i) => i >= 0);
    if (enabledIndices.length === 0) return;

    const currentPos = enabledIndices.indexOf(idx);
    let nextIdx: number | null = null;

    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      nextIdx = enabledIndices[(currentPos + 1) % enabledIndices.length];
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      nextIdx =
        enabledIndices[
          (currentPos - 1 + enabledIndices.length) % enabledIndices.length
        ];
    } else if (e.key === "Home") {
      nextIdx = enabledIndices[0];
    } else if (e.key === "End") {
      nextIdx = enabledIndices[enabledIndices.length - 1];
    }

    if (nextIdx === null) return;
    e.preventDefault();
    const targetOpt = options[nextIdx];
    select(targetOpt.value);
    itemRefs.current[nextIdx]?.focus();
  };

  const itemSizeClass =
    size === "md" ? "px-4 py-1.5 text-[13px]" : "px-3 py-1 text-xs";

  return (
    <div
      ref={trackRef}
      role="radiogroup"
      aria-label={ariaLabel}
      className={`relative inline-flex items-center rounded-full bg-surface-2 p-1 motion-safe:transition-colors motion-safe:duration-300 motion-safe:ease-atelier ${className}`}
    >
      {thumb && (
        <span
          aria-hidden="true"
          style={{
            width: thumb.width,
            left: thumb.left,
          }}
          className={[
            "pointer-events-none absolute top-1 bottom-1 rounded-full bg-surface",
            measured
              ? "motion-safe:transition-[left,width] motion-safe:duration-350 motion-safe:ease-spring"
              : "",
          ].join(" ")}
        />
      )}

      {options.map((opt, idx) => {
        const isActive = opt.value === activeValue;
        return (
          <button
            key={opt.value}
            ref={(el) => {
              itemRefs.current[idx] = el;
            }}
            type="button"
            role="radio"
            aria-checked={isActive}
            disabled={opt.disabled}
            tabIndex={isActive ? 0 : -1}
            onClick={() => select(opt.value)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            className={[
              "relative z-10 cursor-pointer rounded-full font-semibold whitespace-nowrap",
              "motion-safe:transition-[color,transform,translate,scale,rotate] motion-safe:duration-200 motion-safe:ease-spring motion-safe:active:scale-[0.95]",
              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
              "disabled:cursor-not-allowed disabled:opacity-40",
              itemSizeClass,
              isActive ? "text-ink" : "text-ink-3 hover:text-ink-2",
            ].join(" ")}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
