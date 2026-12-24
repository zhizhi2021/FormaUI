export interface FlatKbdProps {
  keys: string[];
  className?: string;
}

export function FlatKbd({ keys, className = "" }: FlatKbdProps) {
  return (
    <span className={`inline-flex items-center gap-1 ${className}`}>
      {keys.map((key, idx) => (
        <kbd
          key={`${key}-${idx}`}
          className="motion-safe:transition-colors motion-safe:duration-200 motion-safe:ease-snappy group-hover:bg-surface-3 inline-flex min-w-[22px] items-center justify-center rounded-lg border border-surface-3 bg-surface-2 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-ink-2"
        >
          {key}
        </kbd>
      ))}
    </span>
  );
}
