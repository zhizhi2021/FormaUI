import { useState, type MouseEvent, type ReactNode } from "react";

export interface TicketPassCardProps {
  tag?: string;
  badge?: string;
  title: string;
  subtitle?: string;
  code: string;
  checked?: boolean;
  defaultChecked?: boolean;
  onToggle?: (next: boolean) => void;
  checkedLabel?: string;
  uncheckedLabel?: string;
  footer?: ReactNode;
  className?: string;
}

const BAR_WIDTHS = [2, 4, 2, 5, 2, 3, 6, 2, 4, 2, 5, 3];

export function TicketPassCard({
  tag = "Pass",
  badge,
  title,
  subtitle,
  code,
  checked: controlledChecked,
  defaultChecked = false,
  onToggle,
  checkedLabel = "已核销",
  uncheckedLabel = "点击核销",
  footer,
  className = "",
}: TicketPassCardProps) {
  const [internalChecked, setInternalChecked] = useState(defaultChecked);
  const isControlled = controlledChecked !== undefined;
  const isChecked = isControlled ? controlledChecked : internalChecked;

  const toggle = () => {
    const next = !isChecked;
    if (!isControlled) setInternalChecked(next);
    onToggle?.(next);
  };

  const handleArticleClick = (e: MouseEvent<HTMLElement>) => {
    const target = e.target as HTMLElement | null;
    if (target?.closest("a, button, input, select, textarea")) return;
    toggle();
  };

  return (
    <article
      onClick={handleArticleClick}
      className={`forma-lift grid w-full cursor-pointer grid-cols-1 overflow-hidden rounded-card-xl bg-surface text-left md:grid-cols-[1fr_24px_176px] ${className}`}
    >
      <div className="flex flex-col justify-between gap-6 p-7">
        <div className="flex items-center justify-between gap-3">
          <span className="font-mono text-[10px] tracking-widest text-ink-3 uppercase">
            {tag}
          </span>
          <div className="flex items-center gap-2">
            {isChecked && (
              <span className="forma-spring-pop rounded-full bg-ok-soft px-2.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-ok uppercase">
                Verified
              </span>
            )}
            {badge && (
              <span className="rounded-full bg-surface-2 px-3 py-1 text-[11px] font-semibold text-ink">
                {badge}
              </span>
            )}
          </div>
        </div>
        <div>
          <h3 className="text-[22px] font-semibold tracking-tight text-ink">
            {title}
          </h3>
          {subtitle && (
            <p className="mt-1 text-[13px] text-ink-2">{subtitle}</p>
          )}
          {footer}
        </div>
      </div>

      <div
        aria-hidden="true"
        className={[
          "relative hidden items-center justify-center md:flex",
          "before:absolute before:-top-3 before:h-6 before:w-6 before:rounded-full before:bg-bg motion-safe:before:transition-colors motion-safe:before:duration-350 motion-safe:before:ease-atelier",
          "after:absolute after:-bottom-3 after:h-6 after:w-6 after:rounded-full after:bg-bg motion-safe:after:transition-colors motion-safe:after:duration-350 motion-safe:after:ease-atelier",
        ].join(" ")}
      >
        <div className="h-[calc(100%-36px)] border-l-[1.5px] border-dashed border-surface-3" />
      </div>

      <div className="flex flex-row items-center justify-between gap-4 border-t border-dashed border-surface-3 px-7 py-5 md:flex-col md:border-t-0 md:px-5 md:py-6 md:text-center">
        <span className="font-mono text-[10px] tracking-widest text-ink-3 uppercase tabular-nums">
          {code}
        </span>

        <div className="hidden h-9 items-stretch gap-[3px] md:flex" aria-hidden="true">
          {BAR_WIDTHS.map((w, idx) => (
            <i
              key={idx}
              style={{ width: w }}
              className="block rounded-[2px] bg-ink opacity-85"
            />
          ))}
        </div>

        <button
          type="button"
          aria-pressed={isChecked}
          onClick={toggle}
          className={[
            "inline-flex forma-action cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11px] font-semibold",
            "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
            isChecked
              ? "bg-accent text-accent-fg"
              : "bg-surface-2 text-ink hover:bg-surface-3",
          ].join(" ")}
        >
          {isChecked && (
            <svg
              width="11"
              height="11"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="forma-spring-pop"
            >
              <path className="forma-check-draw" d="M20 6L9 17l-5-5" />
            </svg>
          )}
          <span>{isChecked ? checkedLabel : uncheckedLabel}</span>
        </button>
      </div>
    </article>
  );
}
