import { useState } from "react";
import { PillButton } from "./PillButton";

export interface CheckInDayItem {
  day: number;
  label: string;
  reward: string;
  bonus?: boolean;
}

export type CheckInTone = "gold" | "promo" | "violet" | "mint" | "accent";

export interface SculptedCheckInStreakProps {
  title?: string;
  eyebrow?: string;
  tone?: CheckInTone;
  days?: CheckInDayItem[];
  completedDays?: number;
  defaultCompletedDays?: number;
  checkedInToday?: boolean;
  defaultCheckedInToday?: boolean;
  onCheckIn?: (day: number, reward: string) => void;
  className?: string;
}

const DEFAULT_DAYS: CheckInDayItem[] = [
  { day: 1, label: "第 1 天", reward: "+10" },
  { day: 2, label: "第 2 天", reward: "+15" },
  { day: 3, label: "第 3 天", reward: "+20" },
  { day: 4, label: "第 4 天", reward: "+25" },
  { day: 5, label: "第 5 天", reward: "+30" },
  { day: 6, label: "第 6 天", reward: "+40" },
  { day: 7, label: "第 7 天", reward: "礼盒", bonus: true },
];

const CHECKIN_TONE: Record<
  CheckInTone,
  {
    bar: string;
    doneTile: string;
    doneIcon: string;
    ring: string;
    bonusIcon: string;
    pill: string;
    cta: string;
  }
> = {
  gold: {
    bar: "bg-gold",
    doneTile: "bg-gold-soft/75 text-ink",
    doneIcon: "bg-gold text-gold-fg",
    ring: "ring-1.5 ring-gold",
    bonusIcon: "bg-gold-soft text-gold",
    pill: "bg-gold-soft text-gold",
    cta: "bg-gold text-gold-fg focus-visible:outline-gold",
  },
  promo: {
    bar: "bg-promo",
    doneTile: "bg-promo-soft/75 text-ink",
    doneIcon: "bg-promo text-promo-fg",
    ring: "ring-1.5 ring-promo",
    bonusIcon: "bg-promo-soft text-promo",
    pill: "bg-promo-soft text-promo",
    cta: "bg-promo text-promo-fg focus-visible:outline-promo",
  },
  violet: {
    bar: "bg-violet",
    doneTile: "bg-violet-soft/75 text-ink",
    doneIcon: "bg-violet text-violet-fg",
    ring: "ring-1.5 ring-violet",
    bonusIcon: "bg-violet-soft text-violet",
    pill: "bg-violet-soft text-violet",
    cta: "bg-violet text-violet-fg focus-visible:outline-violet",
  },
  mint: {
    bar: "bg-mint",
    doneTile: "bg-mint-soft/75 text-ink",
    doneIcon: "bg-mint text-mint-fg",
    ring: "ring-1.5 ring-mint",
    bonusIcon: "bg-mint-soft text-mint",
    pill: "bg-mint-soft text-mint",
    cta: "bg-mint text-mint-fg focus-visible:outline-mint",
  },
  accent: {
    bar: "bg-accent",
    doneTile: "bg-surface-2 text-ink",
    doneIcon: "bg-accent text-accent-fg",
    ring: "ring-1.5 ring-accent",
    bonusIcon: "bg-accent/12 text-accent",
    pill: "bg-accent/12 text-accent",
    cta: "bg-accent text-accent-fg focus-visible:outline-accent",
  },
};

