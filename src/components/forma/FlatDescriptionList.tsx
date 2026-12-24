import type { ReactNode } from "react";

export interface DescriptionEntry {
  label: string;
  value: ReactNode;
  mono?: boolean;
  span?: 1 | 2;
}

export interface FlatDescriptionListProps {
  eyebrow?: string;
  title?: string;
  items: DescriptionEntry[];
  columns?: 1 | 2 | 3;
  className?: string;
}

const COL_CLASSES: Record<1 | 2 | 3, string> = {
  1: "grid-cols-1",
  2: "grid-cols-1 sm:grid-cols-2",
  3: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
};

export function FlatDescriptionList({
  eyebrow,
  title,
  items,
  columns = 2,
  className = "",
}: FlatDescriptionListProps) {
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

      <dl className={`grid gap-2.5 ${COL_CLASSES[columns]}`}>
        {items.map((item) => (
          <div
            key={item.label}
            className={`forma-lift hover:bg-surface-2 rounded-2xl bg-bg px-4 py-3 ${
              item.span === 2 ? "sm:col-span-2" : ""
            }`}
          >
            <dt className="font-mono text-[10px] tracking-wider text-ink-3 uppercase">
              {item.label}
            </dt>
            <dd
              className={`mt-1 text-sm font-semibold text-ink ${
                item.mono ? "font-mono text-xs tabular-nums" : ""
              }`}
            >
              {item.value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
