import { useState, type ReactNode } from "react";
import type { StatusTone } from "./StatusBadge";

export interface FlatAlertBannerProps {
  tone?: StatusTone;
  emphasis?: "surface" | "soft";
  badgeLabel?: string;
  title: string;
  description?: string;
  action?: ReactNode;
  dismissible?: boolean;
  open?: boolean;
  onDismiss?: () => void;
  className?: string;
}

const DEFAULT_BADGE: Record<StatusTone, string> = {
  neutral: "提示",
  accent: "更新",
  ok: "正常",
  warn: "注意",
  danger: "警告",
};

const PILL_CLASSES: Record<StatusTone, string> = {
  neutral: "bg-surface-2 text-ink",
  accent: "bg-accent text-accent-fg",
  ok: "bg-ok-soft text-ok",
  warn: "bg-warn-soft text-warn",
  danger: "bg-danger-soft text-danger",
};

const DOT_CLASSES: Record<StatusTone, string> = {
  neutral: "bg-ink-2",
  accent: "bg-accent-fg",
  ok: "bg-ok",
  warn: "bg-warn",
  danger: "bg-danger",
};

const SOFT_SURFACE_CLASSES: Record<StatusTone, string> = {
  neutral: "bg-surface-2 text-ink",
  accent: "bg-surface-2 text-ink",
  ok: "bg-ok-soft text-ink",
  warn: "bg-warn-soft text-ink",
  danger: "bg-danger-soft text-ink",
};

const SOFT_DOT_CLASSES: Record<StatusTone, string> = {
  neutral: "bg-ink-2",
  accent: "bg-accent",
  ok: "bg-ok",
  warn: "bg-warn",
  danger: "bg-danger",
};

export function FlatAlertBanner({
  tone = "neutral",
  emphasis = "surface",
  badgeLabel,
  title,
  description,
  action,
  dismissible = false,
  open: controlledOpen,
  onDismiss,
  className = "",
}: FlatAlertBannerProps) {
  const [internalOpen, setInternalOpen] = useState(true);
  const isControlled = controlledOpen !== undefined;
  const isOpen = isControlled ? controlledOpen : internalOpen;

  const handleDismiss = () => {
    if (!isControlled) setInternalOpen(false);
    onDismiss?.();
  };

  const label = badgeLabel ?? DEFAULT_BADGE[tone];
  const isSoft = emphasis === "soft";

  return (
    <div
      className={[
        "grid motion-safe:transition-[grid-template-rows,opacity] motion-safe:duration-300 motion-safe:ease-atelier",
        isOpen
          ? "grid-rows-[1fr] opacity-100"
          : "pointer-events-none grid-rows-[0fr] opacity-0",
        className,
      ].join(" ")}
      aria-hidden={!isOpen || undefined}
    >
      <div className="overflow-hidden">
        <div
          role={tone === "danger" ? "alert" : "status"}
          className={[
            isOpen ? "forma-pop-in" : "",
            "flex flex-wrap items-center gap-x-3 gap-y-2.5 rounded-card-lg px-4 py-3 motion-safe:transition-colors motion-safe:duration-350 motion-safe:ease-atelier sm:flex-nowrap",
            isSoft ? SOFT_SURFACE_CLASSES[tone] : "bg-surface text-ink",
          ].join(" ")}
        >
          {isSoft ? (
            <span
              aria-hidden="true"
              className={`order-1 ml-1 h-2 w-2 shrink-0 rounded-full sm:order-none ${SOFT_DOT_CLASSES[tone]}`}
            />
          ) : (
            <span
              className={`order-1 inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold whitespace-nowrap sm:order-none ${PILL_CLASSES[tone]}`}
            >
              <span
                aria-hidden="true"
                className={`h-1.5 w-1.5 rounded-full ${DOT_CLASSES[tone]}`}
              />
              <span>{label}</span>
            </span>
          )}

          <div className="order-3 min-w-0 basis-full sm:order-none sm:flex-1 sm:basis-auto">
            <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
              <span className="text-[13px] font-semibold tracking-tight text-ink">
                {title}
              </span>
              {description && (
                <span className="text-xs leading-relaxed text-ink-2">
                  {description}
                </span>
              )}
            </div>
          </div>

          {action && (
            <div className="order-4 shrink-0 sm:order-none">{action}</div>
          )}

          {dismissible && (
            <button
              type="button"
              aria-label="关闭横幅提示"
              onClick={handleDismiss}
              tabIndex={isOpen ? 0 : -1}
              className={[
                "order-2 ml-auto grid h-7 w-7 shrink-0 forma-action cursor-pointer place-items-center rounded-full text-ink-3 hover:text-ink sm:order-none sm:ml-0",
                "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                isSoft ? "hover:bg-surface/60" : "bg-bg hover:bg-surface-2",
              ].join(" ")}
            >
              <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
