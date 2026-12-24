import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";

export interface PopoverMenuItem {
  id: string;
  label: string;
  icon?: ReactNode;
  shortcut?: string;
  tone?: "default" | "danger";
  disabled?: boolean;
  separatorBefore?: boolean;
  onSelect: () => void;
}

export interface FlatPopoverMenuProps {
  trigger: ReactNode;
  items: PopoverMenuItem[];
  align?: "left" | "right";
  triggerLabel?: string;
  triggerClassName?: string;
  className?: string;
}

export function FlatPopoverMenu({
  trigger,
  items,
  align = "right",
  triggerLabel = "打开菜单",
  triggerClassName = "",
  className = "",
}: FlatPopoverMenuProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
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
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onDocKey);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onDocKey);
    };
  }, [open]);

  const enabledIndices = items
    .map((item, idx) => (item.disabled ? -1 : idx))
    .filter((i) => i >= 0);

  const openAndFocus = (pos: "first" | "last") => {
    setOpen(true);
    if (enabledIndices.length === 0) return;
    const targetIdx =
      pos === "first"
        ? enabledIndices[0]
        : enabledIndices[enabledIndices.length - 1];
    window.requestAnimationFrame(() => itemRefs.current[targetIdx]?.focus());
  };

  const handleTriggerKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      openAndFocus("first");
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      openAndFocus("last");
    }
  };

  const handleMenuKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (enabledIndices.length === 0) return;
    const focusedIdx = itemRefs.current.findIndex(
      (el) => el === document.activeElement
    );
    const pos = Math.max(enabledIndices.indexOf(focusedIdx), 0);

    if (e.key === "ArrowDown") {
      e.preventDefault();
      const next = enabledIndices[(pos + 1) % enabledIndices.length];
      itemRefs.current[next]?.focus();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      const next =
        enabledIndices[
          (pos - 1 + enabledIndices.length) % enabledIndices.length
        ];
      itemRefs.current[next]?.focus();
    } else if (e.key === "Home") {
      e.preventDefault();
      itemRefs.current[enabledIndices[0]]?.focus();
    } else if (e.key === "End") {
      e.preventDefault();
      itemRefs.current[enabledIndices[enabledIndices.length - 1]]?.focus();
    } else if (e.key === "Tab") {
      setOpen(false);
    }
  };

  return (
    <div ref={containerRef} className={`relative inline-flex ${className}`}>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        aria-label={triggerLabel}
        onClick={() => setOpen((prev) => !prev)}
        onKeyDown={handleTriggerKey}
        className={[
          "inline-flex forma-action cursor-pointer items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
          triggerClassName,
        ].join(" ")}
      >
        {trigger}
      </button>

      {open && (
        <div
          id={menuId}
          role="menu"
          aria-label={triggerLabel}
          onKeyDown={handleMenuKey}
          className={[
            "forma-pop-in absolute top-full z-40 mt-2 min-w-[216px] rounded-[24px] bg-surface p-1.5 outline-2 outline-surface-2",
            align === "right" ? "right-0 origin-top-right" : "left-0 origin-top-left",
          ].join(" ")}
        >
          {items.map((item, idx) => (
            <div key={item.id}>
              {item.separatorBefore && (
                <hr
                  aria-hidden="true"
                  className="mx-2 my-1.5 border-surface-2"
                />
              )}
              <button
                ref={(el) => {
                  itemRefs.current[idx] = el;
                }}
                type="button"
                role="menuitem"
                disabled={item.disabled}
                onClick={() => {
                  setOpen(false);
                  triggerRef.current?.focus();
                  item.onSelect();
                }}
                className={[
                  "flex w-full forma-action cursor-pointer items-center gap-2.5 rounded-[18px] px-3.5 py-2 text-left text-[13px] font-medium",
                  "focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent",
                  "disabled:cursor-not-allowed disabled:opacity-40",
                  item.tone === "danger"
                    ? "text-danger hover:bg-danger-soft focus:bg-danger-soft"
                    : "text-ink hover:bg-surface-2 focus:bg-surface-2",
                ].join(" ")}
              >
                <span
                  aria-hidden="true"
                  className="forma-action-icon grid h-4 w-4 shrink-0 place-items-center opacity-75"
                >
                  {item.icon}
                </span>
                <span className="min-w-0 flex-1 truncate">{item.label}</span>
                {item.shortcut && (
                  <kbd className="shrink-0 rounded-full bg-bg px-2 py-0.5 font-mono text-[10px] font-semibold text-ink-3">
                    {item.shortcut}
                  </kbd>
                )}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
