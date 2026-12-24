import { useEffect, useRef, useState, type ReactNode } from "react";

export interface FilterFacetOption {
  value: string;
  label: string;
  count?: number;
}

export interface FilterFacet {
  id: string;
  label: string;
  options: FilterFacetOption[];
}

export interface FlatFilterBarProps {
  eyebrow?: string;
  title: string;
  searchPlaceholder?: string;
  searchValue: string;
  onSearchChange: (val: string) => void;
  facets: FilterFacet[];
  selected: Record<string, string>;
  onSelectFacet: (facetId: string, value: string) => void;
  onReset: () => void;
  resultCount: number;
  totalCount: number;
  children?: ReactNode;
  className?: string;
}

export function FlatFilterBar({
  eyebrow,
  title,
  searchPlaceholder = "按名称、区域或标签搜索…",
  searchValue,
  onSearchChange,
  facets,
  selected,
  onSelectFacet,
  onReset,
  resultCount,
  totalCount,
  children,
  className = "",
}: FlatFilterBarProps) {
  const [openFacetId, setOpenFacetId] = useState<string | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!openFacetId) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) {
        setOpenFacetId(null);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenFacetId(null);
    };
    document.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [openFacetId]);

  const activeEntries = facets
    .map((facet) => {
      const val = selected[facet.id];
      if (!val || val === "all") return null;
      const opt = facet.options.find((o) => o.value === val);
      return { facet, val, label: opt?.label ?? val };
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

  const hasFilters = Boolean(searchValue.trim()) || activeEntries.length > 0;

  return (
    <div
      ref={rootRef}
      className={`space-y-4 rounded-card-xl bg-surface p-7 motion-safe:transition-colors motion-safe:duration-350 motion-safe:ease-atelier ${className}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          {eyebrow && (
            <span className="font-mono text-[10px] tracking-widest text-ink-3 uppercase">
              {eyebrow}
            </span>
          )}
          <h3 className="mt-1 text-lg font-semibold tracking-tight text-ink">
            {title}
          </h3>
        </div>

        <div className="flex items-center gap-2">
          <span className="rounded-full bg-bg px-3 py-1 font-mono text-[11px] font-semibold text-ink-2 tabular-nums">
            匹配 {resultCount} / {totalCount} 项
          </span>
          {hasFilters && (
            <button
              type="button"
              onClick={() => {
                setOpenFacetId(null);
                onReset();
              }}
              className="forma-action cursor-pointer rounded-full bg-danger-soft px-3 py-1 text-[11px] font-semibold text-danger hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-danger"
            >
              重置筛选
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <div className="forma-field flex h-10 min-w-[200px] flex-1 items-center gap-2 rounded-full bg-bg px-3.5 focus-within:outline-2 focus-within:outline-accent">
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            aria-hidden="true"
            className="shrink-0 text-ink-3"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-3.5-3.5" />
          </svg>
          <input
            type="text"
            value={searchValue}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full min-w-0 bg-transparent text-xs text-ink placeholder:text-ink-3 outline-none"
          />
          {searchValue && (
            <button
              type="button"
              aria-label="清空搜索词"
              onClick={() => onSearchChange("")}
              className="grid h-5 w-5 shrink-0 forma-action cursor-pointer place-items-center rounded-full bg-surface-2 text-ink-2 hover:text-ink"
            >
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>

        {facets.map((facet) => {
          const val = selected[facet.id] ?? "all";
          const activeOpt = facet.options.find((o) => o.value === val);
          const isOpen = openFacetId === facet.id;
          const isFiltered = val !== "all";

          return (
            <div key={facet.id} className="relative">
              <button
                type="button"
                aria-haspopup="listbox"
                aria-expanded={isOpen}
                onClick={() =>
                  setOpenFacetId((prev) =>
                    prev === facet.id ? null : facet.id,
                  )
                }
                className={`inline-flex h-10 forma-action cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                  isFiltered
                    ? "bg-accent/14 text-accent"
                    : "bg-bg text-ink-2 hover:bg-surface-2 hover:text-ink"
                }`}
              >
                <span>{facet.label}</span>
                {isFiltered && activeOpt && (
                  <span className="font-mono text-[11px]">
                    · {activeOpt.label}
                  </span>
                )}
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  className={`motion-safe:transition-transform motion-safe:duration-200 ${
                    isOpen ? "motion-safe:rotate-180" : ""
                  }`}
                >
                  <path className={isOpen ? "motion-reduce:hidden" : undefined} d="M6 9l6 6 6-6" />
                  {isOpen && <path className="motion-safe:hidden" d="M6 15l6-6 6 6" />}
                </svg>
              </button>

              {isOpen && (
                <div
                  role="listbox"
                  aria-label={facet.label}
                  className="forma-pop-in absolute top-[calc(100%+8px)] left-0 z-20 min-w-[168px] max-w-[calc(100vw-4rem)] space-y-1 rounded-[22px] border border-surface-3 bg-surface p-1.5"
                >
                  {facet.options.map((opt) => {
                    const isSelected = val === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onClick={() => {
                          onSelectFacet(facet.id, opt.value);
                          setOpenFacetId(null);
                        }}
                        className={`flex w-full forma-action cursor-pointer items-center justify-between gap-2 rounded-full px-3 py-1.5 text-left text-xs ${
                          isSelected
                            ? "bg-accent font-semibold text-accent-fg"
                            : "text-ink hover:bg-bg"
                        }`}
                      >
                        <span>{opt.label}</span>
                        {opt.count !== undefined && (
                          <span
                            className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] tabular-nums ${
                              isSelected
                                ? "bg-accent-fg/18 text-accent-fg"
                                : "bg-surface-2 text-ink-3"
                            }`}
                          >
                            {opt.count}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {activeEntries.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          {activeEntries.map(({ facet, label }) => (
            <button
              key={facet.id}
              type="button"
              onClick={() => onSelectFacet(facet.id, "all")}
              aria-label={`移除筛选 ${facet.label}: ${label}`}
              className="inline-flex forma-action cursor-pointer items-center gap-1.5 rounded-full bg-surface-2 px-3 py-1 text-[11px] font-medium text-ink hover:bg-surface-3"
            >
              <span className="text-ink-3">{facet.label}:</span>
              <span className="font-semibold">{label}</span>
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>
          ))}
        </div>
      )}

      {children && <div className="pt-1">{children}</div>}
    </div>
  );
}
