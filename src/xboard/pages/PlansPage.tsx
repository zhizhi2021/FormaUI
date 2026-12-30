import { useEffect, useMemo, useState } from "react";
import {
  FlatAlertBanner,
  FlatCard,
  FlatConfirmDialog,
  PillButton,
  SculptedEmptyState,
  SegmentedControl,
  StatusBadge,
} from "../../components/forma";
import { xboardApi } from "../api";
import { AnimatedPrice } from "../components/AnimatedPrice";
import { OrderCheckoutGlyph, PlanCardBackdrop } from "../components/PageVisuals";
import {
  PERIOD_ORDER,
  formatCurrency,
  getPeriodLabel,
  parsePlanFeatures,
} from "../format";
import { useI18n } from "../i18n";
import { renderRichContent } from "../markdown";
import type {
  CouponInfo,
  OrderItem,
  PlanItem,
  PlanPeriodKey,
  UserCommConfig,
  UserInfo,
  UserSubscribe,
} from "../types";

export interface PlansPageProps {
  user?: UserInfo | null;
  subscribe?: UserSubscribe | null;
  commConfig: UserCommConfig | null;
  onOrderCreated: (tradeNo: string, preloadedOrder?: OrderItem | null) => void;
  onOpenOrder: () => void;
  onNotify: (title: string, description?: string, tone?: "ok" | "danger" | "warn" | "accent") => void;
}

function getAvailablePeriods(
  plan: PlanItem,
  allowResetTraffic: boolean
): PlanPeriodKey[] {
  return PERIOD_ORDER.filter((k) => {
    if (k === "reset_price" && !allowResetTraffic) return false;
    const v = plan[k];
    return typeof v === "number" && v >= 0;
  });
}

