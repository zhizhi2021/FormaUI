import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";

export interface CommandItem {
  id: string;
  label: string;
  group?: string;
  description?: string;
  keywords?: string[];
  shortcut?: string;
  icon?: ReactNode;
  onSelect: () => void;
}

export interface FlatCommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onOpen?: () => void;
  commands: CommandItem[];
  placeholder?: string;
  emptyText?: string;
  enableShortcut?: boolean;
  className?: string;
}

export function FlatCommandPalette({
  open,
  onClose,
  onOpen,
  commands,
  placeholder = "输入命令或搜索组件…",
  emptyText = "没有匹配的命令，换个关键词试试。",
  enableShortcut = true,
  className = "",
}: FlatCommandPaletteProps) {
  const [query, setQuery] = useState("");
  const [activeIdx, setActiveIdx] = useState(0);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    if (!enableShortcut) return;
    const onGlobalKey = (e: globalThis.KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (open) {
          onClose();
        } else {
          onOpen?.();
        }
      }
    };
    window.addEventListener("keydown", onGlobalKey);
    return () => window.removeEventListener("keydown", onGlobalKey);
  }, [enableShortcut, open, onClose, onOpen]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      setQuery("");
      setActiveIdx(0);
      if (!dialog.open) {
        dialog.showModal();
      }
      window.requestAnimationFrame(() => inputRef.current?.focus());
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if ("closedBy" in HTMLDialogElement.prototype) return;

    const isOutside = (e: PointerEvent) => {
      const rect = dialog.getBoundingClientRect();
      return (
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom
      );
    };

    let pressedOutside = false;
    const onPointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) dialog.close();
      pressedOutside = false;
    };

    dialog.addEventListener("pointerdown", onPointerDown);
    dialog.addEventListener("pointerup", onPointerUp);
    return () => {
      dialog.removeEventListener("pointerdown", onPointerDown);
      dialog.removeEventListener("pointerup", onPointerUp);
    };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter((cmd) => {
      const hay = [
        cmd.label,
        cmd.description ?? "",
        cmd.group ?? "",
        ...(cmd.keywords ?? []),
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [commands, query]);

  const groups = useMemo(() => {
    const map = new Map<string, { item: CommandItem; flatIdx: number }[]>();
    filtered.forEach((item, flatIdx) => {
      const key = item.group ?? "快捷命令";
      const list = map.get(key) ?? [];
      list.push({ item, flatIdx });
      map.set(key, list);
    });
    return Array.from(map.entries());
  }, [filtered]);

  useEffect(() => {
    setActiveIdx(0);
  }, [query]);

  useEffect(() => {
    itemRefs.current[activeIdx]?.scrollIntoView({ block: "nearest" });
  }, [activeIdx]);

  const runItem = (cmd: CommandItem) => {
    onClose();
    cmd.onSelect();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (filtered.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIdx((prev) => (prev + 1) % filtered.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIdx((prev) => (prev - 1 + filtered.length) % filtered.length);
    } else if (e.key === "Home") {
      e.preventDefault();
      setActiveIdx(0);
    } else if (e.key === "End") {
      e.preventDefault();
      setActiveIdx(filtered.length - 1);
    } else if (e.key === "Enter") {
      e.preventDefault();
      const target = filtered[activeIdx];
      if (target) runItem(target);
    }
  };

  const dialogAttrs = {
    closedby: "any",
  } as Record<string, unknown>;

  return (
    <dialog
      ref={dialogRef}
      aria-label="全局命令面板"
      onClose={() => {
        if (dialogRef.current) dialogRef.current.returnValue = "";
        onClose();
      }}
      className={`forma-command rounded-card-xl focus:outline-none ${className}`}
      {...dialogAttrs}
    >
      <div className="flex items-center gap-3 border-b border-surface-2 px-5 py-4">
        <svg
          width="17"
          height="17"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="shrink-0 text-ink-3"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-3.5-3.5" />
        </svg>

        <input
          ref={inputRef}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          aria-label="搜索命令"
          className="min-w-0 flex-1 bg-transparent text-sm text-ink placeholder:text-ink-3 focus:outline-none"
        />

        <button
          type="button"
          onClick={onClose}
          className="shrink-0 forma-action cursor-pointer rounded-full bg-surface-2 px-2.5 py-1 font-mono text-[10px] font-semibold text-ink-2 hover:bg-surface-3 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          ESC
        </button>
      </div>

      <div className="forma-no-scrollbar max-h-[55vh] overflow-y-auto p-3">
        {filtered.length === 0 ? (
          <div className="rounded-2xl bg-bg px-5 py-10 text-center text-[13px] text-ink-3">
            {emptyText}
          </div>
        ) : (
          <div className="space-y-3" role="listbox" aria-label="命令结果">
            {groups.map(([groupName, entries]) => (
              <div key={groupName} className="space-y-1">
                <div className="px-3 py-1 font-mono text-[10px] font-medium tracking-widest text-ink-3 uppercase">
                  {groupName}
                </div>
                {entries.map(({ item, flatIdx }) => {
                  const isActive = flatIdx === activeIdx;
                  return (
                    <button
                      key={item.id}
                      ref={(el) => {
                        itemRefs.current[flatIdx] = el;
                      }}
                      type="button"
                      role="option"
                      aria-selected={isActive}
                      onMouseEnter={() => setActiveIdx(flatIdx)}
                      onClick={() => runItem(item)}
                      className={[
                        "flex w-full forma-action cursor-pointer items-center justify-between gap-3 rounded-2xl px-3.5 py-2.5 text-left",
                        "focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent",
                        isActive ? "bg-surface-2 text-ink" : "text-ink",
                      ].join(" ")}
                    >
                      <span className="flex min-w-0 items-center gap-3">
                        <span
                          aria-hidden="true"
                          className={`grid h-8 w-8 shrink-0 place-items-center rounded-xl motion-safe:transition-colors ${
                            isActive
                              ? "bg-accent text-accent-fg"
                              : "bg-bg text-ink-2"
                          }`}
                        >
                          {item.icon ?? (
                            <svg
                              width="14"
                              height="14"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2.2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <path d="M5 12h14M13 6l6 6-6 6" />
                            </svg>
                          )}
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate text-[13px] font-semibold">
                            {item.label}
                          </span>
                          {item.description && (
                            <span className="block truncate text-xs text-ink-2">
                              {item.description}
                            </span>
                          )}
                        </span>
                      </span>

                      {item.shortcut && (
                        <kbd className="shrink-0 rounded-full bg-bg px-2.5 py-0.5 font-mono text-[10px] font-semibold text-ink-3">
                          {item.shortcut}
                        </kbd>
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between border-t border-surface-2 bg-bg/60 px-5 py-2.5 text-[11px] text-ink-3">
        <span>↑ ↓ 选择 · Enter 执行</span>
        <span className="font-mono">⌘K / Ctrl+K</span>
      </div>
    </dialog>
  );
}
