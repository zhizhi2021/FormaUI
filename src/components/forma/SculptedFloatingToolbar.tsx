import { useState } from "react";
import { PillButton } from "./PillButton";

export interface SelectableBulkItem {
  id: string;
  label: string;
  meta: string;
}

export interface SculptedFloatingToolbarProps {
  eyebrow?: string;
  title?: string;
  items: SelectableBulkItem[];
  onBatchAction?: (action: string, ids: string[]) => void;
  className?: string;
}

/**
 * Pure-flat bulk-selection list with a rising kinetic floating action capsule.
 */
export function SculptedFloatingToolbar({
  eyebrow = "Bulk Selection Bar",
  title = "选中态弹性悬浮工具条",
  items,
  onBatchAction,
  className = "",
}: SculptedFloatingToolbarProps) {
  const [selected, setSelected] = useState<string[]>([items[0]?.id ?? ""]);
  const [lastFeedback, setLastFeedback] = useState<string | null>(null);

  const toggle = (id: string) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const runAction = (action: string) => {
    onBatchAction?.(action, selected);
    setLastFeedback(`已对 ${selected.length} 项执行「${action}」`);
    window.setTimeout(() => setLastFeedback(null), 2000);
  };

  return (
    <section
      className={`flex min-w-0 flex-col justify-between gap-4 rounded-card-xl bg-surface p-6 text-ink sm:p-7 ${className}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="block font-mono text-[10px] font-semibold tracking-widest text-ink-3 uppercase">
            {eyebrow}
          </span>
          <h3 className="mt-1 text-base font-semibold tracking-tight">
            {title}
          </h3>
        </div>
        {lastFeedback && (
          <span className="forma-spring-pop rounded-full bg-ok-soft px-3 py-1 text-[11px] font-semibold text-ok">
            {lastFeedback}
          </span>
        )}
      </div>

      {/* Selectable Rows */}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {items.map((item) => {
          const checked = selected.includes(item.id);
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={checked}
              onClick={() => toggle(item.id)}
              className={[
                "forma-action flex cursor-pointer items-center justify-between gap-3 rounded-[18px] px-4 py-3 text-left",
                checked
                  ? "bg-surface-2 ring-1.5 ring-accent"
                  : "bg-bg hover:bg-surface-2/70",
              ].join(" ")}
            >
              <div className="min-w-0">
                <div className="truncate text-xs font-semibold text-ink">
                  {item.label}
                </div>
                <div className="truncate font-mono text-[10px] text-ink-3">
                  {item.meta}
                </div>
              </div>
              <span
                aria-hidden="true"
                className={`grid h-5 w-5 shrink-0 place-items-center rounded-full text-[11px] font-bold ${
                  checked
                    ? "forma-spring-pop bg-accent text-accent-fg"
                    : "bg-surface text-transparent"
                }`}
              >
                ✓
              </span>
            </button>
          );
        })}
      </div>

      {/* Rising Floating Action Capsule */}
      <div className="min-h-[52px]">
        {selected.length > 0 ? (
          <div
            key="toolbar-visible"
            className="forma-toolbar-rise flex flex-wrap items-center justify-between gap-3 rounded-full bg-ink px-4 py-2 text-surface"
          >
            <span className="font-mono text-xs font-semibold tabular-nums">
              已选 {selected.length} 项
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => runAction("批量导出")}
                className="forma-action cursor-pointer rounded-full bg-surface/16 px-3 py-1 text-xs font-semibold text-surface hover:bg-surface/26"
              >
                批量导出
              </button>
              <button
                type="button"
                onClick={() => runAction("批量归档")}
                className="forma-action cursor-pointer rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-fg"
              >
                归档
              </button>
              <button
                type="button"
                onClick={() => setSelected([])}
                className="forma-action cursor-pointer rounded-full px-2.5 py-1 text-xs text-surface/75 hover:text-surface"
              >
                清空
              </button>
            </div>
          </div>
        ) : (
          <div className="flex h-[48px] items-center justify-between rounded-full bg-bg px-4 text-xs text-ink-3">
            <span>勾选任意条目即可唤出悬浮批量操作条</span>
            <PillButton
              size="sm"
              variant="secondary"
              onClick={() => setSelected(items.map((i) => i.id))}
            >
              全选
            </PillButton>
          </div>
        )}
      </div>
    </section>
  );
}