export function PlansPage({
  user,
  subscribe,
  commConfig,
  onOrderCreated,
  onOpenOrder,
  onNotify,
}: PlansPageProps) {
  const { t } = useI18n();
  const [plans, setPlans] = useState<PlanItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState<"all" | "cycle" | "onetime">("all");
  const [previewPeriod, setPreviewPeriod] = useState<PlanPeriodKey>("month_price");
  const [selectedPlan, setSelectedPlan] = useState<PlanItem | null>(null);
  const [selectedPeriod, setSelectedPeriod] = useState<PlanPeriodKey>("month_price");
  const [couponInput, setCouponInput] = useState("");
  const [coupon, setCoupon] = useState<CouponInfo | null>(null);
  const [checkingCoupon, setCheckingCoupon] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [unpaidConflict, setUnpaidConflict] = useState(false);
  const [changeConfirmOpen, setChangeConfirmOpen] = useState(false);

  const symbol = commConfig?.currency_symbol || "¥";

  const hasActiveSubscription = Boolean(
    subscribe?.plan_id &&
      (subscribe.expired_at === null ||
        subscribe.expired_at === undefined ||
        subscribe.expired_at * 1000 > Date.now())
  );

  const isSubActiveForPlan = (planId: number) =>
    Boolean(hasActiveSubscription && subscribe?.plan_id === planId);

  useEffect(() => {
    let active = true;
    setLoading(true);
    xboardApi
      .getPlans()
      .then(async (data) => {
        const list = Array.isArray(data) ? [...data] : [];
        if (subscribe?.plan_id && !list.some((p) => p.id === subscribe.plan_id)) {
          try {
            const currentPlan = await xboardApi.getPlanById(subscribe.plan_id);
            if (currentPlan && currentPlan.id) list.unshift(currentPlan);
          } catch {
            // current plan not renewable
          }
        }
        if (active) setPlans(list);
      })
      .catch(() => {
        if (active) setPlans([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [subscribe?.plan_id]);

  const filteredPlans = useMemo(() => {
    return plans.filter((p) => {
      if (filterType === "all") return true;
      const isOnetime =
        p.onetime_price !== null &&
        p.month_price === null &&
        p.year_price === null;
      return filterType === "onetime" ? isOnetime : !isOnetime;
    });
  }, [plans, filterType]);

  const cyclePeriods = useMemo(() => {
    const recurringKeys: PlanPeriodKey[] = [
      "month_price",
      "quarter_price",
      "half_year_price",
      "year_price",
    ];
    return recurringKeys.filter((k) =>
      plans.some((p) => typeof p[k] === "number" && (p[k] as number) >= 0)
    );
  }, [plans]);

  const activePreviewPeriod = cyclePeriods.includes(previewPeriod)
    ? previewPeriod
    : (cyclePeriods[0] ?? "month_price");

  const openCheckout = (plan: PlanItem, preferred?: PlanPeriodKey) => {
    const periods = getAvailablePeriods(plan, isSubActiveForPlan(plan.id));
    const nextPeriod =
      preferred && periods.includes(preferred)
        ? preferred
        : (periods[0] ?? "month_price");
    setSelectedPlan(plan);
    setSelectedPeriod(nextPeriod);
    setCouponInput("");
    setCoupon(null);
    setUnpaidConflict(false);
    setChangeConfirmOpen(false);
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  const handleCheckCoupon = async () => {
    if (!selectedPlan || !couponInput.trim()) return;
    setCheckingCoupon(true);
    try {
      const info = await xboardApi.checkCoupon(
        couponInput.trim(),
        selectedPlan.id,
        selectedPeriod
      );
      setCoupon(info);
      onNotify(t("plan.couponOk"), info.name, "ok");
    } catch (err) {
      setCoupon(null);
      onNotify(
        t("plan.couponFail"),
        err instanceof Error ? err.message : t("plan.couponFailDesc"),
        "danger"
      );
    } finally {
      setCheckingCoupon(false);
    }
  };

  const basePrice = selectedPlan ? selectedPlan[selectedPeriod] ?? 0 : 0;
  const discountAmount = useMemo(() => {
    if (!coupon) return 0;
    if (coupon.type === 2) {
      return Math.round((basePrice * coupon.value) / 100);
    }
    return Math.min(basePrice, coupon.value);
  }, [basePrice, coupon]);
  const afterCoupon = Math.max(0, basePrice - discountAmount);
  const vipDiscountAmount = useMemo(() => {
    const pct = user?.discount ?? 0;
    if (!pct || pct <= 0 || afterCoupon <= 0) return 0;
    return Math.round((afterCoupon * pct) / 100);
  }, [afterCoupon, user?.discount]);
  const finalPrice = Math.max(0, afterCoupon - vipDiscountAmount);

  const isSwitchingPlan = Boolean(
    selectedPlan &&
      hasActiveSubscription &&
      subscribe?.plan_id &&
      subscribe.plan_id !== selectedPlan.id &&
      selectedPeriod !== "reset_price"
  );

  const submitOrder = async () => {
    if (!selectedPlan) return;
    setSubmitting(true);
    setUnpaidConflict(false);
    try {
      const tradeNo = await xboardApi.saveOrder({
        plan_id: selectedPlan.id,
        period: selectedPeriod,
        coupon_code: coupon?.code,
      });
      // Pre-fetch server-calculated order detail before switching view so the Order List never flashes
      const preloadedOrder = await xboardApi.getOrderDetail(tradeNo).catch(() => null);
      setChangeConfirmOpen(false);
      setSelectedPlan(null);
      onNotify(t("plan.orderCreated"), t("plan.orderNo", { no: tradeNo }), "ok");
      onOrderCreated(tradeNo, preloadedOrder);
    } catch (err) {
      setChangeConfirmOpen(false);
      const msg = err instanceof Error ? err.message : "";
      if (/未付款|未支付|unpaid|pending|订单/i.test(msg)) {
        setUnpaidConflict(true);
      }
      onNotify(t("plan.orderFail"), msg || t("plan.orderFailDesc"), "danger");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitClick = () => {
    if (isSwitchingPlan) {
      setChangeConfirmOpen(true);
      return;
    }
    void submitOrder();
  };

  // Inline Order Configuration View (replaces drawer)
  if (selectedPlan) {
    const parsed = parsePlanFeatures(selectedPlan.content);
    return (
      <div key={`plan-${selectedPlan.id}`} className="forma-view-forward grid min-w-0 gap-4">
        <div>
          <PillButton
            variant="secondary"
            size="sm"
            onClick={() => setSelectedPlan(null)}
          >
            {t("plan.backToList")}
          </PillButton>
        </div>

        <div className="grid gap-4 lg:grid-cols-12">
          {/* Left: Plan details + period selector */}
          <div className="space-y-4 lg:col-span-7">
            <FlatCard variant="surface" radius="xl" padding="lg">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-xl font-bold text-ink">{selectedPlan.name}</h2>
                  <div className="flex flex-wrap gap-1.5">
                    {(selectedPlan.tags ?? []).map((t) => (
                      <StatusBadge key={t} tone="neutral" size="sm">
                        {t}
                      </StatusBadge>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 rounded-[18px] bg-bg p-3 text-center">
                  <div>
                    <div className="font-mono text-sm font-bold text-ink">
                      {selectedPlan.transfer_enable} GB
                    </div>
                    <div className="text-[10px] text-ink-3">{t("plan.specTraffic")}</div>
                  </div>
                  <div>
                    <div className="font-mono text-sm font-bold text-ink">
                      {selectedPlan.speed_limit ? `${selectedPlan.speed_limit}M` : t("common.unlimited")}
                    </div>
                    <div className="text-[10px] text-ink-3">{t("plan.specSpeed")}</div>
                  </div>
                  <div>
                    <div className="font-mono text-sm font-bold text-ink">
                      {selectedPlan.device_limit
                        ? t("common.devicesUnit", { count: selectedPlan.device_limit })
                        : t("common.unlimited")}
                    </div>
                    <div className="text-[10px] text-ink-3">{t("plan.specDevices")}</div>
                  </div>
                </div>

                {parsed.features.length > 0 && (
                  <ul className="grid gap-2 text-xs sm:grid-cols-2">
                    {parsed.features.map((f) => (
                      <li
                        key={f.label}
                        className={`flex items-start gap-2 ${
                          f.supported ? "text-ink-2" : "text-ink-3 line-through"
                        }`}
                      >
                        <span
                          className={`mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                            f.supported ? "bg-ok-soft text-ok" : "bg-surface-2 text-ink-3"
                          }`}
                        >
                          {f.supported ? "✓" : "×"}
                        </span>
                        <span>{f.label}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </FlatCard>

            <FlatCard variant="surface" radius="xl" padding="md" title={t("plan.choosePeriod")}>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {getAvailablePeriods(
                  selectedPlan,
                  isSubActiveForPlan(selectedPlan.id)
                ).map((period) => {
                  const active = selectedPeriod === period;
                  const price = selectedPlan[period] ?? 0;
                  return (
                    <button
                      key={period}
                      type="button"
                      onClick={() => {
                        setSelectedPeriod(period);
                        setCoupon(null);
                      }}
                      className={`cursor-pointer rounded-[16px] px-3.5 py-2.5 text-left transition-[background-color,color,transform] duration-200 ease-atelier active:scale-[0.97] ${
                        active
                          ? "bg-accent text-accent-fg"
                          : "bg-bg text-ink hover:bg-surface-2"
                      }`}
                    >
                      <div className="text-[11px] font-medium opacity-80">
                        {getPeriodLabel(period)}
                      </div>
                      <div className="mt-0.5 font-mono text-sm font-bold">
                        {formatCurrency(price, symbol)}
                      </div>
                    </button>
                  );
                })}
              </div>
            </FlatCard>
          </div>

          {/* Right: Coupon & Order Summary (official Xboard flow: save order -> #/order/<trade_no>) */}
          <div className="lg:col-span-5">
            <FlatCard variant="surface" radius="xl" padding="lg">
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <OrderCheckoutGlyph />
                  <h3 className="text-base font-semibold text-ink">
                    {t("plan.orderSummary")}
                  </h3>
                </div>

                {unpaidConflict && (
                  <FlatAlertBanner
                    tone="warn"
                    badgeLabel={t("dash.unpaidBadge")}
                    title={t("plan.unpaidConflict")}
                    action={
                      <PillButton
                        size="sm"
                        variant="primary"
                        onClick={() => onOpenOrder()}
                      >
                        {t("plan.goManageOrder")}
                      </PillButton>
                    }
                  />
                )}

                <div className="space-y-1.5">
                  <div className="text-xs font-medium text-ink-2">{t("plan.couponLabel")}</div>
                  {coupon ? (
                    <div className="forma-card-in flex items-center justify-between gap-2 rounded-full bg-ok-soft py-2 pr-2 pl-4 text-xs text-ok">
                      <span className="truncate font-semibold">
                        {coupon.name}（-{formatCurrency(discountAmount, symbol)}）
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setCoupon(null);
                          setCouponInput("");
                        }}
                        className="shrink-0 cursor-pointer rounded-full bg-surface px-3 py-1 text-[11px] font-semibold text-ink transition-colors hover:bg-surface-2"
                      >
                        {t("common.remove")}
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5 rounded-full bg-bg p-1 pl-4 outline-2 outline-transparent transition-[outline-color,background-color] duration-200 focus-within:outline-accent">
                      <input
                        type="text"
                        aria-label={t("plan.couponLabel")}
                        placeholder={t("plan.couponPlaceholder")}
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            void handleCheckCoupon();
                          }
                        }}
                        autoCorrect="off"
                        autoCapitalize="none"
                        spellCheck={false}
                        className="min-w-0 flex-1 bg-transparent text-xs text-ink placeholder:text-ink-3 focus:outline-none"
                      />
                      <PillButton
                        type="button"
                        size="sm"
                        variant="secondary"
                        loading={checkingCoupon}
                        onClick={handleCheckCoupon}
                      >
                        {t("plan.verify")}
                      </PillButton>
                    </div>
                  )}
                </div>

                <div className="space-y-2.5 rounded-[20px] bg-bg p-4 text-xs">
                  <div className="flex justify-between text-ink-2">
                    <span>{selectedPlan.name} · {getPeriodLabel(selectedPeriod)}</span>
                    <AnimatedPrice cents={basePrice} symbol={symbol} className="text-ink" />
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-ok">
                      <span>{t("plan.couponDiscount")}</span>
                      <AnimatedPrice cents={discountAmount} symbol={symbol} prefix="-" />
                    </div>
                  )}
                  {vipDiscountAmount > 0 && (
                    <div className="flex justify-between text-ok">
                      <span>
                        {t("plan.vipDiscount")} (-{user?.discount}%)
                      </span>
                      <AnimatedPrice cents={vipDiscountAmount} symbol={symbol} prefix="-" />
                    </div>
                  )}
                  <div className="flex items-baseline justify-between border-t border-surface-2 pt-3 text-sm font-semibold text-ink">
                    <span>{t("plan.totalPay")}</span>
                    <AnimatedPrice
                      cents={finalPrice}
                      symbol={symbol}
                      className="text-2xl font-bold text-accent"
                    />
                  </div>
                </div>

                <PillButton
                  variant="primary"
                  size="md"
                  loading={submitting}
                  onClick={handleSubmitClick}
                  className="w-full justify-center"
                >
                  {t("plan.submitOrder")}
                </PillButton>
              </div>
            </FlatCard>
          </div>
        </div>

        <FlatConfirmDialog
          open={changeConfirmOpen}
          onClose={() => setChangeConfirmOpen(false)}
          onConfirm={() => void submitOrder()}
          loading={submitting}
          tone="accent"
          title={t("plan.changeConfirmTitle")}
          description={t("plan.changeConfirmDesc")}
          confirmLabel={t("plan.submitOrder")}
          cancelLabel={t("common.cancel")}
        />
      </div>
    );
  }

  return (
    <div key="plan-list" className="forma-view-back grid min-w-0 gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SegmentedControl<"all" | "cycle" | "onetime">
          ariaLabel={t("plan.filterAll")}
          value={filterType}
          onChange={setFilterType}
          options={[
            { value: "all", label: t("plan.filterAll") },
            { value: "cycle", label: t("plan.filterCycle") },
            { value: "onetime", label: t("plan.filterOnetime") },
          ]}
        />

        {filterType !== "onetime" && cyclePeriods.length > 1 && (
          <SegmentedControl<PlanPeriodKey>
            ariaLabel={t("plan.choosePeriod")}
            value={activePreviewPeriod}
            onChange={setPreviewPeriod}
            options={cyclePeriods.map((k) => ({
              value: k,
              label: getPeriodLabel(k),
            }))}
          />
        )}
      </div>

      {!loading && filteredPlans.length === 0 ? (
        <FlatCard variant="surface" radius="xl" padding="lg">
          <SculptedEmptyState title={t("plan.emptyTitle")} description={t("plan.emptyDesc")} />
        </FlatCard>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredPlans.map((plan, idx) => {
            const periods = getAvailablePeriods(plan, isSubActiveForPlan(plan.id));
            const displayPeriod =
              filterType !== "onetime" && periods.includes(activePreviewPeriod)
                ? activePreviewPeriod
                : periods[0];
            const displayPrice = displayPeriod ? plan[displayPeriod] ?? 0 : 0;
            const soldOut =
              typeof plan.capacity_limit === "string" ||
              (typeof plan.capacity_limit === "number" && plan.capacity_limit <= 0);
            const parsed = parsePlanFeatures(plan.content);
            const isFeatured = idx === 1 || (plan.tags ?? []).some((tTag) => tTag.includes("推荐"));

            return (
              <FlatCard
                key={plan.id}
                variant="surface"
                radius="xl"
                padding="lg"
                className={`group relative flex flex-col justify-between gap-6 overflow-hidden ${
                  isFeatured ? "ring-2 ring-accent" : ""
                }`}
              >
                <PlanCardBackdrop tierIndex={idx} featured={isFeatured} />
                <div className="relative z-10 space-y-4">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {(plan.tags ?? []).map((tag) => (
                      <StatusBadge
                        key={tag}
                        tone={isFeatured ? "accent" : "neutral"}
                        size="sm"
                      >
                        {tag}
                      </StatusBadge>
                    ))}
                    {typeof plan.capacity_limit === "number" && plan.capacity_limit > 0 && (
                      <StatusBadge tone="warn" size="sm">
                        {t("plan.stockLeft", { count: plan.capacity_limit })}
                      </StatusBadge>
                    )}
                    {soldOut && <StatusBadge tone="danger">{t("plan.soldOut")}</StatusBadge>}
                  </div>

                  <div>
                    <h3 className="text-lg font-bold text-ink">{plan.name}</h3>
                    <div className="mt-2.5 flex items-baseline gap-1.5">
                      <AnimatedPrice
                        cents={displayPrice}
                        symbol={symbol}
                        delayMs={idx * 65}
                        className="text-3xl font-bold text-ink"
                      />
                      {displayPeriod && (
                        <span className="text-xs text-ink-3">
                          / {getPeriodLabel(displayPeriod)}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 rounded-[18px] bg-bg p-3 text-center">
                    <div>
                      <div className="font-mono text-sm font-bold text-ink">
                        {plan.transfer_enable} GB
                      </div>
                      <div className="text-[10px] text-ink-3">{t("plan.specTraffic")}</div>
                    </div>
                    <div>
                      <div className="font-mono text-sm font-bold text-ink">
                        {plan.speed_limit ? `${plan.speed_limit}M` : t("common.unlimited")}
                      </div>
                      <div className="text-[10px] text-ink-3">{t("plan.specSpeed")}</div>
                    </div>
                    <div>
                      <div className="font-mono text-sm font-bold text-ink">
                        {plan.device_limit
                          ? t("common.devicesUnit", { count: plan.device_limit })
                          : t("common.unlimited")}
                      </div>
                      <div className="text-[10px] text-ink-3">{t("plan.specDevices")}</div>
                    </div>
                  </div>

                  {parsed.features.length > 0 ? (
                    <ul className="space-y-2 text-xs">
                      {parsed.features.map((f) => (
                        <li
                          key={f.label}
                          className={`flex items-start gap-2 ${
                            f.supported ? "text-ink-2" : "text-ink-3 line-through"
                          }`}
                        >
                          <span
                            className={`mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                              f.supported
                                ? "bg-ok-soft text-ok"
                                : "bg-surface-2 text-ink-3"
                            }`}
                          >
                            {f.supported ? "✓" : "×"}
                          </span>
                          <span>{f.label}</span>
                        </li>
                      ))}
                    </ul>
                  ) : parsed.rawHtml ? (
                    <div
                      className="text-xs leading-relaxed text-ink-2 [&_li]:mb-1 [&_ul]:list-disc [&_ul]:pl-4"
                      dangerouslySetInnerHTML={{ __html: renderRichContent(parsed.rawHtml) }}
                    />
                  ) : null}
                </div>

                <PillButton
                  variant={isFeatured ? "primary" : "secondary"}
                  size="md"
                  disabled={soldOut || periods.length === 0}
                  onClick={() => openCheckout(plan, displayPeriod)}
                  className="w-full justify-center"
                >
                  {soldOut ? t("plan.soldOutBtn") : t("plan.buyNow")}
                </PillButton>
              </FlatCard>
            );
          })}
        </div>
      )}
    </div>
  );
}
