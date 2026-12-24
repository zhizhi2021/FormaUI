import { useState } from "react";

export interface DiffLine {
  type: "context" | "add" | "remove";
  oldNum?: number;
  newNum?: number;
  content: string;
}

export interface FlatDiffViewerProps {
  eyebrow?: string;
  title?: string;
  filePath: string;
  lines: DiffLine[];
  className?: string;
}

export function FlatDiffViewer({
  eyebrow,
  title,
  filePath,
  lines,
  className = "",
}: FlatDiffViewerProps) {
  const [changesOnly, setChangesOnly] = useState(false);

  const additions = lines.filter((l) => l.type === "add").length;
  const removals = lines.filter((l) => l.type === "remove").length;
  const visible = changesOnly
    ? lines.filter((l) => l.type !== "context")
    : lines;

  return (
    <div
      className={`flex h-full flex-col gap-4 rounded-card-xl bg-surface p-7 motion-safe:transition-colors motion-safe:duration-350 motion-safe:ease-atelier ${className}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          {eyebrow && (
            <span className="font-mono text-[10px] tracking-widest text-ink-3 uppercase">
              {eyebrow}
            </span>
          )}
          {title && (
            <h3 className="mt-1 text-lg font-semibold tracking-tight text-ink">
              {title}
            </h3>
          )}
          <div className="mt-1.5 flex flex-wrap items-center gap-2">
            <span className="truncate rounded-full bg-bg px-3 py-0.5 font-mono text-[11px] font-medium text-ink-2">
              {filePath}
            </span>
            <span className="rounded-full bg-ok-soft px-2 py-0.5 font-mono text-[10px] font-semibold text-ok tabular-nums">
              +{additions}
            </span>
            <span className="rounded-full bg-danger-soft px-2 py-0.5 font-mono text-[10px] font-semibold text-danger tabular-nums">
              -{removals}
            </span>
          </div>
        </div>

        <button
          type="button"
          aria-pressed={changesOnly}
          onClick={() => setChangesOnly((v) => !v)}
          className={`shrink-0 forma-action cursor-pointer rounded-full px-3.5 py-1.5 text-[11px] font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
            changesOnly
              ? "bg-accent text-accent-fg"
              : "bg-surface-2 text-ink-2 hover:bg-surface-3 hover:text-ink"
          }`}
        >
          {changesOnly ? "显示全部行" : "仅看变更"}
        </button>
      </div>

      <div className="flex-1 overflow-x-auto rounded-[22px] bg-bg py-3 font-mono text-xs leading-6 motion-safe:transition-colors motion-safe:duration-350 motion-safe:ease-atelier">
        <div key={String(changesOnly)} className="forma-panel-in min-w-max">
          {visible.map((line, idx) => {
            const rowClass =
              line.type === "add"
                ? "bg-ok-soft text-ok"
                : line.type === "remove"
                  ? "bg-danger-soft text-danger"
                  : "text-ink-2";
            const sign =
              line.type === "add" ? "+" : line.type === "remove" ? "-" : " ";

            return (
              <div
                key={`${line.type}-${line.oldNum ?? "x"}-${line.newNum ?? "y"}-${idx}`}
                className={`hover:bg-accent/10 motion-safe:transition-colors motion-safe:duration-150 flex items-stretch px-3 ${rowClass}`}
              >
                <span
                  aria-hidden="true"
                  className="mr-2 w-6 shrink-0 text-right opacity-55 tabular-nums select-none"
                >
                  {line.oldNum ?? ""}
                </span>
                <span
                  aria-hidden="true"
                  className="mr-3 w-6 shrink-0 text-right opacity-55 tabular-nums select-none"
                >
                  {line.newNum ?? ""}
                </span>
                <span
                  aria-hidden="true"
                  className="mr-2 w-3 shrink-0 font-bold select-none"
                >
                  {sign}
                </span>
                <span className="whitespace-pre pr-3">{line.content}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
