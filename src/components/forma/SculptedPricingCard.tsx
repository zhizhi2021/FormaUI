import { useState, type MouseEvent } from "react";
import { RollingCounter } from "./RollingCounter";

export interface PricingTierItem {
  id: string;
  eyebrow?: string;
  name: string;
  description: string;
  monthlyPrice: number;
  annualPrice: number;
  unit?: string;
  featured?: boolean;
  badge?: string;
  highlight?: string;
  features: string[];
  ctaLabel: string;
}

export interface SculptedPricingCardProps {
  eyebrow?: string;
  title: string;
  annualDiscountLabel?: string;
  tiers: PricingTierItem[];
  defaultBilling?: "monthly" | "annual";
  selectedTierId?: string;
  onSelectTier?: (tier: PricingTierItem, billing: "monthly" | "annual") => void;
  className?: string;
}

export function SculptedPricingCard({
  eyebrow,
  title,
  annualDiscountLabel = "省 20%",
  tiers,
  defaultBilling = "annual",
  selectedTierId,
  onSelectTier,
  className = "",
}: SculptedPricingCardProps) {
  const [billing, setBilling] = useState<"monthly" | "annual">(defaultBilling);
  const [internalSelectedId, setInternalSelectedId] = useState<string>(
    () => tiers.find((t) => t.featured)?.id ?? tiers[0]?.id ?? "",
  );

  const isControlled = selectedTierId !== undefined;
  const activeTierId = isControlled ? selectedTierId : internalSelectedId;

  const selectTier = (tier: PricingTierItem) => {
    if (!isControlled) setInternalSelectedId(tier.id);
    onSelectTier?.(tier, billing);
  };

  const handleCardClick = (e: MouseEvent<HTMLDivElement>, tier: PricingTierItem) => {
    const target = e.target as HTMLElement | null;
    if (target?.closest("button, a, input, select, textarea")) return;
    if (activeTierId !== tier.id) selectTier(tier);
  };

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex flex-wrap items-end justify-between gap-4 px-1">
        <div>
          {eyebrow && (
            <span className="font-mono text-[10px] tracking-widest text-ink-3 uppercase">
              {eyebrow}
            </span>
          )}
          <h3 className="mt-1 text-2xl font-semibold tracking-tight text-ink">
            {title}
          </h3>
          <p className="mt-1 text-xs text-ink-2">
            按年计费自动立减 20%，点击任意方案卡片即可高亮切换。
          </p>
        </div>

        <div
          role="group"
          aria-label="计费周期切换"
          className="inline-flex items-center gap-1 rounded-full bg-surface p-1.5 motion-safe:transition-colors motion-safe:duration-350 motion-safe:ease-atelier"
        >
          <button
            type="button"
            aria-pressed={billing === "monthly"}
            onClick={() => setBilling("monthly")}
            className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold motion-safe:transition-colors motion-safe:duration-200 motion-safe:ease-atelier focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
              billing === "monthly"
                ? "bg-accent text-accent-fg"
                : "text-ink-2 hover:text-ink"
            }`}
          >
            按月
          </button>
          <button
            type="button"
            aria-pressed={billing === "annual"}
            onClick={() => setBilling("annual")}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold motion-safe:transition-colors motion-safe:duration-200 motion-safe:ease-atelier focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
              billing === "annual"
                ? "bg-accent text-accent-fg"
                : "text-ink-2 hover:text-ink"
            }`}
          >
            <span>按年</span>
            {annualDiscountLabel && (
              <span className="rounded-full bg-ok-soft px-2 py-0.5 font-mono text-[10px] font-semibold text-ok">
                {annualDiscountLabel}
              </span>
            )}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3 lg:items-stretch">
        {tiers.map((tier, idx) => {
          const price =
            billing === "annual" ? tier.annualPrice : tier.monthlyPrice;
          const isFeaturedBadge = Boolean(tier.featured && tier.badge);
          const isSelected = activeTierId === tier.id;
          const isLastUnselected = !isSelected && idx === tiers.length - 1;
          const annualSavings =
            billing === "annual" && tier.monthlyPrice > tier.annualPrice
              ? (tier.monthlyPrice - tier.annualPrice) * 12
              : 0;
          const tierEyebrow =
            tier.eyebrow ??
            `${String(idx + 1).padStart(2, "0")} / ${tier.name.toUpperCase()}`;

          return (
            <div
              key={tier.id}
              onClick={(e) => handleCardClick(e, tier)}
              className={[
                "relative flex flex-col justify-between gap-6 overflow-hidden rounded-card-xl p-7",
                "motion-safe:transition-[background-color,color,transform,translate,scale,rotate] motion-safe:duration-350 motion-safe:ease-spring",
                isSelected
                  ? "bg-accent text-accent-fg motion-safe:-translate-y-1"
                  : "cursor-pointer bg-surface text-ink hover:bg-surface-2/40 motion-safe:hover:-translate-y-0.5 motion-safe:active:scale-[0.99]",
              ].join(" ")}
            >
              {/* Pure-flat concentric rings on the active selected monolith */}
              {isSelected && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 overflow-hidden rounded-card-xl"
                >
                  <span className="absolute -right-20 -bottom-24 h-72 w-72 rounded-full border-[22px] border-current/8" />
                  <span className="absolute -top-16 -left-16 h-48 w-48 rounded-full border-[14px] border-current/6" />
                </div>
              )}

              <div className="relative z-10 flex flex-1 flex-col gap-5">
                <div className="flex min-h-[26px] items-center justify-between gap-2">
                  <span
                    className={`rounded-full px-3 py-1 font-mono text-[10px] font-semibold tracking-wider uppercase motion-safe:transition-colors motion-safe:duration-350 motion-safe:ease-atelier ${
                      isSelected
                        ? "bg-accent-fg/14 text-accent-fg"
                        : "bg-bg text-ink-3"
                    }`}
                  >
                    {tierEyebrow}
                  </span>

                  {isFeaturedBadge ? (
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold whitespace-nowrap motion-safe:transition-colors motion-safe:duration-350 motion-safe:ease-atelier ${
                        isSelected
                          ? "bg-accent-fg/18 text-accent-fg"
                          : "bg-accent/12 text-accent"
                      }`}
                    >
                      <span
                        className="relative inline-flex h-1.5 w-1.5 shrink-0"
                        aria-hidden="true"
                      >
                        <span
                          className={`forma-pulse-ring absolute inset-0 rounded-full ${
                            isSelected ? "bg-accent-fg" : "bg-accent"
                          }`}
                        />
                        <span
                          className={`relative inline-flex h-1.5 w-1.5 rounded-full ${
                            isSelected ? "bg-accent-fg" : "bg-accent"
                          }`}
                        />
                      </span>
                      <span>{tier.badge}</span>
                    </span>
                  ) : (
                    tier.highlight && (
                      <span
                        className={`rounded-full px-2.5 py-1 text-[10px] font-semibold whitespace-nowrap motion-safe:transition-colors motion-safe:duration-350 motion-safe:ease-atelier ${
                          isSelected
                            ? "bg-accent-fg/16 text-accent-fg"
                            : "bg-surface-2 text-ink-2"
                        }`}
                      >
                        {tier.highlight}
                      </span>
                    )
                  )}
                </div>

                <div className="min-h-[72px]">
                  <h4 className="text-2xl font-semibold tracking-tight">
                    {tier.name}
                  </h4>
                  <p
                    className={`mt-1.5 text-xs leading-relaxed ${
                      isSelected ? "opacity-85" : "text-ink-2"
                    }`}
                  >
                    {tier.description}
                  </p>
                </div>

                <div
                  className={`flex min-h-[92px] flex-col justify-center gap-2 rounded-[22px] px-5 py-4 motion-safe:transition-colors motion-safe:duration-350 motion-safe:ease-atelier ${
                    isSelected ? "bg-accent-fg/12" : "bg-bg"
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <div className="flex items-baseline gap-1">
                      <span
                        className={`text-sm font-semibold ${
                          isSelected ? "opacity-80" : "text-ink-3"
                        }`}
                      >
                        ¥
                      </span>
                      <span className="text-4xl font-semibold tracking-tight tabular-nums">
                        <RollingCounter value={price} duration={260} />
                      </span>
                      <span
                        className={`text-xs font-medium ${
                          isSelected ? "opacity-80" : "text-ink-3"
                        }`}
                      >
                        {tier.unit ?? "/ 月"}
                      </span>
                    </div>

                    {price === 0 && (
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold motion-safe:transition-colors motion-safe:duration-350 motion-safe:ease-atelier ${
                          isSelected
                            ? "bg-accent-fg/18 text-accent-fg"
                            : "bg-ok-soft text-ok"
                        }`}
                      >
                        永久免费
                      </span>
                    )}

                    {annualSavings > 0 && (
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold tabular-nums motion-safe:transition-colors motion-safe:duration-350 motion-safe:ease-atelier ${
                          isSelected
                            ? "bg-accent-fg/18 text-accent-fg"
                            : "bg-ok-soft text-ok"
                        }`}
                      >
                        年省 ¥{annualSavings}
                      </span>
                    )}
                  </div>

                  {billing === "annual" && tier.monthlyPrice > tier.annualPrice && (
                    <div
                      className={`font-mono text-[10px] tabular-nums ${
                        isSelected ? "opacity-75" : "text-ink-3"
                      }`}
                    >
                      原价 <span className="line-through">¥{tier.monthlyPrice}</span> / 月 · 按年实付 ¥{tier.annualPrice * 12}
                    </div>
                  )}
                  {billing === "monthly" && price > 0 && (
                    <div
                      className={`font-mono text-[10px] tabular-nums ${
                        isSelected ? "opacity-75" : "text-ink-3"
                      }`}
                    >
                      切换按年可降至 ¥{tier.annualPrice} / 月
                    </div>
                  )}
                  {price === 0 && (
                    <div
                      className={`font-mono text-[10px] ${
                        isSelected ? "opacity-75" : "text-ink-3"
                      }`}
                    >
                      无需绑卡 · 立即下载完整源码
                    </div>
                  )}
                </div>

                <ul className="space-y-2.5 pt-1">
                  {tier.features.map((feat) => (
                    <li
                      key={feat}
                      className={`flex items-center gap-2.5 text-xs ${
                        isSelected ? "opacity-95" : "text-ink-2"
                      }`}
                    >
                      <span
                        className={`grid h-5 w-5 shrink-0 place-items-center rounded-full motion-safe:transition-colors motion-safe:duration-350 motion-safe:ease-atelier ${
                          isSelected
                            ? "bg-accent-fg/18 text-accent-fg"
                            : "bg-ok-soft text-ok"
                        }`}
                      >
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
                        >
                          <path d="M20 6L9 17l-5-5" />
                        </svg>
                      </span>
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                aria-pressed={isSelected}
                onClick={() => selectTier(tier)}
                className={[
                  "relative z-10 inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full px-5 text-xs font-semibold motion-safe:transition-[opacity,background-color,color,transform,translate,scale,rotate] motion-safe:duration-250 motion-safe:ease-atelier focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-safe:active:scale-[0.98]",
                  isSelected
                    ? "bg-surface text-ink hover:opacity-92"
                    : isLastUnselected
                      ? "bg-ink text-surface hover:opacity-90"
                      : "bg-surface-2 text-ink hover:bg-surface-3",
                ].join(" ")}
              >
                {isSelected && (
                  <svg
                    width="13"
                    height="13"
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
                <span>{isSelected ? "已选当前方案" : tier.ctaLabel}</span>
                {!isSelected && (
                  <svg
                    width="13"
                    height="13"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
