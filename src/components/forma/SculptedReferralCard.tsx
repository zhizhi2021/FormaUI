import { useState } from "react";
import { PillButton } from "./PillButton";
import { SculptedAvatarStack, type FlatAvatarItem } from "./SculptedAvatarStack";

export type ReferralTone = "mint" | "violet" | "promo" | "gold" | "accent";

export interface SculptedReferralCardProps {
  eyebrow?: string;
  title?: string;
  description?: string;
  tone?: ReferralTone;
  inviteCode: string;
  inviteUrl: string;
  invitedCount: number;
  earnedReward: string;
  pendingReward?: string;
  recentInvitees?: FlatAvatarItem[];
  onCopyCode?: (code: string) => void;
  onCopyLink?: (url: string) => void;
  onShare?: () => void;
  className?: string;
}

const STEPS = [
  { num: "01", label: "分享专属链接" },
  { num: "02", label: "好友注册体验" },
  { num: "03", label: "双方自动到账" },
];

const REFERRAL_TONE: Record<
  ReferralTone,
  { amount: string; pill: string; step: string; cta: string }
> = {
  mint: {
    amount: "text-mint",
    pill: "bg-mint-soft text-mint",
    step: "text-mint",
    cta: "bg-mint text-mint-fg focus-visible:outline-mint",
  },
  violet: {
    amount: "text-violet",
    pill: "bg-violet-soft text-violet",
    step: "text-violet",
    cta: "bg-violet text-violet-fg focus-visible:outline-violet",
  },
  promo: {
    amount: "text-promo",
    pill: "bg-promo-soft text-promo",
    step: "text-promo",
    cta: "bg-promo text-promo-fg focus-visible:outline-promo",
  },
  gold: {
    amount: "text-gold",
    pill: "bg-gold-soft text-gold",
    step: "text-gold",
    cta: "bg-gold text-gold-fg focus-visible:outline-gold",
  },
  accent: {
    amount: "text-accent",
    pill: "bg-accent/12 text-accent",
    step: "text-accent",
    cta: "bg-accent text-accent-fg focus-visible:outline-accent",
  },
};

export function SculptedReferralCard({
  eyebrow = "Referral / Growth",
  title = "邀请好友，双方各得 ¥50 算力礼金",
  description = "每成功邀请 1 位团队成员完成首次激活，返佣奖励即时发放至双方账户，上不封顶。",
  tone = "mint",
  inviteCode,
  inviteUrl,
  invitedCount,
  earnedReward,
  pendingReward = "¥ 100",
  recentInvitees = [],
  onCopyCode,
  onCopyLink,
  onShare,
  className = "",
}: SculptedReferralCardProps) {
  const [copiedKey, setCopiedKey] = useState<"code" | "url" | null>(null);
  const palette = REFERRAL_TONE[tone];

  const copyText = (kind: "code" | "url", text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedKey(kind);
    if (kind === "code") onCopyCode?.(text);
    else onCopyLink?.(text);
    window.setTimeout(() => setCopiedKey(null), 1600);
  };

  return (
    <div
      className={`grid min-w-0 grid-cols-1 gap-2 rounded-card-xl bg-surface p-2 transition-colors duration-350 ease-atelier lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] ${className}`}
    >
      {/* Left Invite & Funnel Chamber */}
      <div className="flex min-w-0 flex-col justify-between gap-5 rounded-[26px] p-5 text-ink sm:p-6">
        <div className="space-y-2">
          <span className="block font-mono text-[10px] font-semibold tracking-widest text-ink-3 uppercase">
            {eyebrow}
          </span>
          <h3 className="text-xl font-semibold tracking-tight sm:text-2xl">
            {title}
          </h3>
          <p className="text-xs leading-relaxed text-ink-2 sm:text-sm">
            {description}
          </p>
        </div>

        {/* 3-Step Referral Funnel */}
        <div className="grid grid-cols-3 gap-2">
          {STEPS.map((step) => (
            <div
              key={step.num}
              className="rounded-[18px] bg-bg px-3 py-2.5 text-left"
            >
              <span className={`block font-mono text-[10px] font-semibold ${palette.step}`}>
                STEP {step.num}
              </span>
              <span className="mt-0.5 block text-xs font-semibold text-ink">
                {step.label}
              </span>
            </div>
          ))}
        </div>

        {/* Invite Link & Code Copy Tray */}
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="flex min-w-0 flex-1 items-center justify-between gap-2 rounded-full bg-bg py-1.5 pr-1.5 pl-4">
            <span className="truncate font-mono text-xs text-ink-2">
              {inviteUrl}
            </span>
            <PillButton
              size="sm"
              variant="secondary"
              onClick={() => copyText("url", inviteUrl)}
            >
              {copiedKey === "url" ? "✓ 已复制" : "复制链接"}
            </PillButton>
          </div>

          <button
            type="button"
            onClick={() => copyText("code", inviteCode)}
            className="forma-action inline-flex h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full bg-surface-2 px-4 font-mono text-xs font-semibold text-ink hover:bg-surface-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <span className="text-ink-3">码</span>
            <span>{inviteCode}</span>
            <span className={palette.step}>
              {copiedKey === "code" ? "✓" : "复制"}
            </span>
          </button>
        </div>
      </div>

      {/* Right Restrained Performance Chamber (concentric 26px radius) */}
      <div className="flex min-w-0 flex-col justify-between gap-6 rounded-[26px] bg-bg p-5 text-ink sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="font-mono text-[10px] font-semibold tracking-widest text-ink-3 uppercase">
              My Referral Earnings
            </span>
            <div
              className={`mt-2 text-4xl font-semibold tracking-tight tabular-nums ${palette.amount}`}
            >
              {earnedReward}
            </div>
            <p className="mt-1 text-xs text-ink-2">
              累计已发放返佣 · 待结算 {pendingReward}
            </p>
          </div>
          <span
            className={`rounded-full px-3 py-1 font-mono text-xs font-semibold tabular-nums ${palette.pill}`}
          >
            {invitedCount} 位好友
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-surface-2 pt-4">
          {recentInvitees.length > 0 ? (
            <SculptedAvatarStack items={recentInvitees} size="sm" max={4} />
          ) : (
            <span className="text-xs text-ink-2">邀请首位好友即可解锁返佣</span>
          )}

          <button
            type="button"
            onClick={onShare ?? (() => copyText("url", inviteUrl))}
            className={`forma-action inline-flex h-9 cursor-pointer items-center justify-center rounded-full px-4 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 ${palette.cta}`}
          >
            生成推广海报 ↗
          </button>
        </div>
      </div>
    </div>
  );
}
