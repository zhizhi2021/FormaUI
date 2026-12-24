import { useMemo, useState } from "react";

export interface TreeNodeItem {
  id: string;
  label: string;
  kind: "folder" | "file";
  badge?: string;
  children?: TreeNodeItem[];
}

export interface SculptedTreeViewProps {
  eyebrow?: string;
  title: string;
  nodes: TreeNodeItem[];
  defaultExpandedIds?: string[];
  selectedId?: string;
  onSelect?: (node: TreeNodeItem) => void;
  className?: string;
}

function collectFolderIds(nodes: TreeNodeItem[]): string[] {
  const ids: string[] = [];
  for (const node of nodes) {
    if (node.kind === "folder") {
      ids.push(node.id);
      if (node.children) ids.push(...collectFolderIds(node.children));
    }
  }
  return ids;
}

export function SculptedTreeView({
  eyebrow,
  title,
  nodes,
  defaultExpandedIds,
  selectedId,
  onSelect,
  className = "",
}: SculptedTreeViewProps) {
  const allFolderIds = useMemo(() => collectFolderIds(nodes), [nodes]);
  const [expanded, setExpanded] = useState<string[]>(
    defaultExpandedIds ?? allFolderIds.slice(0, 2),
  );

  const allExpanded =
    allFolderIds.length > 0 &&
    allFolderIds.every((id) => expanded.includes(id));

  const toggleExpand = (id: string) => {
    setExpanded((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const renderNodes = (list: TreeNodeItem[], depth = 0) =>
    list.map((node) => {
      const isFolder = node.kind === "folder";
      const isExpanded = isFolder && expanded.includes(node.id);
      const isSelected = selectedId === node.id;

      return (
        <div
          key={node.id}
          role="treeitem"
          aria-expanded={isFolder ? isExpanded : undefined}
          aria-selected={isSelected}
          className="space-y-1"
        >
          <button
            type="button"
            onClick={() => {
              if (isFolder) toggleExpand(node.id);
              onSelect?.(node);
            }}
            className={`flex w-full forma-action cursor-pointer items-center justify-between gap-2 rounded-full px-3 py-1.5 text-left text-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
              isSelected
                ? "bg-accent/14 font-semibold text-accent"
                : "text-ink-2 hover:bg-bg hover:text-ink"
            }`}
          >
            <span className="flex min-w-0 items-center gap-2">
              {isFolder ? (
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
                  className={`shrink-0 motion-safe:transition-transform motion-safe:duration-250 motion-safe:ease-spring ${
                    isExpanded ? "motion-safe:rotate-90" : ""
                  }`}
                >
                  <path className={isExpanded ? "motion-reduce:hidden" : undefined} d="M9 18l6-6-6-6" />
                  {isExpanded && <path className="motion-safe:hidden" d="M6 9l6 6 6-6" />}
                </svg>
              ) : (
                <span className="grid h-3 w-3 shrink-0 place-items-center" aria-hidden="true">
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      isSelected ? "bg-accent" : "bg-ink-3"
                    }`}
                  />
                </span>
              )}

              {isFolder ? (
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  className={`shrink-0 ${isSelected ? "text-accent" : "text-ink-3"}`}
                >
                  <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                </svg>
              ) : (
                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  className={`shrink-0 ${isSelected ? "text-accent" : "text-ink-3"}`}
                >
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <path d="M14 2v6h6" />
                </svg>
              )}

              <span className="truncate font-mono text-[12px]">
                {node.label}
              </span>
            </span>

            {node.badge && (
              <span
                className={`shrink-0 rounded-full px-2 py-0.5 font-mono text-[10px] ${
                  isSelected
                    ? "bg-accent text-accent-fg"
                    : "bg-surface-2 text-ink-3"
                }`}
              >
                {node.badge}
              </span>
            )}
          </button>

          {isFolder && isExpanded && node.children && node.children.length > 0 && (
            <div
              role="group"
              className="forma-panel-in ml-4 space-y-1 border-l-2 border-surface-3 pl-3"
              data-depth={depth + 1}
            >
              {renderNodes(node.children, depth + 1)}
            </div>
          )}
        </div>
      );
    });

  return (
    <div
      className={`flex h-full flex-col justify-between gap-4 rounded-card-xl bg-surface p-7 motion-safe:transition-colors motion-safe:duration-350 motion-safe:ease-atelier ${className}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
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

        {allFolderIds.length > 0 && (
          <button
            type="button"
            onClick={() => setExpanded(allExpanded ? [] : allFolderIds)}
            className="forma-action cursor-pointer rounded-full bg-bg px-3 py-1 text-[11px] font-medium text-ink-2 hover:bg-surface-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            {allExpanded ? "全部收起" : "全部展开"}
          </button>
        )}
      </div>

      <div role="tree" aria-label={title} className="flex-1 space-y-1">
        {renderNodes(nodes)}
      </div>
    </div>
  );
}
