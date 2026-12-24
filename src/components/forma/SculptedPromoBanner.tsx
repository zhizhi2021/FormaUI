import { useEffect, useState } from "react";

export type PromoBannerVariant =
  | "promo"
  | "gold"
  | "violet"
  | "mint"
  | "accent"
  | "surface";

export interface SculptedPromoBannerProps {
  badge?: string;
  title: string;
  description?: string;
  perks?: string[];
  ctaLabel?: string;
  /** Remaining duration in seconds for the live countdown pill group. */
  countdownSeconds?: number;
  variant?: PromoBannerVariant;
  dismissible?: boolean;
  onAction?: () => void;
  onDismiss?: () => void;
  className?: string;
}

const ACCENT_MAP: Record<
  PromoBannerVariant,
  {
    bar: string;
    badge: string;
    digit: string;
    cta: string;
  }
> = {
  promo: {
    bar: "bg-promo",
    badge: "bg-promo-soft text-promo",
    digit: "text-promo",
    cta: "bg-promo text-promo-fg focus-visible:outline-promo",
  },
  gold: {
    bar: "bg-gold",
    badge: "bg-gold-soft text-gold",
    digit: "text-gold",
    cta: "bg-gold text-gold-fg focus-visible:outline-gold",
  },
  violet: {
    bar: "bg-violet",
    badge: "bg-violet-soft text-violet",
    digit: "text-violet",
    cta: "bg-violet text-violet-fg focus-visible:outline-violet",
  },
  mint: {
    bar: "bg-mint",
    badge: "bg-mint-soft text-mint",
    digit: "text-mint",
    cta: "bg-mint text-mint-fg focus-visible:outline-mint",
  },
  accent: {
    bar: "bg-accent",
    badge: "bg-accent/12 text-accent",
    digit: "text-accent",
    cta: "bg-accent text-accent-fg focus-visible:outline-accent",
  },
  surface: {
    bar: "bg-ink",
    badge: "bg-surface-2 text-ink",
    digit: "text-ink",
    cta: "bg-ink text-surface focus-visible:outline-ink",
  },
};

function splitSeconds(total: number) {
  const safe = Math.max(0, total);
  const days = Math.floor(safe / 86400);
  const hours = Math.floor((safe % 86400) / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  return [
    { label: "天", value: String(days).padStart(2, "0") },
    { label: "时", value: String(hours).padStart(2, "0") },
    { label: "分", value: String(minutes).padStart(2, "0") },
    { label: "秒", value: String(seconds).padStart(2, "0") },
  ];
}

export function SculptedPromoBanner({
  badge = "限时活动",
  title,
  description,
  perks = [],
  ctaLabel = "立即参与",
  countdownSeconds = 93420,
  variant = "promo",
  dismissible = false,
  onAction,
  onDismiss,
  className = "",
}: SculptedPromoBannerProps) {
  const [remaining, setRemaining] = useState(countdownSeconds);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    setRemaining(countdownSeconds);
  }, [countdownSeconds]);

  useEffect(() => {
    if (remaining <= 0) return;
    const timer = window.setInterval(() => {
      setRemaining((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [remaining > 0]);

  if (dismissed) return null;

  const palette = ACCENT_MAP[variant];
  const units = splitSeconds(remaining);

  return (
    <section
      className={`relative flex min-w-0 flex-col justify-between gap-5 overflow-hidden rounded-card-xl bg-surface p-6 pl-7 text-ink transition-colors duration-350 ease-atelier lg:flex-row lg:items-center sm:p-7 sm:pl-8 ${className}`}
    >
      {/* Surgical 4px chromatic accent bar */}
      <span
        aria-hidden="true"
        className={`absolute top-5 bottom-5 left-2.5 w-1 rounded-full ${palette.bar}`}
      />

      <div className="min-w-0 space-y-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[10px] font-semibold tracking-widest uppercase ${palette.badge}`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-current" />
            {badge}
          </span>
          {perks.map((perk) => (
            <span
              key={perk}
              className="rounded-full bg-bg px-2.5 py-1 text-[11px] font-medium text-ink-2"
            >
              {perk}
            </span>
          ))}
        </div>

        <h3 className="text-lg font-semibold tracking-tight text-ink sm:text-xl">
          {title}
        </h3>
        {description && (
          <p className="text-xs leading-relaxed text-ink-2 sm:text-sm">
            {description}
          </p>
        )}
      </div>

      {/* Restrained Countdown Capsules & Compact Accent CTA */}
      <div className="flex shrink-0 flex-wrap items-center gap-3">
        <div
          aria-label="活动倒计时"
          className="flex items-center gap-1.5 tabular-nums"
        >
          {units.map((u) => (
            <div
              key={u.label}
              className="flex min-w-[44px] flex-col items-center rounded-[14px] bg-bg px-2 py-2"
            >
              <span
                className={`font-mono text-sm font-semibold leading-none ${palette.digit}`}
              >
                {u.value}
              </span>
              <span className="mt-1 text-[10px] text-ink-3">{u.label}</span>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={onAction}
          className={`forma-action inline-flex h-10 cursor-pointer items-center justify-center rounded-full px-5 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 ${palette.cta}`}
        >
          {ctaLabel} →
        </button>

        {dismissible && (
          <button
            type="button"
            aria-label="关闭活动横幅"
            onClick={() => {
              setDismissed(true);
              onDismiss?.();
            }}
            className="forma-action grid h-8 w-8 cursor-pointer place-items-center rounded-full bg-surface-2 text-xs text-ink-2 hover:bg-surface-3 hover:text-ink"
          >
            ×
          </button>
        )}
      </div>
    </section>
  );
}