export function SculptedCheckInStreak({
  title = "每日签到领积分",
  eyebrow = "Daily Rewards / Streak",
  tone = "gold",
  days = DEFAULT_DAYS,
  completedDays: controlledCompleted,
  defaultCompletedDays = 3,
  checkedInToday: controlledChecked,
  defaultCheckedInToday = false,
  onCheckIn,
  className = "",
}: SculptedCheckInStreakProps) {
  const [internalCompleted, setInternalCompleted] =
    useState(defaultCompletedDays);
  const [internalChecked, setInternalChecked] = useState(defaultCheckedInToday);

  const count =
    controlledCompleted !== undefined ? controlledCompleted : internalCompleted;
  const isTodayDone =
    controlledChecked !== undefined ? controlledChecked : internalChecked;

  const todayIndex = Math.min(count, days.length - 1);
  const todayItem = days[todayIndex];
  const progressPct = Math.min(100, Math.round((count / days.length) * 100));
  const palette = CHECKIN_TONE[tone];

  const handleCheckIn = () => {
    if (isTodayDone || count >= days.length) return;
    const nextDay = count + 1;
    if (controlledCompleted === undefined) setInternalCompleted(nextDay);
    if (controlledChecked === undefined) setInternalChecked(true);
    onCheckIn?.(nextDay, todayItem?.reward ?? "+10");
  };

  return (
    <section
      className={`min-w-0 rounded-card-xl bg-surface p-6 transition-colors duration-300 ease-atelier sm:p-7 ${className}`}
    >
      <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 space-y-1">
          <span className="block font-mono text-[10px] font-semibold tracking-widest text-ink-3 uppercase">
            {eyebrow}
          </span>
          <div className="flex flex-wrap items-center gap-2.5">
            <h3 className="text-lg font-semibold tracking-tight text-ink sm:text-xl">
              {title}
            </h3>
            <span
              className={`inline-flex items-center rounded-full px-2.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums ${palette.pill}`}
            >
              已连签 {count} / {days.length} 天
            </span>
          </div>
        </div>

        {isTodayDone || count >= days.length ? (
          <PillButton size="sm" variant="secondary" disabled>
            {count >= days.length ? "本周已全勤" : "今日已签到"}
          </PillButton>
        ) : (
          <button
            type="button"
            onClick={handleCheckIn}
            className={`forma-action inline-flex h-8 cursor-pointer items-center justify-center rounded-full px-4 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 ${palette.cta}`}
          >
            今日签到 {todayItem?.reward ?? ""}
          </button>
        )}
      </div>

      {/* Linear pure-flat progress bar */}
      <div className="mb-5 h-1.5 w-full overflow-hidden rounded-full bg-surface-2">
        <div
          style={{ width: `${progressPct}%` }}
          className={`h-full rounded-full motion-safe:transition-[width] motion-safe:duration-400 motion-safe:ease-out-expo ${palette.bar}`}
        />
      </div>

      {/* 7-day sculpted pill tiles */}
      <div className="grid grid-cols-4 gap-2 sm:grid-cols-7 sm:gap-2.5">
        {days.map((item, idx) => {
          const done = idx < count;
          const isCurrent = idx === count && !isTodayDone;

          return (
            <div
              key={item.day}
              className={[
                "flex min-w-0 flex-col items-center justify-between gap-2 rounded-[20px] px-2 py-3.5 text-center motion-safe:transition-[background-color,color,transform] motion-safe:duration-250 motion-safe:ease-spring",
                done
                  ? palette.doneTile
                  : isCurrent
                    ? `bg-bg text-ink ${palette.ring}`
                    : "bg-bg text-ink-2",
              ].join(" ")}
            >
              <span className="font-mono text-[10px] font-semibold text-ink-3">
                D{item.day}
              </span>

              <span
                aria-hidden="true"
                className={[
                  "grid h-8 w-8 place-items-center rounded-full",
                  done
                    ? `forma-spring-pop ${palette.doneIcon}`
                    : item.bonus
                      ? palette.bonusIcon
                      : "bg-surface text-ink-2",
                ].join(" ")}
              >
                {done ? (
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M20 6L9 17l-5-5" />
                  </svg>
                ) : item.bonus ? (
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect x="3" y="8" width="18" height="4" rx="1" />
                    <path d="M12 8v13M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7" />
                    <path d="M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5" />
                  </svg>
                ) : (
                  <span className="h-2 w-2 rounded-full bg-current opacity-60" />
                )}
              </span>

              <span className="font-mono text-xs font-semibold tabular-nums">
                {item.reward}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
