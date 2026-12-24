import { useState } from "react";

export interface TransferItem {
  id: string;
  label: string;
  meta?: string;
}

export interface FlatTransferProps {
  eyebrow?: string;
  title?: string;
  sourceTitle?: string;
  targetTitle?: string;
  items: TransferItem[];
  targetIds: string[];
  onChange: (nextTargetIds: string[]) => void;
  className?: string;
}

export function FlatTransfer({
  eyebrow,
  title,
  sourceTitle = "待分配",
  targetTitle = "已分配",
  items,
  targetIds,
  onChange,
  className = "",
}: FlatTransferProps) {
  const [checkedLeft, setCheckedLeft] = useState<string[]>([]);
  const [checkedRight, setCheckedRight] = useState<string[]>([]);

  const leftItems = items.filter((i) => !targetIds.includes(i.id));
  const rightItems = items.filter((i) => targetIds.includes(i.id));

  const toggleId = (list: string[], setList: (v: string[]) => void, id: string) => {
    setList(list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
  };

  const moveRight = () => {
    if (checkedLeft.length === 0) return;
    onChange([...targetIds, ...checkedLeft]);
    setCheckedLeft([]);
  };

  const moveLeft = () => {
    if (checkedRight.length === 0) return;
    onChange(targetIds.filter((id) => !checkedRight.includes(id)));
    setCheckedRight([]);
  };

  const renderPanel = (
    panelTitle: string,
    list: TransferItem[],
    checked: string[],
    setChecked: (v: string[]) => void,
  ) => (
    <div className="flex min-h-[200px] flex-col gap-2.5 rounded-[24px] bg-bg p-3.5 motion-safe:transition-colors motion-safe:duration-350 motion-safe:ease-atelier">
      <div className="flex items-center justify-between px-1.5">
        <span className="text-xs font-semibold text-ink">{panelTitle}</span>
        <span className="rounded-full bg-surface px-2 py-0.5 font-mono text-[10px] font-semibold text-ink-2 tabular-nums">
          {list.length}
        </span>
      </div>

      <div className="flex-1 space-y-1.5">
        {list.length === 0 ? (
          <div className="grid h-full min-h-[120px] place-items-center text-xs text-ink-3">
            暂无项目
          </div>
        ) : (
          list.map((item) => {
            const active = checked.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() => toggleId(checked, setChecked, item.id)}
                className={`forma-pop-in flex w-full forma-action cursor-pointer items-center justify-between gap-2 rounded-full px-3.5 py-2 text-left text-xs ${
                  active
                    ? "bg-accent text-accent-fg font-semibold"
                    : "bg-surface text-ink hover:bg-surface-2"
                }`}
              >
                <span className="truncate">{item.label}</span>
                {item.meta && (
                  <span
                    className={`shrink-0 font-mono text-[10px] ${
                      active ? "opacity-80" : "text-ink-3"
                    }`}
                  >
                    {item.meta}
                  </span>
                )}
              </button>
            );
          })
        )}
      </div>
    </div>
  );

  return (
    <div
      className={`space-y-4 rounded-card-xl bg-surface p-7 motion-safe:transition-colors motion-safe:duration-350 motion-safe:ease-atelier ${className}`}
    >
      {(eyebrow || title) && (
        <div>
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
        </div>
      )}

      <div className="grid grid-cols-1 items-center gap-3 md:grid-cols-[1fr_auto_1fr]">
        {renderPanel(sourceTitle, leftItems, checkedLeft, setCheckedLeft)}

        <div className="flex flex-row items-center justify-center gap-2 md:flex-col">
          <button
            type="button"
            disabled={checkedLeft.length === 0}
            aria-label="移至右侧"
            onClick={moveRight}
            className="grid h-10 w-10 forma-action cursor-pointer place-items-center rounded-full bg-accent text-accent-fg hover:opacity-90 disabled:cursor-not-allowed disabled:bg-surface-2 disabled:text-ink-3"
          >
            →
          </button>
          <button
            type="button"
            disabled={checkedRight.length === 0}
            aria-label="移回左侧"
            onClick={moveLeft}
            className="grid h-10 w-10 forma-action cursor-pointer place-items-center rounded-full bg-accent text-accent-fg hover:opacity-90 disabled:cursor-not-allowed disabled:bg-surface-2 disabled:text-ink-3"
          >
            ←
          </button>
        </div>

        {renderPanel(targetTitle, rightItems, checkedRight, setCheckedRight)}
      </div>
    </div>
  );
}
