export interface FlatPaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (next: number) => void;
  summary?: string;
  className?: string;
}

function buildPages(current: number, total: number): (number | "ellipsis")[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const items: (number | "ellipsis")[] = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);

  if (start > 2) items.push("ellipsis");
  for (let i = start; i <= end; i += 1) {
    items.push(i);
  }
  if (end < total - 1) items.push("ellipsis");
  items.push(total);
  return items;
}

export function FlatPagination({
  page,
  totalPages,
  onPageChange,
  summary,
  className = "",
}: FlatPaginationProps) {
  const safeTotal = Math.max(1, totalPages);
  const safePage = Math.max(1, Math.min(safeTotal, page));
  const items = buildPages(safePage, safeTotal);

  return (
    <nav
      aria-label="分页导航"
      className={`flex flex-wrap items-center justify-between gap-3 ${className}`}
    >
      <div className="font-mono text-[11px] text-ink-3 tabular-nums">
        {summary ?? `第 ${safePage} / ${safeTotal} 页`}
      </div>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          aria-label="上一页"
          disabled={safePage <= 1}
          onClick={() => onPageChange(safePage - 1)}
          className="grid h-9 w-9 forma-action cursor-pointer place-items-center rounded-full bg-surface-2 text-ink hover:bg-surface-3 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>

        {items.map((item, idx) =>
          item === "ellipsis" ? (
            <span
              key={`ellipsis-${idx}`}
              aria-hidden="true"
              className="grid h-9 w-7 place-items-center text-xs text-ink-3"
            >
              …
            </span>
          ) : (
            <button
              key={item}
              type="button"
              aria-current={item === safePage ? "page" : undefined}
              aria-label={`第 ${item} 页`}
              onClick={() => onPageChange(item)}
              className={[
                "grid h-9 min-w-9 forma-action cursor-pointer place-items-center rounded-full px-3 text-xs font-semibold tabular-nums",
                "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                item === safePage
                  ? "bg-accent text-accent-fg"
                  : "bg-bg text-ink-2 hover:bg-surface-2 hover:text-ink",
              ].join(" ")}
            >
              {item}
            </button>
          )
        )}

        <button
          type="button"
          aria-label="下一页"
          disabled={safePage >= safeTotal}
          onClick={() => onPageChange(safePage + 1)}
          className="grid h-9 w-9 forma-action cursor-pointer place-items-center rounded-full bg-surface-2 text-ink hover:bg-surface-3 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M9 18l6-6-6-6" />
          </svg>
        </button>
      </div>
    </nav>
  );
}
