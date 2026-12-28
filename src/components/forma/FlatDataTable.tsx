import { useMemo, useState, type ReactNode } from "react";
import { FlatPagination } from "./FlatPagination";
import { SculptedCheckbox } from "./SculptedCheckbox";
import { SculptedEmptyState } from "./SculptedEmptyState";

export type SortDirection = "asc" | "desc";

export interface DataColumn<T extends { id: string }> {
  key: string;
  label: string;
  align?: "left" | "right";
  sortable?: boolean;
  sortValue?: (row: T) => string | number;
  render: (row: T) => ReactNode;
  /** Hide this column in the default compact mobile card view (<640px) */
  mobileHidden?: boolean;
  className?: string;
}

export interface FlatDataTableProps<T extends { id: string }> {
  columns: DataColumn<T>[];
  rows: T[];
  ariaLabel?: string;
  defaultSortKey?: string;
  defaultSortDir?: SortDirection;
  pageSize?: number;
  page?: number;
  onPageChange?: (next: number) => void;
  selectable?: boolean;
  selectedIds?: string[];
  onSelectedIdsChange?: (ids: string[]) => void;
  emptyText?: string;
  /** On small screens (<640px), automatically stack each row as a compact card */
  mobileCard?: boolean;
  /** Custom compact card renderer for mobile (<640px) */
  renderMobileCard?: (row: T) => ReactNode;
  className?: string;
}

const collator = new Intl.Collator(undefined, {
  numeric: true,
  sensitivity: "base",
});

