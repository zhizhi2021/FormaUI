import { useEffect, useState } from "react";
import {
  FlatAlertBanner,
  FlatCard,
  FlatConfirmDialog,
  FlatDataTable,
  FlatSkeleton,
  PillButton,
  SegmentedControl,
  StatusBadge,
  type DataColumn,
} from "../../components/forma";
import { xboardApi } from "../api";
import { OrderCheckoutGlyph } from "../components/PageVisuals";
import { PaymentMethodBadge } from "../components/PaymentMethodBadge";
import { QrCodeBox } from "../components/QrCodeBox";
import {
  formatCurrency,
  formatDateTime,
  getOrderStatusMeta,
  getOrderTypeLabel,
  getPeriodLabel,
} from "../format";
import { useI18n } from "../i18n";
import type {
  CheckoutResult,
  OrderItem,
  PaymentMethod,
  UserCommConfig,
} from "../types";

type OrderRow = Omit<OrderItem, "id"> & { id: string };

export interface OrdersPageProps {
  commConfig: UserCommConfig | null;
  initialTradeNo?: string | null;
  initialOrder?: OrderItem | null;
  onClearInitialTradeNo?: () => void;
  onRefreshCore: () => Promise<void>;
  onNotify: (title: string, description?: string, tone?: "ok" | "danger" | "warn" | "accent") => void;
}

