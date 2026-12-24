import { useState } from "react";
import { PillButton } from "./PillButton";
import { StatusBadge } from "./StatusBadge";

export interface GiftMilestoneItem {
  id: string;
  points: number;
  title: string;
  perks: string[];
}

export type GiftPackTone = "violet" | "gold" | "promo" | "mint" | "accent";

export interface SculptedGiftPackCardProps {
  eyebrow?: string;
  title?: string;
  tone?: GiftPackTone;
  currentPoints: number;
  milestones: GiftMilestoneItem[];
  claimedIds?: string[];
  defaultClaimedIds?: string[];
  onClaim?: (milestone: GiftMilestoneItem) => void;
  className?: string;
}

const GIFT_TONE: Record<
  GiftPackTone,
  { bar: string; ring: string; unlocked: string; pill: string; cta: string }
> = {
  violet: {
    bar: "bg-violet",
    ring: "ring-violet",
    unlocked: "bg-violet text-violet-fg",
    pill: "bg-violet-soft text-violet",
    cta: "bg-violet text-violet-fg focus-visible:outline-violet",
  },
  gold: {
    bar: "bg-gold",
    ring: "ring-gold",
    unlocked: "bg-gold text-gold-fg",
    pill: "bg-gold-soft text-warn",
    cta: "bg-gold text-gold-fg focus-visible:outline-gold",
  },
  promo: {
    bar: "bg-promo",
    ring: "ring-promo",
    unlocked: "bg-promo text-promo-fg",
    pill: "bg-promo-soft text-promo",
    cta: "bg-promo text-promo-fg focus-visible:outline-promo",
  },
  mint: {
    bar: "bg-mint",
    ring: "ring-mint",
    unlocked: "bg-mint text-mint-fg",
    pill: "bg-mint-soft text-mint",
    cta: "bg-mint text-mint-fg focus-visible:outline-mint",
  },
  accent: {
    bar: "bg-accent",
    ring: "ring-accent",
    unlocked: "bg-accent text-accent-fg",
    pill: "bg-accent/12 text-accent",
    cta: "bg-accent text-accent-fg focus-visible:outline-accent",
  },
};

export function SculptedGiftPackCard({
  eyebrow = "Milestone Gifts",
  title = "成长积分里程碑礼盒",
  tone = "violet",
  currentPoints,
  milestones,
  claimedIds: controlledClaimed,
  defaultClaimedIds = [],
  onClaim,
  className = "",
}: SculptedGiftPackCardProps) {
  const [internalClaimed, setInternalClaimed] =
    useState<string[]>(defaultClaimedIds);
  const [selectedId, setSelectedId] = useState<string>(
    milestones[1]?.id ?? milestones[0]?.id ?? ""
  );

  const claimed =
    controlledClaimed !== undefined ? controlledClaimed : internalClaimed;
  const maxPoints = Math.max(...milestones.map((m) => m.points), 1);
  const progressPct = Math.min(
    100,
    Math.round((currentPoints / maxPoints) * 100)
  );

  const active =
    milestones.find((m) => m.id === selectedId) ?? milestones[0];
  const isUnlocked = active ? currentPoints >= active.points : false;
  const isClaimed = active ? claimed.includes(active.id) : false;
  const palette = GIFT_TONE[tone];

  const handleClaim = () => {
    if (!active || !isUnlocked || isClaimed) return;
    if (controlledClaimed === undefined) {
      setInternalClaimed((prev) => [...prev, active.id]);
    }
    onClaim?.(active);
  };

  return (
    <section
      className={`min-w-0 rounded-card-xl bg-surface p-6 transition-colors duration-300 ease-atelier sm:p-7 ${className}`}
    >
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="block font-mono text-[10px] font-semibold tracking-widest text-ink-3 uppercase">
            {eyebrow}
          </span>
          <h3 className="mt-1 text-lg font-semibold tracking-tight text-ink sm:text-xl">
            {title}
          </h3>
        </div>
        <span
          className={`inline-flex items-center rounded-full px-3 py-1 font-mono text-xs font-semibold tabular-nums ${palette.pill}`}
        >
          当前积分 · {currentPoints.toLocaleString("zh-CN")}
        </span>
      </div>

      {/* Milestone Progress Track */}
      <div className="mb-4 h-1.5 w-full overflow-hidden rounded-full bg-surface-2">
        <div
          style={{ width: `${progressPct}%` }}
          className={`h-full rounded-full motion-safe:transition-[width] motion-safe:duration-400 motion-safe:ease-out-expo ${palette.bar}`}
        />
      </div>

      {/* Milestone Gift Nodes */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {milestones.map((item) => {
          const unlocked = currentPoints >= item.points;
          const done = claimed.includes(item.id);
          const isSelected = active?.id === item.id;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedId(item.id)}
              className={[
                "forma-action flex min-w-0 cursor-pointer flex-col items-start gap-2 rounded-[20px] p-4 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                isSelected
                  ? `bg-surface-2/70 ring-1.5 ${palette.ring}`
                  : "bg-bg hover:bg-surface-2/70",
              ].join(" ")}
            >
              <div className="flex w-full items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold text-ink tabular-nums">
                  {item.points} 分
                </span>
                <span
                  className={[
                    "grid h-6 w-6 place-items-center rounded-full text-[11px] font-bold",
                    done
                      ? "forma-spring-pop bg-ok text-accent-fg"
                      : unlocked
                        ? palette.unlocked
                        : "bg-surface text-ink-3",
                  ].join(" ")}
                >
                  {done ? "✓" : unlocked ? "礼" : "锁"}
                </span>
              </div>
              <span className="truncate text-xs font-semibold text-ink">
                {item.title}
              </span>
            </button>
          );
        })}
      </div>

      {/* Selected Gift Pack Detail Tray */}
      {active && (
        <div
          key={active.id}
          className="forma-panel-in mt-5 flex flex-col justify-between gap-4 rounded-[24px] bg-bg p-5 sm:flex-row sm:items-center"
        >
          <div className="min-w-0 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-semibold text-ink">
                {active.title}
              </span>
              <StatusBadge
                tone={isClaimed ? "ok" : isUnlocked ? "accent" : "neutral"}
                size="sm"
              >
                {isClaimed
                  ? "已拆封入账"
                  : isUnlocked
                    ? "可立即开启"
                    : `还差 ${active.points - currentPoints} 积分`}
              </StatusBadge>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {active.perks.map((perk) => (
                <span
                  key={perk}
                  className="rounded-full bg-surface px-3 py-1 text-xs font-medium text-ink-2"
                >
                  {perk}
                </span>
              ))}
            </div>
          </div>

          {isClaimed || !isUnlocked ? (
            <PillButton size="sm" variant="secondary" disabled>
              {isClaimed ? "已领取" : "暂未解锁"}
            </PillButton>
          ) : (
            <button
              type="button"
              onClick={handleClaim}
              className={`forma-action inline-flex h-8 shrink-0 cursor-pointer items-center justify-center rounded-full px-4 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 ${palette.cta}`}
            >
              开启礼盒
            </button>
          )}
        </div>
      )}
    </section>
  );
}
