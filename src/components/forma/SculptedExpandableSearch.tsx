import { useEffect, useRef, useState } from "react";

export interface SculptedExpandableSearchProps {
  value?: string;
  placeholder?: string;
  suggestions?: string[];
  onChange?: (next: string) => void;
  onSelectSuggestion?: (item: string) => void;
  className?: string;
}

/**
 * Kinetic expanding pill search bar.
 * Smoothly expands on click/focus and unveils quick suggestion pills; collapses cleanly on Escape.
 */
export function SculptedExpandableSearch({
  value: controlledValue,
  placeholder = "搜索组件、令牌或快捷命令…",
  suggestions = ["SculptedDialKnob", "FlatDrawer", "FormaIllustration", "MCP Server"],
  onChange,
  onSelectSuggestion,
  className = "",
}: SculptedExpandableSearchProps) {
  const [internalVal, setInternalVal] = useState("");
  const [expanded, setExpanded] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const query = controlledValue !== undefined ? controlledValue : internalVal;

  const setQuery = (next: string) => {
    if (controlledValue === undefined) setInternalVal(next);
    onChange?.(next);
  };

  useEffect(() => {
    if (!expanded) return;
    const onPointerDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        if (!query.trim()) setExpanded(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [expanded, query]);

  const filtered = suggestions.filter((s) =>
    s.toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <div ref={rootRef} className={`relative inline-flex flex-col items-start ${className}`}>
      <div
        className={[
          "flex h-11 items-center gap-2 rounded-full bg-bg px-3",
          "motion-safe:transition-[width,background-color] motion-safe:duration-350 motion-safe:ease-out-expo",
          expanded ? "w-72 bg-surface-2 sm:w-80" : "w-36 hover:bg-surface-2",
        ].join(" ")}
      >
        <button
          type="button"
          aria-label="展开搜索栏"
          onClick={() => {
            setExpanded(true);
            window.requestAnimationFrame(() => inputRef.current?.focus());
          }}
          className="grid h-7 w-7 shrink-0 cursor-pointer place-items-center rounded-full text-ink-2 hover:text-ink"
        >
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="M21 21l-4.3-4.3" />
          </svg>
        </button>

        <input
          ref={inputRef}
          type="text"
          value={query}
          placeholder={expanded ? placeholder : "快速搜索…"}
          onFocus={() => setExpanded(true)}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              setQuery("");
              setExpanded(false);
              inputRef.current?.blur();
            }
          }}
          className="min-w-0 flex-1 bg-transparent text-xs font-medium text-ink placeholder:text-ink-3 outline-none"
        />

        {expanded && query ? (
          <button
            type="button"
            aria-label="清空搜索"
            onClick={() => {
              setQuery("");
              inputRef.current?.focus();
            }}
            className="grid h-6 w-6 shrink-0 cursor-pointer place-items-center rounded-full bg-surface text-xs text-ink-2 hover:text-ink"
          >
            ×
          </button>
        ) : (
          <kbd className="shrink-0 rounded-full bg-surface px-2 py-0.5 font-mono text-[10px] font-semibold text-ink-3">
            {expanded ? "ESC" : "/"}
          </kbd>
        )}
      </div>

      {expanded && filtered.length > 0 && (
        <div className="forma-pop-in mt-2 flex flex-wrap gap-1.5">
          {filtered.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => {
                setQuery(item);
                onSelectSuggestion?.(item);
              }}
              className="forma-action cursor-pointer rounded-full bg-bg px-3 py-1 font-mono text-[11px] font-medium text-ink-2 hover:bg-surface-2 hover:text-ink"
            >
              {item}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