export function OrdersPage({
  commConfig,
  initialTradeNo,
  initialOrder,
  onClearInitialTradeNo,
  onRefreshCore,
  onNotify,
}: OrdersPageProps) {
  const { t } = useI18n();
  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [activeOrder, setActiveOrder] = useState<OrderItem | null>(
    () => initialOrder ?? null
  );
  const [loadingInitialOrder, setLoadingInitialOrder] = useState<boolean>(
    () => Boolean(initialTradeNo && !initialOrder)
  );
  const [methods, setMethods] = useState<PaymentMethod[]>([]);
  const [selectedMethod, setSelectedMethod] = useState<number | null>(null);
  const [paying, setPaying] = useState(false);
  const [inlinePayment, setInlinePayment] = useState<{
    type: 0 | 1;
    url: string;
    methodId: number | null;
  } | null>(null);
  const [cancelTarget, setCancelTarget] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState(false);

  const symbol = commConfig?.currency_symbol || "¥";

  const loadOrders = async () => {
    const statusNum = statusFilter === "all" ? undefined : Number(statusFilter);
    const data = await xboardApi.getOrders(statusNum).catch(() => []);
    setOrders(Array.isArray(data) ? data : []);
  };

  useEffect(() => {
    void loadOrders();
  }, [statusFilter]);

  useEffect(() => {
    xboardApi
      .getPaymentMethods()
      .then((res) => {
        const list = Array.isArray(res) ? res : [];
        setMethods(list);
        if (list.length > 0) setSelectedMethod(list[0].id);
      })
      .catch(() => setMethods([]));
  }, []);

  useEffect(() => {
    if (!initialTradeNo) return;
    if (initialOrder && initialOrder.trade_no === initialTradeNo) {
      setActiveOrder(initialOrder);
      setInlinePayment(null);
      setLoadingInitialOrder(false);
      onClearInitialTradeNo?.();
      return;
    }
    let active = true;
    setLoadingInitialOrder(true);
    xboardApi
      .getOrderDetail(initialTradeNo)
      .then((detail) => {
        if (active) {
          setActiveOrder(detail);
          setInlinePayment(null);
        }
        onClearInitialTradeNo?.();
      })
      .catch(() => onClearInitialTradeNo?.())
      .finally(() => {
        if (active) setLoadingInitialOrder(false);
      });
    return () => {
      active = false;
    };
  }, [initialTradeNo, initialOrder, onClearInitialTradeNo]);

  useEffect(() => {
    const onHash = () => {
      if (window.location.hash === "#/order") {
        setActiveOrder(null);
        setInlinePayment(null);
      }
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  useEffect(() => {
    if (!activeOrder || (activeOrder.status !== 0 && activeOrder.status !== 1)) return;
    const timer = window.setInterval(async () => {
      if (document.hidden) return;
      try {
        const status = await xboardApi.checkOrderStatus(activeOrder.trade_no);
        if (status === 3 || (activeOrder.status === 0 && status === 1)) {
          setInlinePayment(null);
          const refreshed = await xboardApi
            .getOrderDetail(activeOrder.trade_no)
            .catch(() => null);
          setActiveOrder(refreshed);
          await loadOrders();
          await onRefreshCore();
          if (status === 3 || status === 1) {
            onNotify(t("order.paidOk"), t("order.paidOkDesc"), "ok");
          }
        } else if (status === 2) {
          setInlinePayment(null);
          setActiveOrder(null);
          await loadOrders();
        }
      } catch {
        // ignore transient poll error
      }
    }, 3000);
    return () => window.clearInterval(timer);
  }, [activeOrder, onNotify, onRefreshCore, t]);

  const openDetail = async (tradeNo: string) => {
    try {
      const detail = await xboardApi.getOrderDetail(tradeNo);
      setActiveOrder(detail);
      setInlinePayment(null);
      if (typeof window !== "undefined" && window.location.hash.startsWith("#/order")) {
        window.history.replaceState(null, "", `#/order/${encodeURIComponent(tradeNo)}`);
      }
      window.scrollTo({ top: 0, behavior: "auto" });
    } catch (err) {
      onNotify(t("common.actionFailed"), err instanceof Error ? err.message : undefined, "danger");
    }
  };

  const closeDetail = () => {
    setActiveOrder(null);
    setInlinePayment(null);
    if (typeof window !== "undefined" && window.location.hash.startsWith("#/order/")) {
      window.history.replaceState(null, "", "#/order");
    }
  };

  const handleCheckout = async () => {
    if (!activeOrder) return;
    if (activeOrder.total_amount > 0 && !selectedMethod) {
      onNotify(t("order.needPayment"), undefined, "warn");
      return;
    }
    setPaying(true);
    try {
      const res: CheckoutResult = await xboardApi.checkoutOrder(
        activeOrder.trade_no,
        selectedMethod ?? 0
      );
      if (res.type === -1) {
        setInlinePayment(null);
        setActiveOrder(null);
        await loadOrders();
        await onRefreshCore();
        onNotify(t("order.freeDone"), t("order.freeDoneDesc"), "ok");
      } else if (res.type === 0 && typeof res.data === "string") {
        setInlinePayment({ type: 0, url: res.data, methodId: selectedMethod });
      } else if (res.type === 1 && typeof res.data === "string") {
        window.open(res.data, "_blank", "noopener,noreferrer");
        setInlinePayment({ type: 1, url: res.data, methodId: selectedMethod });
      }
    } catch (err) {
      onNotify(t("order.payFail"), err instanceof Error ? err.message : undefined, "danger");
    } finally {
      setPaying(false);
    }
  };

  const handleCancelOrder = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      await xboardApi.cancelOrder(cancelTarget);
      setCancelTarget(null);
      setInlinePayment(null);
      if (activeOrder?.trade_no === cancelTarget) setActiveOrder(null);
      await loadOrders();
      await onRefreshCore();
      onNotify(t("order.cancelOk"), undefined, "ok");
    } catch (err) {
      onNotify(t("order.cancelFail"), err instanceof Error ? err.message : undefined, "danger");
    } finally {
      setCancelling(false);
    }
  };

  // Direct #/order/<trade_no> refresh loading skeleton (never flashes the Order List table)
  if (loadingInitialOrder && !activeOrder) {
    return (
      <div className="grid min-w-0 gap-4">
        <div className="grid gap-4 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <FlatCard variant="surface" radius="xl" padding="lg">
              <div className="space-y-3">
                <FlatSkeleton variant="line" width="42%" height={20} />
                <FlatSkeleton variant="line" width="100%" />
                <FlatSkeleton variant="line" width="85%" />
                <FlatSkeleton variant="card" height={112} />
              </div>
            </FlatCard>
          </div>
          <div className="lg:col-span-5">
            <FlatCard variant="surface" radius="xl" padding="lg">
              <div className="space-y-4">
                <FlatSkeleton variant="line" width="50%" height={20} />
                <FlatSkeleton variant="card" height={96} />
                <FlatSkeleton variant="pill" width="100%" height={42} />
              </div>
            </FlatCard>
          </div>
        </div>
      </div>
    );
  }

  // Inline Order Detail & Payment Page (replaces drawer)
  if (activeOrder) {
    const statusMeta = getOrderStatusMeta(activeOrder.status);
    return (
      <div key={`order-${activeOrder.trade_no}`} className="forma-view-forward grid min-w-0 gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <PillButton
            variant="secondary"
            size="sm"
            onClick={closeDetail}
          >
            {t("order.backToList")}
          </PillButton>
          {activeOrder.status === 0 && (
            <PillButton
              variant="danger"
              size="sm"
              onClick={() => setCancelTarget(activeOrder.trade_no)}
            >
              {t("order.cancelBtn")}
            </PillButton>
          )}
        </div>

        <div className="grid gap-4 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <FlatCard variant="surface" radius="xl" padding="lg">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-surface-2 pb-4">
                <div>
                  <h2 className="text-lg font-bold text-ink">
                    {activeOrder.plan?.name ?? t("order.planFallback", { id: activeOrder.plan_id })}
                  </h2>
                  <div className="mt-1 text-xs text-ink-3">
                    {getPeriodLabel(activeOrder.period)} ·{" "}
                    {getOrderTypeLabel(activeOrder.type)}
                  </div>
                </div>
                <StatusBadge tone={statusMeta.tone} dot>
                  {statusMeta.label}
                </StatusBadge>
              </div>

              <div className="mt-4 space-y-2.5 text-xs">
                <div className="flex justify-between text-ink-2">
                  <span>{t("order.colTradeNo")}</span>
                  <span className="font-mono text-ink">{activeOrder.trade_no}</span>
                </div>
                <div className="flex justify-between text-ink-2">
                  <span>{t("order.colCreated")}</span>
                  <span className="font-mono">{formatDateTime(activeOrder.created_at)}</span>
                </div>
                {activeOrder.paid_at ? (
                  <div className="flex justify-between text-ink-2">
                    <span>{t("order.paidAt")}</span>
                    <span className="font-mono">{formatDateTime(activeOrder.paid_at)}</span>
                  </div>
                ) : null}
                {activeOrder.discount_amount ? (
                  <div className="flex justify-between text-ok">
                    <span>{t("order.discountAmount")}</span>
                    <span className="font-mono">
                      -{formatCurrency(activeOrder.discount_amount, symbol)}
                    </span>
                  </div>
                ) : null}
                {activeOrder.balance_amount ? (
                  <div className="flex justify-between text-ink-2">
                    <span>{t("order.balanceAmount")}</span>
                    <span className="font-mono">
                      -{formatCurrency(activeOrder.balance_amount, symbol)}
                    </span>
                  </div>
                ) : null}
                {activeOrder.handling_amount ? (
                  <div className="flex justify-between text-ink-2">
                    <span>{t("order.handlingFee")}</span>
                    <span className="font-mono">
                      +{formatCurrency(activeOrder.handling_amount, symbol)}
                    </span>
                  </div>
                ) : null}
                {activeOrder.surplus_amount ? (
                  <div className="flex justify-between text-ink-2">
                    <span>{t("order.surplusAmount")}</span>
                    <span className="font-mono">
                      -{formatCurrency(activeOrder.surplus_amount, symbol)}
                    </span>
                  </div>
                ) : null}
                {(activeOrder.surplus_credit || activeOrder.refund_amount) ? (
                  <div className="flex justify-between text-ok">
                    <span>{t("order.surplusCredit")}</span>
                    <span className="font-mono">
                      +{formatCurrency(
                        activeOrder.surplus_credit ?? activeOrder.refund_amount,
                        symbol
                      )}
                    </span>
                  </div>
                ) : null}
              </div>
            </FlatCard>

            {activeOrder.status === 0 && activeOrder.total_amount > 0 && (
              <FlatCard variant="surface" radius="xl" padding="md" title={t("order.choosePayment")}>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {methods.map((m) => {
                    const active = selectedMethod === m.id;
                    const feeHint =
                      m.handling_fee_percent || m.handling_fee_fixed
                        ? `${t("order.feeLabel", { percent: m.handling_fee_percent ?? 0 })}${
                            m.handling_fee_fixed
                              ? ` + ${formatCurrency(m.handling_fee_fixed, symbol)}`
                              : ""
                          }`
                        : t("order.freeFee");
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => {
                          setSelectedMethod(m.id);
                          if (inlinePayment && inlinePayment.methodId !== m.id) {
                            setInlinePayment(null);
                          }
                        }}
                        className={`flex cursor-pointer items-center justify-between gap-3 rounded-[18px] px-3.5 py-3 text-left transition-[background-color,box-shadow,transform] duration-200 ease-atelier active:scale-[0.985] ${
                          active
                            ? "bg-surface ring-2 ring-accent"
                            : "bg-bg hover:bg-surface-2"
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <PaymentMethodBadge method={m} />
                          <div className="min-w-0">
                            <div className="truncate text-sm font-semibold text-ink">
                              {m.name}
                            </div>
                            <div className="mt-0.5 text-[11px] text-ink-3">
                              {feeHint}
                            </div>
                          </div>
                        </div>
                        <span
                          aria-hidden="true"
                          className={`grid size-5 shrink-0 place-items-center rounded-full transition-colors duration-200 ${
                            active
                              ? "bg-accent text-accent-fg"
                              : "border-2 border-surface-3 bg-surface"
                          }`}
                        >
                          {active && (
                            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M20 6 9 17l-5-5" />
                            </svg>
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </FlatCard>
            )}
          </div>

          <div className="lg:col-span-5">
            {(() => {
              const activeMethod =
                activeOrder.status === 0 && activeOrder.total_amount > 0
                  ? methods.find((m) => m.id === selectedMethod) ?? null
                  : null;
              const estimatedFee = activeMethod
                ? Math.round(
                    activeOrder.total_amount * ((activeMethod.handling_fee_percent ?? 0) / 100) +
                      (activeMethod.handling_fee_fixed ?? 0)
                  )
                : 0;
              const payableTotal = activeOrder.total_amount + estimatedFee;
              return (
                <FlatCard variant="surface" radius="xl" padding="lg">
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <OrderCheckoutGlyph />
                      <h3 className="text-base font-semibold text-ink">
                        {t("order.settlementTitle")}
                      </h3>
                    </div>
                    <div className="space-y-2 rounded-[20px] bg-bg p-4">
                      {estimatedFee > 0 && (
                        <div className="flex items-center justify-between text-xs text-ink-2">
                          <span>{t("order.estimatedFee")}</span>
                          <span className="font-mono">
                            +{formatCurrency(estimatedFee, symbol)}
                          </span>
                        </div>
                      )}
                      <div className="text-xs text-ink-3">{t("order.actualPay")}</div>
                      <div className="mt-1 font-mono text-3xl font-bold text-accent">
                        {formatCurrency(payableTotal, symbol)}
                      </div>
                    </div>

                    {activeOrder.status === 0 ? (
                      inlinePayment ? (
                        <div className="forma-card-in space-y-4 rounded-[22px] bg-bg p-4">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-ink">
                              {inlinePayment.type === 0
                                ? t("order.scanQr")
                                : t("order.payModalTitle")}
                            </span>
                            <StatusBadge tone="accent" size="sm" dot pulse>
                              {t("order.waitingPay")}
                            </StatusBadge>
                          </div>

                          <QrCodeBox
                            value={inlinePayment.url}
                            label={
                              inlinePayment.type === 0
                                ? t("order.qrHint")
                                : t("order.openPayHint")
                            }
                            size={196}
                          />

                          <div className="flex flex-wrap items-center gap-2">
                            {/^https?:\/\/|^alipay|^weixin/i.test(inlinePayment.url) && (
                              <a
                                href={inlinePayment.url}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex h-10 flex-1 items-center justify-center rounded-full bg-accent px-4 text-xs font-semibold text-accent-fg transition-opacity hover:opacity-90"
                              >
                                {t("order.openPayPage")}
                              </a>
                            )}
                            <PillButton
                              variant="secondary"
                              size="sm"
                              loading={paying}
                              onClick={handleCheckout}
                              className="h-10 px-4"
                            >
                              {t("common.refresh")}
                            </PillButton>
                          </div>
                        </div>
                      ) : (
                        <PillButton
                          variant="primary"
                          size="md"
                          loading={paying}
                          onClick={handleCheckout}
                          className="w-full justify-center"
                        >
                          {payableTotal <= 0 ? t("order.confirmFree") : t("order.payNow")}
                        </PillButton>
                      )
                    ) : (
                      <FlatAlertBanner
                        tone={statusMeta.tone}
                        emphasis="soft"
                        title={t("order.statusLine", { status: statusMeta.label })}
                      />
                    )}
                  </div>
                </FlatCard>
              );
            })()}
          </div>
        </div>

        <FlatConfirmDialog
          open={Boolean(cancelTarget)}
          onClose={() => setCancelTarget(null)}
          onConfirm={handleCancelOrder}
          loading={cancelling}
          tone="danger"
          title={t("order.cancelConfirmTitle")}
          description={t("order.cancelConfirmDesc")}
          confirmLabel={t("order.cancelConfirmBtn")}
          cancelLabel={t("common.cancel")}
        />
      </div>
    );
  }

  const columns: DataColumn<OrderRow>[] = [
    {
      key: "trade_no",
      label: t("order.colTradeNo"),
      render: (r) => (
        <div className="space-y-0.5">
          <div className="font-mono text-xs font-semibold text-ink">{r.trade_no}</div>
          <div className="text-[11px] text-ink-3">{getOrderTypeLabel(r.type)}</div>
        </div>
      ),
    },
    {
      key: "plan",
      label: t("order.colPlan"),
      render: (r) => (
        <div className="space-y-0.5">
          <div className="text-sm font-medium text-ink">
            {r.plan?.name ?? t("order.planFallback", { id: r.plan_id })}
          </div>
          <div className="text-[11px] text-ink-3">
            {getPeriodLabel(r.period)}
          </div>
        </div>
      ),
    },
    {
      key: "total_amount",
      label: t("order.colAmount"),
      align: "right",
      sortable: true,
      sortValue: (r) => r.total_amount,
      render: (r) => (
        <span className="font-mono text-sm font-semibold text-ink">
          {formatCurrency(r.total_amount, symbol)}
        </span>
      ),
    },
    {
      key: "status",
      label: t("order.colStatus"),
      render: (r) => {
        const meta = getOrderStatusMeta(r.status);
        return (
          <StatusBadge tone={meta.tone} dot>
            {meta.label}
          </StatusBadge>
        );
      },
    },
    {
      key: "created_at",
      label: t("order.colCreated"),
      sortable: true,
      sortValue: (r) => r.created_at,
      render: (r) => (
        <span className="font-mono text-xs text-ink-3">
          {formatDateTime(r.created_at)}
        </span>
      ),
    },
    {
      key: "actions",
      label: t("order.colAction"),
      align: "right",
      render: (r) => (
        <div className="flex justify-end gap-1.5">
          <PillButton
            size="sm"
            variant={r.status === 0 ? "primary" : "secondary"}
            onClick={() => openDetail(r.trade_no)}
          >
            {r.status === 0 ? t("dash.goPay") : t("common.detail")}
          </PillButton>
          {r.status === 0 && (
            <PillButton
              size="sm"
              variant="ghost"
              onClick={() => setCancelTarget(r.trade_no)}
            >
              {t("common.cancel")}
            </PillButton>
          )}
        </div>
      ),
    },
  ];

  return (
    <div key="order-list" className="forma-view-back grid min-w-0 gap-4">
      <div className="max-w-full overflow-x-auto pb-0.5">
        <SegmentedControl
          ariaLabel={t("order.colStatus")}
          value={statusFilter}
          onChange={setStatusFilter}
          options={[
            { value: "all", label: t("common.all") },
            { value: "0", label: t("orderStatus.0") },
            { value: "3", label: t("orderStatus.3") },
            { value: "2", label: t("orderStatus.2") },
          ]}
        />
      </div>

      <FlatCard variant="surface" radius="xl" padding="md" className="min-w-0">
        <FlatDataTable<OrderRow>
          columns={columns}
          rows={orders.map((o) => ({ ...o, id: o.trade_no }))}
          pageSize={8}
          emptyText={t("order.emptyText")}
          renderMobileCard={(r) => {
            const meta = getOrderStatusMeta(r.status);
            return (
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold text-ink">
                      {r.plan?.name ?? t("order.planFallback", { id: r.plan_id })}
                    </div>
                    <div className="mt-0.5 text-[11px] text-ink-3">
                      {getPeriodLabel(r.period)} · {formatDateTime(r.created_at).slice(0, 10)}
                    </div>
                  </div>
                  <StatusBadge tone={meta.tone} dot size="sm">
                    {meta.label}
                  </StatusBadge>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-base font-bold text-ink">
                    {formatCurrency(r.total_amount, symbol)}
                  </span>
                  <PillButton
                    size="sm"
                    variant={r.status === 0 ? "primary" : "secondary"}
                    onClick={() => openDetail(r.trade_no)}
                  >
                    {r.status === 0 ? t("dash.goPay") : t("common.detail")}
                  </PillButton>
                </div>
              </div>
            );
          }}
        />
      </FlatCard>

      <FlatConfirmDialog
        open={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        onConfirm={handleCancelOrder}
        loading={cancelling}
        tone="danger"
        title={t("order.cancelConfirmTitle")}
        description={t("order.cancelConfirmDesc")}
        confirmLabel={t("order.cancelConfirmBtn")}
        cancelLabel={t("common.cancel")}
      />
    </div>
  );
}
