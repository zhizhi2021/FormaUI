import { useState } from "react";
import { PillButton } from "./PillButton";
import { StatusBadge } from "./StatusBadge";

export type CouponTone =
  | "promo"
  | "gold"
  | "violet"
  | "mint"
  | "accent"
  | "ok"
  | "warn"
  | "ink";

export interface SculptedCouponCardProps {
  title: string;
  subtitle?: string;
  value: string;
  unit?: string;
  threshold?: string;
  code: string;
  expiresAt?: string;
  badge?: string;
  tone?: CouponTone;
  claimed?: boolean;
  defaultClaimed?: boolean;
  disabled?: boolean;
  onClaim?: (code: string) => void;
  onCopy?: (code: string) => void;
  className?: string;
}

const STUB_TONE: Record<CouponTone, string> = {
  promo: "bg-promo-soft text-promo",
  gold: "bg-gold-soft text-gold",
  violet: "bg-violet-soft text-violet",
  mint: "bg-mint-soft text-mint",
  accent: "bg-surface-2 text-accent",
  ok: "bg-ok-soft text-ok",
  warn: "bg-warn-soft text-warn",
  ink: "bg-surface-2 text-ink",
};

export function SculptedCouponCard({
  title,
  subtitle,
  value,
  unit = "¥",
  threshold,
  code,
  expiresAt,
  badge,
  tone = "accent",
  claimed: controlledClaimed,
  defaultClaimed = false,
  disabled = false,
  onClaim,
  onCopy,
  className = "",
}: SculptedCouponCardProps) {
  const [internalClaimed, setInternalClaimed] = useState(defaultClaimed);
  const [copied, setCopied] = useState(false);

  const isClaimed =
    controlledClaimed !== undefined ? controlledClaimed : internalClaimed;

  const handleAction = () => {
    if (disabled) return;
    if (!isClaimed) {
      if (controlledClaimed === undefined) setInternalClaimed(true);
      onClaim?.(code);
      return;
    }
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopied(true);
    onCopy?.(code);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div
      className={[
        "relative flex min-w-0 flex-col overflow-hidden rounded-card-lg bg-surface transition-colors duration-300 ease-atelier sm:flex-row",
        disabled ? "opacity-55" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {/* Left Value Stub */}
      <div
        className={[
          "relative flex shrink-0 flex-col justify-between p-5 sm:w-40 sm:p-6",
          STUB_TONE[tone],
        ].join(" ")}
      >
        <span className="font-mono text-[10px] font-semibold tracking-widest uppercase opacity-80">
          {badge ?? "COUPON"}
        </span>
        <div className="my-2 flex items-baseline gap-0.5 tabular-nums">
          {unit && <span className="text-base font-semibold opacity-90">{unit}</span>}
          <span className="text-4xl font-semibold tracking-tight leading-none">
            {value}
          </span>
        </div>
        <span className="text-[11px] font-medium opacity-85">
          {threshold ?? "无门槛立减"}
        </span>
      </div>

      {/* Perforated Seam + Top/Bottom Cutout Notches (matching canvas --bg) */}
      <div
        aria-hidden="true"
        className="relative hidden w-0 shrink-0 border-l-2 border-dashed border-bg sm:block"
      >
        <span className="absolute -top-3 -left-[13px] h-6 w-6 rounded-full bg-bg" />
        <span className="absolute -bottom-3 -left-[13px] h-6 w-6 rounded-full bg-bg" />
      </div>

      {/* Right Details & Claim Action */}
      <div className="flex min-w-0 flex-1 flex-col justify-between gap-4 p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="truncate text-base font-semibold tracking-tight text-ink">
              {title}
            </h3>
            {subtitle && (
              <p className="mt-1 text-xs leading-relaxed text-ink-2">
                {subtitle}
              </p>
            )}
          </div>
          {isClaimed && !disabled && (
            <StatusBadge
              tone="ok"
              size="sm"
              className="forma-spring-pop shrink-0"
            >
              已领取
            </StatusBadge>
          )}
          {disabled && (
            <StatusBadge tone="neutral" size="sm" className="shrink-0">
              已领完
            </StatusBadge>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-surface-2 pt-3.5">
          <div className="min-w-0 space-y-0.5">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-semibold tracking-wider text-ink">
                {code}
              </span>
            </div>
            {expiresAt && (
              <p className="font-mono text-[10px] text-ink-3">
                有效期至 {expiresAt}
              </p>
            )}
          </div>

          <PillButton
            size="sm"
            variant={isClaimed ? "secondary" : "primary"}
            disabled={disabled}
            onClick={handleAction}
          >
            {disabled
              ? "已失效"
              : isClaimed
                ? copied
                  ? "✓ 已复制券码"
                  : "复制券码"
                : "立即领取"}
          </PillButton>
        </div>
      </div>
    </div>
  );
}
