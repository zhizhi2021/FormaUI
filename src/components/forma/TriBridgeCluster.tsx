import { useState } from "react";

export interface TriBridgeItem {
  id: string;
  tag: string;
  title: string;
  metric: string;
  description: string;
}

export interface TriBridgeClusterProps {
  items: [TriBridgeItem, TriBridgeItem, TriBridgeItem];
  activeId?: string;
  defaultActiveId?: string;
  onChange?: (id: string) => void;
  className?: string;
}

export function TriBridgeCluster({
  items,
  activeId: controlledActiveId,
  defaultActiveId,
  onChange,
  className = "",
}: TriBridgeClusterProps) {
  const [internalId, setInternalId] = useState(
    defaultActiveId ?? items[1].id
  );
  const isControlled = controlledActiveId !== undefined;
  const currentId = isControlled ? controlledActiveId : internalId;

  const select = (id: string) => {
    if (!isControlled) setInternalId(id);
    onChange?.(id);
  };

  return (
    <div
      className={`grid min-w-0 grid-cols-1 gap-2 rounded-card-xl bg-surface p-2 motion-safe:transition-colors motion-safe:duration-350 motion-safe:ease-atelier md:grid-cols-3 ${className}`}
      role="group"
      aria-label="三联同心分舱模块"
    >
      {items.map((item) => {
        const isActive = item.id === currentId;
        return (
          <button
            key={item.id}
            type="button"
            aria-pressed={isActive}
            onClick={() => select(item.id)}
            className={[
              "flex min-h-[160px] min-w-0 cursor-pointer flex-col justify-between rounded-[26px] p-5 text-left sm:p-6",
              "motion-safe:transition-[background-color,color,transform,translate,scale,rotate] motion-safe:duration-300 motion-safe:ease-spring motion-safe:hover:-translate-y-0.5 motion-safe:active:scale-[0.98] focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
              isActive
                ? "bg-accent text-accent-fg"
                : "bg-bg text-ink hover:bg-surface-2/80",
            ].join(" ")}
          >
            <div className="flex items-center justify-between gap-2">
              <span
                className={`font-mono text-[10px] tracking-widest uppercase ${
                  isActive ? "opacity-75" : "text-ink-3"
                }`}
              >
                {item.tag}
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold tabular-nums ${
                  isActive
                    ? "bg-accent-fg/18 text-accent-fg"
                    : "bg-surface text-ink-2"
                }`}
              >
                {item.metric}
              </span>
            </div>

            <div>
              <h3 className="text-lg font-semibold tracking-tight">
                {item.title}
              </h3>
              <p
                className={`mt-1 text-xs leading-relaxed ${
                  isActive ? "opacity-80" : "text-ink-2"
                }`}
              >
                {item.description}
              </p>
            </div>
          </button>
        );
      })}
    </div>
  );
}
