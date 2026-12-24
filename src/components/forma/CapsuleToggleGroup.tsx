export interface CapsuleToggleOption {
  value: string;
  label: string;
  count?: number;
  disabled?: boolean;
}

export interface CapsuleToggleGroupProps {
  label?: string;
  options: CapsuleToggleOption[];
  values: string[];
  onChange: (next: string[]) => void;
  tone?: "accent" | "ink";
  maxSelected?: number;
  showSelectAll?: boolean;
  className?: string;
}

export function CapsuleToggleGroup({
  label,
  options,
  values,
  onChange,
  tone = "accent",
  maxSelected,
  showSelectAll = false,
  className = "",
}: CapsuleToggleGroupProps) {
  const selectable = options.filter((o) => !o.disabled);
  const allSelected =
    selectable.length > 0 &&
    selectable.every((o) => values.includes(o.value));

  const toggle = (val: string) => {
    if (values.includes(val)) {
      onChange(values.filter((v) => v !== val));
      return;
    }
    if (maxSelected !== undefined && values.length >= maxSelected) return;
    onChange([...values, val]);
  };

  const handleToggleAll = () => {
    if (allSelected || values.length > 0) {
      onChange([]);
      return;
    }
    const next = selectable
      .slice(0, maxSelected ?? selectable.length)
      .map((o) => o.value);
    onChange(next);
  };

  const activeClass =
    tone === "ink"
      ? "bg-ink text-surface"
      : "bg-accent text-accent-fg";

  return (
    <div className={`space-y-3 ${className}`}>
      {(label || showSelectAll) && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {label && (
              <span className="text-xs font-semibold tracking-tight text-ink">
                {label}
              </span>
            )}
            <span className="rounded-full bg-surface-2 px-2 py-0.5 font-mono text-[10px] font-medium text-ink-2 tabular-nums">
              {values.length}
              {maxSelected !== undefined ? ` / ${maxSelected}` : ""}
            </span>
          </div>

          {showSelectAll && (
            <button
              type="button"
              onClick={handleToggleAll}
              className="forma-action cursor-pointer rounded-full bg-bg px-2.5 py-1 text-[11px] font-medium text-ink-2 hover:bg-surface-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              {values.length > 0 ? "清空" : "全选"}
            </button>
          )}
        </div>
      )}

      <div
        role="group"
        aria-label={label ?? "多选胶囊组"}
        className="flex flex-wrap gap-2"
      >
        {options.map((opt) => {
          const active = values.includes(opt.value);
          const lockedOut =
            !active &&
            maxSelected !== undefined &&
            values.length >= maxSelected;
          const isDisabled = opt.disabled || lockedOut;

          return (
            <button
              key={opt.value}
              type="button"
              aria-pressed={active}
              disabled={isDisabled}
              onClick={() => toggle(opt.value)}
              className={[
                "inline-flex forma-action cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-45",
                active
                  ? activeClass
                  : "bg-surface-2 text-ink-2 hover:bg-surface-3 hover:text-ink",
              ].join(" ")}
            >
              {active && (
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M20 6L9 17l-5-5" className="forma-check-draw" />
                </svg>
              )}
              <span>{opt.label}</span>
              {opt.count !== undefined && (
                <span
                  className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] leading-none tabular-nums ${
                    active
                      ? "bg-current/16 text-current"
                      : "bg-surface text-ink-3"
                  }`}
                >
                  {opt.count}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
