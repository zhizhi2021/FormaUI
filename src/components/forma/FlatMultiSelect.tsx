import { useEffect, useId, useMemo, useRef, useState } from "react";

export interface MultiSelectOption {
  value: string;
  label: string;
  hint?: string;
}

export interface FlatMultiSelectProps {
  label?: string;
  options: MultiSelectOption[];
  values: string[];
  onChange: (next: string[]) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  maxSelected?: number;
  className?: string;
}

export function FlatMultiSelect({
  label,
  options,
  values,
  onChange,
  placeholder = "选择一项或多项…",
  searchPlaceholder = "搜索选项…",
  maxSelected,
  className = "",
}: FlatMultiSelectProps) {
  const id = useId();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter(
      (opt) =>
        opt.label.toLowerCase().includes(q) ||
        (opt.hint && opt.hint.toLowerCase().includes(q)),
    );
  }, [options, query]);

  const toggle = (val: string) => {
    if (values.includes(val)) {
      onChange(values.filter((v) => v !== val));
      return;
    }
    if (maxSelected !== undefined && values.length >= maxSelected) return;
    onChange([...values, val]);
  };

  const selectedOptions = options.filter((o) => values.includes(o.value));

  return (
    <div
      ref={rootRef}
      className={`relative space-y-1.5 ${open ? "z-40" : ""} ${className}`}
    >
      {label && (
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor={id}
            className="text-xs font-semibold tracking-tight text-ink"
          >
            {label}
          </label>
          <span className="font-mono text-[10px] text-ink-3 tabular-nums">
            已选 {values.length}
            {maxSelected !== undefined ? ` / ${maxSelected}` : ""}
          </span>
        </div>
      )}

      <div
        role="combobox"
        tabIndex={0}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={label ?? "多选下拉列表"}
        onClick={() => setOpen((v) => !v)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setOpen((v) => !v);
          } else if (e.key === "Escape") {
            setOpen(false);
          }
        }}
        className="relative flex min-h-12 cursor-pointer flex-wrap items-center gap-1.5 rounded-[22px] bg-surface-2 py-2 pr-10 pl-3 motion-safe:transition-colors motion-safe:duration-250 motion-safe:ease-atelier hover:bg-surface-3/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        {selectedOptions.length === 0 ? (
          <span className="px-1 text-xs text-ink-3">{placeholder}</span>
        ) : (
          selectedOptions.map((opt) => (
            <span
              key={opt.value}
              className="forma-spring-pop inline-flex items-center gap-1 rounded-full bg-surface px-2.5 py-1 text-xs font-medium text-ink"
            >
              <span>{opt.label}</span>
              <button
                type="button"
                aria-label={`移除 ${opt.label}`}
                onClick={(e) => {
                  e.stopPropagation();
                  toggle(opt.value);
                }}
                className="grid h-4 w-4 cursor-pointer place-items-center rounded-full text-ink-3 hover:bg-surface-2 hover:text-ink"
              >
                ×
              </button>
            </span>
          ))
        )}

        <button
          id={id}
          type="button"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-label={label ?? "展开多选列表"}
          onClick={(e) => {
            e.stopPropagation();
            setOpen((v) => !v);
          }}
          className="absolute top-2.5 right-2.5 grid h-7 w-7 cursor-pointer place-items-center rounded-full text-ink-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <svg
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className={`motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-spring ${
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
          role="listbox"
          aria-multiselectable="true"
          className="forma-pop-in absolute top-[calc(100%+8px)] right-0 left-0 z-50 space-y-2 rounded-[22px] border border-surface-3 bg-surface p-2.5 outline-[3px] outline-bg"
        >
          <input
            type="text"
            value={query}
            placeholder={searchPlaceholder}
            onChange={(e) => setQuery(e.target.value)}
            className="forma-field h-9 w-full rounded-full bg-bg px-3.5 text-xs text-ink placeholder:text-ink-3 focus:outline-2 focus:outline-accent"
          />

          <div className="max-h-48 space-y-1 overflow-y-auto">
            {filtered.length === 0 ? (
              <div className="py-4 text-center text-xs text-ink-3">
                无匹配选项
              </div>
            ) : (
              filtered.map((opt) => {
                const selected = values.includes(opt.value);
                const locked =
                  !selected &&
                  maxSelected !== undefined &&
                  values.length >= maxSelected;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="option"
                    aria-selected={selected}
                    disabled={locked}
                    onClick={() => toggle(opt.value)}
                    className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-full px-3 py-2 text-left text-xs motion-safe:transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                      selected
                        ? "bg-accent/14 font-semibold text-accent"
                        : "text-ink hover:bg-bg"
                    }`}
                  >
                    <span className="min-w-0 truncate">
                      {opt.label}
                      {opt.hint && (
                        <span className="ml-1.5 font-normal text-ink-3">
                          {opt.hint}
                        </span>
                      )}
                    </span>
                    <span
                      aria-hidden="true"
                      className={`grid h-4 w-4 shrink-0 place-items-center rounded-full ${
                        selected
                          ? "bg-accent text-accent-fg"
                          : "bg-surface-2"
                      }`}
                    >
                      {selected && (
                        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M20 6L9 17l-5-5" />
                        </svg>
                      )}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
