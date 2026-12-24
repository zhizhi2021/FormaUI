import { useEffect, useRef, useState, type ReactNode } from "react";

export interface ContextMenuItem {
  id: string;
  label: string;
  shortcut?: string;
  danger?: boolean;
  dividerBefore?: boolean;
  onSelect: () => void;
}

export interface FlatContextMenuProps {
  items: ContextMenuItem[];
  children: ReactNode;
  className?: string;
}

export function FlatContextMenu({
  items,
  children,
  className = "",
}: FlatContextMenuProps) {
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!pos) return;
    const close = () => setPos(null);
    const onPointerDown = (e: PointerEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) close();
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("scroll", close, { passive: true });
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("scroll", close);
    };
  }, [pos]);

  return (
    <div
      onContextMenu={(e) => {
        e.preventDefault();
        const menuW = 200;
        const menuH = items.length * 38 + 20;
        const x = Math.min(e.clientX, window.innerWidth - menuW - 12);
        const y = Math.min(e.clientY, window.innerHeight - menuH - 12);
        setPos({ x: Math.max(12, x), y: Math.max(12, y) });
      }}
      className={className}
    >
      {children}

      {pos && (
        <div
          ref={menuRef}
          role="menu"
          style={{ left: pos.x, top: pos.y }}
          className="forma-pop-in fixed z-50 w-52 space-y-1 rounded-[22px] border border-surface-3 bg-surface p-1.5 outline-[3px] outline-bg"
        >
          {items.map((item) => (
            <div key={item.id}>
              {item.dividerBefore && (
                <div className="my-1 border-t border-surface-2" />
              )}
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  item.onSelect();
                  setPos(null);
                }}
                className={`flex w-full forma-action cursor-pointer items-center justify-between gap-2 rounded-full px-3 py-1.5 text-left text-xs font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                  item.danger
                    ? "text-danger hover:bg-danger-soft"
                    : "text-ink hover:bg-bg"
                }`}
              >
                <span>{item.label}</span>
                {item.shortcut && (
                  <span className="font-mono text-[10px] text-ink-3">
                    {item.shortcut}
                  </span>
                )}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