export function FlatDataTable<T extends { id: string }>({
  columns,
  rows,
  ariaLabel = "数据列表",
  defaultSortKey,
  defaultSortDir = "asc",
  pageSize,
  page: controlledPage,
  onPageChange,
  selectable = false,
  selectedIds: controlledSelected,
  onSelectedIdsChange,
  emptyText = "没有匹配的记录",
  mobileCard = true,
  renderMobileCard,
  className = "",
}: FlatDataTableProps<T>) {
  const [sortKey, setSortKey] = useState<string | null>(defaultSortKey ?? null);
  const [sortDir, setSortDir] = useState<SortDirection>(defaultSortDir);
  const [internalPage, setInternalPage] = useState(1);
  const [internalSelected, setInternalSelected] = useState<string[]>([]);

  const isSelectionControlled = controlledSelected !== undefined;
  const currentSelected = isSelectionControlled
    ? controlledSelected
    : internalSelected;

  const setSelected = (next: string[]) => {
    if (!isSelectionControlled) setInternalSelected(next);
    onSelectedIdsChange?.(next);
  };

  // Sort the entire dataset BEFORE slicing pages so cross-page sorting is exact.
  const sortedRows = useMemo(() => {
    if (!sortKey) return rows;
    const col = columns.find((c) => c.key === sortKey);
    if (!col?.sortValue) return rows;

    const getVal = col.sortValue;
    return [...rows].sort((a, b) => {
      const av = getVal(a);
      const bv = getVal(b);
      let cmp = 0;
      if (typeof av === "number" && typeof bv === "number") {
        cmp = av - bv;
      } else {
        cmp = collator.compare(String(av), String(bv));
      }
      return sortDir === "asc" ? cmp : -cmp;
    });
  }, [rows, columns, sortKey, sortDir]);

  const isPaginated = pageSize !== undefined && pageSize > 0;
  const totalPages = isPaginated
    ? Math.max(1, Math.ceil(sortedRows.length / pageSize))
    : 1;
  const rawPage = controlledPage !== undefined ? controlledPage : internalPage;
  const safePage = Math.max(1, Math.min(totalPages, rawPage));

  const setPage = (next: number) => {
    const clamped = Math.max(1, Math.min(totalPages, next));
    if (controlledPage === undefined) setInternalPage(clamped);
    onPageChange?.(clamped);
  };

  const visibleRows = useMemo(() => {
    if (!isPaginated) return sortedRows;
    const start = (safePage - 1) * pageSize;
    return sortedRows.slice(start, start + pageSize);
  }, [sortedRows, isPaginated, safePage, pageSize]);

  const toggleSort = (key: string) => {
    if (sortKey === key) {
      setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
    if (isPaginated && safePage !== 1) {
      setPage(1);
    }
  };

  const visibleIds = visibleRows.map((r) => r.id);
  const selectedVisibleCount = visibleIds.filter((id) =>
    currentSelected.includes(id)
  ).length;
  const allChecked =
    visibleIds.length > 0 && selectedVisibleCount === visibleIds.length;
  const someChecked = selectedVisibleCount > 0 && !allChecked;

  const toggleAll = (next: boolean) => {
    if (next) {
      const merged = Array.from(new Set([...currentSelected, ...visibleIds]));
      setSelected(merged);
    } else {
      setSelected(currentSelected.filter((id) => !visibleIds.includes(id)));
    }
  };

  const toggleOne = (id: string, next: boolean) => {
    if (next) {
      setSelected([...currentSelected, id]);
    } else {
      setSelected(currentSelected.filter((item) => item !== id));
    }
  };

  if (visibleRows.length === 0) {
    return (
      <div className={className}>
        <SculptedEmptyState compact title={emptyText} />
      </div>
    );
  }

  return (
    <div className={`space-y-4 ${className}`}>
      {mobileCard && (
        <div className="space-y-2.5 sm:hidden" role="region" aria-label={ariaLabel}>
          {visibleRows.map((row) => {
            const checked = currentSelected.includes(row.id);
            const mobileCols = columns.filter((c) => !c.mobileHidden);
            return (
              <div
                key={row.id}
                className={`rounded-[18px] p-3.5 motion-safe:transition-colors ${
                  checked ? "bg-surface-2" : "bg-bg"
                }`}
              >
                {renderMobileCard ? (
                  renderMobileCard(row)
                ) : (
                  <dl className="divide-y divide-surface-2/60">
                    {mobileCols.map((col) => (
                      <div
                        key={col.key}
                        className="flex items-center justify-between gap-3 py-1.5 first:pt-0 last:pb-0"
                      >
                        <dt className="shrink-0 text-[11px] font-medium text-ink-3">
                          {col.label}
                        </dt>
                        <dd className="min-w-0 text-right text-xs text-ink">
                          {col.render(row)}
                        </dd>
                      </div>
                    ))}
                  </dl>
                )}
              </div>
            );
          })}
        </div>
      )}

      <div
        role="region"
        aria-label={ariaLabel}
        tabIndex={0}
        className={`${
          mobileCard ? "hidden sm:block " : ""
        }overflow-x-auto rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent`}
      >
        <table className="w-full border-separate border-spacing-y-2 text-left">
          <thead>
            <tr>
              {selectable && (
                <th scope="col" className="w-11 px-3 pb-1">
                  <SculptedCheckbox
                    checked={allChecked}
                    indeterminate={someChecked}
                    onChange={toggleAll}
                    ariaLabel="全选当前行"
                  />
                </th>
              )}
              {columns.map((col) => {
                const isSorted = sortKey === col.key;
                const ariaSort: "ascending" | "descending" | "none" | undefined =
                  col.sortable
                    ? isSorted
                      ? sortDir === "asc"
                        ? "ascending"
                        : "descending"
                      : "none"
                    : undefined;

                return (
                  <th
                    key={col.key}
                    scope="col"
                    aria-sort={ariaSort}
                    className={`px-4 pb-1 font-mono text-[10px] font-semibold tracking-widest text-ink-3 uppercase ${
                      col.align === "right" ? "text-right" : "text-left"
                    } ${col.className ?? ""}`}
                  >
                    {col.sortable && col.sortValue ? (
                      <button
                        type="button"
                        onClick={() => toggleSort(col.key)}
                        className={[
                          "inline-flex forma-action cursor-pointer items-center gap-1 rounded-full px-1.5 py-0.5 hover:bg-surface-2 hover:text-ink",
                          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                          isSorted ? "text-ink" : "",
                        ].join(" ")}
                      >
                        <span>{col.label}</span>
                        <span
                          aria-hidden="true"
                          className="inline-flex flex-col leading-none"
                        >
                          <svg
                            width="10"
                            height="10"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className={`motion-safe:transition-transform motion-safe:duration-200 ${
                              isSorted && sortDir === "desc" ? "motion-safe:rotate-180" : ""
                            } ${isSorted ? "opacity-100" : "opacity-35"}`}
                          >
                            <path className={isSorted && sortDir === "desc" ? "motion-reduce:hidden" : undefined} d="M6 15l6-6 6 6" />
                            {isSorted && sortDir === "desc" && <path className="motion-safe:hidden" d="M6 9l6 6 6-6" />}
                          </svg>
                        </span>
                      </button>
                    ) : (
                      col.label
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody>
            {visibleRows.length === 0 ? (
              <tr>
                <td colSpan={columns.length + (selectable ? 1 : 0)} className="p-0">
                  <SculptedEmptyState compact title={emptyText} />
                </td>
              </tr>
            ) : (
              visibleRows.map((row) => {
                const checked = currentSelected.includes(row.id);
                return (
                  <tr key={row.id} className="motion-safe:hover:-translate-y-px motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-snappy group">
                    {selectable && (
                      <td
                        className={`px-3 py-3 motion-safe:transition-colors motion-safe:duration-150 first:rounded-l-2xl ${
                          checked
                            ? "bg-surface-2"
                            : "bg-bg group-hover:bg-surface-2"
                        }`}
                      >
                        <SculptedCheckbox
                          checked={checked}
                          onChange={(next) => toggleOne(row.id, next)}
                          ariaLabel={`选择第 ${row.id} 项`}
                        />
                      </td>
                    )}
                    {columns.map((col, idx) => (
                      <td
                        key={col.key}
                        className={[
                          "px-4 py-3 text-[13px] motion-safe:transition-colors motion-safe:duration-150",
                          checked
                            ? "bg-surface-2"
                            : "bg-bg group-hover:bg-surface-2",
                          !selectable && idx === 0 ? "rounded-l-2xl" : "",
                          idx === columns.length - 1 ? "rounded-r-2xl" : "",
                          col.align === "right" ? "text-right" : "text-left",
                          col.className ?? "",
                        ].join(" ")}
                      >
                        {col.render(row)}
                      </td>
                    ))}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {isPaginated && (
        <FlatPagination
          page={safePage}
          totalPages={totalPages}
          onPageChange={setPage}
          summary={(() => {
            const lang =
              typeof document !== "undefined" ? document.documentElement.lang : "zh-CN";
            if (lang === "en-US") {
              return `${sortedRows.length} items · Page ${safePage} / ${totalPages}`;
            }
            if (lang === "ru-RU") {
              return `${sortedRows.length} шт. · Стр. ${safePage} / ${totalPages}`;
            }
            if (lang === "zh-TW") {
              return `共 ${sortedRows.length} 項 · 第 ${safePage} / ${totalPages} 頁`;
            }
            return `共 ${sortedRows.length} 项 · 第 ${safePage} / ${totalPages} 页`;
          })()}
          className="border-t border-surface-2 pt-4"
        />
      )}
    </div>
  );
}
