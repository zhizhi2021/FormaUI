import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";

export interface SplitButtonOption {
  id: string;
  label: string;
  description?: string;
  tone?: "default" | "danger";
  disabled?: boolean;
  onSelect: () => void;
}

export interface FlatSplitButtonProps {
  label: string;
  onPrimaryClick: () => void;
  options: SplitButtonOption[];
  variant?: "primary" | "secondary";
  size?: "sm" | "md";
  leadingIcon?: ReactNode;
  menuLabel?: string;
  disabled?: boolean;
  className?: string;
}

export function FlatSplitButton({
  label,
  onPrimaryClick,
  options,
  variant = "primary",
  size = "md",
  leadingIcon,
  menuLabel = "更多选项",
  disabled = false,
  className = "",
}: FlatSplitButtonProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const menuId = useId();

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
    const onDocKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onDocKey);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onDocKey);
    };
  }, [open]);

  const enabledIndices = options
    .map((o, idx) => (o.disabled ? -1 : idx))
    .filter((i) => i >= 0);

  const handleMenuKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (enabledIndices.length === 0) return;
    const focusedIdx = itemRefs.current.findIndex(
      (el) => el === document.activeElement
    );
    const pos = Math.max(enabledIndices.indexOf(focusedIdx), 0);

    if (e.key === "ArrowDown") {
      e.preventDefault();
      itemRefs.current[enabledIndices[(pos + 1) % enabledIndices.length]]?.focus();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      itemRefs.current[
        enabledIndices[
          (pos - 1 + enabledIndices.length) % enabledIndices.length
        ]
      ]?.focus();
    } else if (e.key === "Tab") {
      setOpen(false);
    }
  };

  const colorClasses =
    variant === "primary"
      ? "bg-accent text-accent-fg"
      : "bg-surface-2 text-ink";
  const heightClass = size === "sm" ? "h-8 text-xs" : "h-10 text-[13px]";

  return (
    <div ref={containerRef} className={`relative inline-flex ${className}`}>
      <div
        className={[
          "inline-flex items-stretch overflow-hidden rounded-full motion-safe:transition-opacity",
          colorClasses,
          disabled ? "opacity-45" : "",
        ].join(" ")}
      >
        <button
          type="button"
          disabled={disabled}
          onClick={onPrimaryClick}
          className={[
            "inline-flex forma-action cursor-pointer items-center gap-2 font-semibold whitespace-nowrap hover:opacity-88 motion-safe:active:opacity-75",
            "focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-current",
            "disabled:cursor-not-allowed",
            heightClass,
            size === "sm" ? "pl-3.5 pr-3" : "pl-4.5 pr-3.5",
          ].join(" ")}
        >
          {leadingIcon && <span className="forma-action-icon shrink-0">{leadingIcon}</span>}
          <span>{label}</span>
        </button>

        <span
          aria-hidden="true"
          className="my-2 w-px shrink-0 bg-current/20"
        />

        <button
          ref={toggleRef}
          type="button"
          disabled={disabled}
          aria-label={menuLabel}
          aria-haspopup="menu"
          aria-expanded={open}
          aria-controls={open ? menuId : undefined}
          onClick={() => setOpen((prev) => !prev)}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setOpen(true);
              if (enabledIndices.length > 0) {
                window.requestAnimationFrame(() =>
                  itemRefs.current[enabledIndices[0]]?.focus()
                );
              }
            }
          }}
          className={[
            "grid forma-action cursor-pointer place-items-center hover:opacity-88",
            "focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-current",
            "disabled:cursor-not-allowed",
            size === "sm" ? "h-8 w-8" : "h-10 w-9",
          ].join(" ")}
        >
          <svg
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className={`motion-safe:transition-transform motion-safe:duration-200 ${
              open ? "motion-safe:rotate-180" : ""
            }`}
          >
            <path className={open ? "motion-reduce:hidden" : undefined} d="M6 9l6 6 6-6" />
            {open && <path className="motion-safe:hidden" d="M6 15l6-6 6 6" />}
          </svg>
        </button>
      </div>

      {open && (
        <div
          id={menuId}
          role="menu"
          aria-label={menuLabel}
          onKeyDown={handleMenuKey}
          className="forma-pop-in absolute top-full left-0 z-40 mt-2 min-w-[216px] origin-top-left space-y-1 rounded-[22px] bg-surface p-1.5 outline-2 outline-surface-2"
        >
          {options.map((opt, idx) => (
            <button
              key={opt.id}
              ref={(el) => {
                itemRefs.current[idx] = el;
              }}
              type="button"
              role="menuitem"
              disabled={opt.disabled}
              onClick={() => {
                setOpen(false);
                toggleRef.current?.focus();
                opt.onSelect();
              }}
              className={[
                "flex w-full forma-action cursor-pointer flex-col items-start rounded-[16px] px-3.5 py-2 text-left",
                "focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent",
                "disabled:cursor-not-allowed disabled:opacity-40",
                opt.tone === "danger"
                  ? "text-danger hover:bg-danger-soft focus:bg-danger-soft"
                  : "text-ink hover:bg-surface-2 focus:bg-surface-2",
              ].join(" ")}
            >
              <span className="text-[13px] font-semibold">{opt.label}</span>
              {opt.description && (
                <span className="mt-0.5 text-xs text-ink-2">
                  {opt.description}
                </span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
