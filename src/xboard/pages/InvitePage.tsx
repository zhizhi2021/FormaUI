import { useEffect, useState } from "react";
import {
  FlatCard,
  FlatDataTable,
  FlatInput,
  FlatModal,
  PillButton,
  StatusBadge,
  type DataColumn,
} from "../../components/forma";
import { xboardApi } from "../api";
import { AnimatedCount, AnimatedPrice } from "../components/AnimatedPrice";
import { InviteInfinityCard } from "../components/InviteInfinityCard";
import { formatCurrency, formatDateTime } from "../format";
import { useI18n } from "../i18n";
import type {
  CommissionLogItem,
  InviteFetchResponse,
  UserCommConfig,
} from "../types";

type CommissionRow = Omit<CommissionLogItem, "id"> & { id: string };

export interface InvitePageProps {
  commConfig: UserCommConfig | null;
  onRefreshCore: () => Promise<void>;
  onNotify: (title: string, description?: string, tone?: "ok" | "danger" | "warn" | "accent") => void;
}

export function InvitePage({
  commConfig,
  onRefreshCore,
  onNotify,
}: InvitePageProps) {
  const { t } = useI18n();
  const [inviteData, setInviteData] = useState<InviteFetchResponse | null>(null);
  const [logs, setLogs] = useState<CommissionLogItem[]>([]);
  const [creating, setCreating] = useState(false);

  const [transferOpen, setTransferOpen] = useState(false);
  const [transferAmountYuan, setTransferAmountYuan] = useState("");
  const [transferring, setTransferring] = useState(false);

  const [withdrawOpen, setWithdrawOpen] = useState(false);
  const [withdrawMethod, setWithdrawMethod] = useState(
    commConfig?.withdraw_methods?.[0] ?? "Alipay"
  );
  const [withdrawAccount, setWithdrawAccount] = useState("");
  const [withdrawing, setWithdrawing] = useState(false);

  const symbol = commConfig?.currency_symbol || "¥";

  useEffect(() => {
    const methods = commConfig?.withdraw_methods;
    if (Array.isArray(methods) && methods.length > 0 && !methods.includes(withdrawMethod)) {
      setWithdrawMethod(methods[0]);
    }
  }, [commConfig?.withdraw_methods, withdrawMethod]);

  const loadAll = async () => {
    const [info, details] = await Promise.all([
      xboardApi.getInviteInfo().catch(() => null),
      xboardApi.getCommissionDetails(1, 100).catch(() => ({ data: [], total: 0 })),
    ]);
    setInviteData(info);
    setLogs(Array.isArray(details.data) ? details.data : []);
  };

  useEffect(() => {
    void loadAll();
  }, []);

  const stat = inviteData?.stat ?? [0, 0, 0, 0, 0];
  const baseUrl =
    typeof window !== "undefined" ? `${window.location.origin}/#/register?code=` : "";

  const handleGenerateCode = async () => {
    setCreating(true);
    try {
      await xboardApi.generateInviteCode();
      await loadAll();
      onNotify(t("invite.codeCreated"), undefined, "ok");
    } catch (err) {
      onNotify(t("invite.codeCreateFail"), err instanceof Error ? err.message : undefined, "danger");
    } finally {
      setCreating(false);
    }
  };

  const handleTransfer = async () => {
    const yuan = Number(transferAmountYuan);
    if (!Number.isFinite(yuan) || yuan <= 0) {
      onNotify(t("invite.transferInvalid"), undefined, "warn");
      return;
    }
    setTransferring(true);
    try {
      await xboardApi.transferCommission(Math.round(yuan * 100));
      setTransferOpen(false);
      setTransferAmountYuan("");
      await Promise.all([loadAll(), onRefreshCore()]);
      onNotify(t("invite.transferOk"), t("invite.transferOkDesc"), "ok");
    } catch (err) {
      onNotify(t("invite.transferFail"), err instanceof Error ? err.message : undefined, "danger");
    } finally {
      setTransferring(false);
    }
  };

  const handleWithdraw = async () => {
    if (!withdrawAccount.trim()) {
      onNotify(t("invite.withdrawInvalid"), undefined, "warn");
      return;
    }
    setWithdrawing(true);
    try {
      await xboardApi.withdrawCommission(withdrawMethod, withdrawAccount.trim());
      setWithdrawOpen(false);
      setWithdrawAccount("");
      onNotify(t("invite.withdrawOk"), t("invite.withdrawOkDesc"), "ok");
    } catch (err) {
      onNotify(t("invite.withdrawFail"), err instanceof Error ? err.message : undefined, "danger");
    } finally {
      setWithdrawing(false);
    }
  };

  const logColumns: DataColumn<CommissionRow>[] = [
    {
      key: "trade_no",
      label: t("invite.colOrder"),
      render: (r) => <span className="font-mono text-xs text-ink">{r.trade_no}</span>,
    },
    {
      key: "order_amount",
      label: t("invite.colPaid"),
      align: "right",
      render: (r) => (
        <span className="font-mono text-xs text-ink-2">
          {formatCurrency(r.order_amount, symbol)}
        </span>
      ),
    },
    {
      key: "get_amount",
      label: t("invite.colCommission"),
      align: "right",
      sortable: true,
      sortValue: (r) => r.get_amount,
      render: (r) => (
        <span className="font-mono text-sm font-semibold text-ok">
          +{formatCurrency(r.get_amount, symbol)}
        </span>
      ),
    },
    {
      key: "created_at",
      label: t("invite.colTime"),
      align: "right",
      sortable: true,
      sortValue: (r) => r.created_at,
      render: (r) => (
        <span className="font-mono text-xs text-ink-3">
          {formatDateTime(r.created_at)}
        </span>
      ),
    },
  ];

  return (
    <div className="grid min-w-0 gap-4">
      {/* Commission summary + pure kinetic referral sculpture card (aligned 8/4 grid) */}
      <div className="grid min-w-0 gap-5 xl:grid-cols-12">
        <FlatCard variant="surface" radius="xl" padding="lg" className="xl:col-span-8">
          <div className="flex h-full flex-col justify-between gap-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="text-xs text-ink-3">{t("invite.available")}</div>
                <div className="mt-1 text-3xl font-bold tracking-tight text-accent">
                  <AnimatedPrice cents={stat[4]} symbol={symbol} />
                </div>
                {commConfig?.commission_distribution_enable === 1 && (
                  <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[11px] text-ink-3">
                    <span>{t("invite.tierDist")}</span>
                    {commConfig.commission_distribution_l1 ? (
                      <StatusBadge tone="neutral" size="sm">
                        L1 {commConfig.commission_distribution_l1}%
                      </StatusBadge>
                    ) : null}
                    {commConfig.commission_distribution_l2 ? (
                      <StatusBadge tone="neutral" size="sm">
                        L2 {commConfig.commission_distribution_l2}%
                      </StatusBadge>
                    ) : null}
                    {commConfig.commission_distribution_l3 ? (
                      <StatusBadge tone="neutral" size="sm">
                        L3 {commConfig.commission_distribution_l3}%
                      </StatusBadge>
                    ) : null}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                <PillButton variant="secondary" size="sm" onClick={() => setTransferOpen(true)}>
                  {t("invite.transferBtn")}
                </PillButton>
                {commConfig?.withdraw_close !== 1 && (
                  <PillButton variant="primary" size="sm" onClick={() => setWithdrawOpen(true)}>
                    {t("invite.withdrawBtn")}
                  </PillButton>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-[18px] bg-bg px-4 py-3">
              <div className="text-[11px] text-ink-3">{t("invite.statUsers")}</div>
              <div className="mt-1 text-lg font-bold text-ink">
                <AnimatedCount value={stat[0]} />
              </div>
            </div>
            <div className="rounded-[18px] bg-bg px-4 py-3">
              <div className="text-[11px] text-ink-3">{t("invite.statRate")}</div>
              <div className="mt-1 text-lg font-bold text-ink">
                <AnimatedCount value={stat[3]} suffix="%" delayMs={45} />
              </div>
            </div>
            <div className="rounded-[18px] bg-bg px-4 py-3">
              <div className="text-[11px] text-ink-3">{t("invite.statPending")}</div>
              <div className="mt-1 text-lg font-bold text-ink">
                <AnimatedPrice cents={stat[2]} symbol={symbol} delayMs={90} />
              </div>
            </div>
            <div className="rounded-[18px] bg-bg px-4 py-3">
              <div className="text-[11px] text-ink-3">{t("invite.statTotal")}</div>
              <div className="mt-1 text-lg font-bold text-ok">
                <AnimatedPrice cents={stat[1]} symbol={symbol} delayMs={135} />
              </div>
            </div>
          </div>
        </div>
        </FlatCard>

        <div className="hidden min-w-0 xl:col-span-4 xl:block">
          <InviteInfinityCard />
        </div>
      </div>

      {/* Invite Codes (single place for codes & links) + Commission Logs */}
      <div className="grid min-w-0 gap-4 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-5">
          <FlatCard
            variant="surface"
            radius="xl"
            padding="md"
            title={t("invite.codesTitle")}
            description={t("invite.codesDesc")}
            action={
              <PillButton size="sm" variant="primary" loading={creating} onClick={handleGenerateCode}>
                {t("invite.generateBtn")}
              </PillButton>
            }
          >
            <div className="space-y-2.5">
              {(inviteData?.codes ?? []).map((item, idx) => (
                <div
                  key={item.code}
                  style={{ animationDelay: `${Math.min(idx * 35, 160)}ms` }}
                  className="forma-card-in flex items-center justify-between gap-3 rounded-[18px] bg-bg px-4 py-3"
                >
                  <div className="min-w-0">
                    <div className="font-mono text-sm font-bold text-ink">{item.code}</div>
                    <div className="mt-0.5 text-[11px] text-ink-3">
                      {t("invite.visits", {
                        count: item.pv,
                        date: formatDateTime(item.created_at).slice(0, 10),
                      })}
                    </div>
                  </div>
                  <PillButton
                    size="sm"
                    variant="secondary"
                    className="shrink-0"
                    onClick={() => {
                      const url = `${baseUrl}${item.code}`;
                      void navigator.clipboard?.writeText(url);
                      onNotify(t("invite.codeCopied"), item.code, "ok");
                    }}
                  >
                    {t("common.copyLink")}
                  </PillButton>
                </div>
              ))}
              {(!inviteData || inviteData.codes.length === 0) && (
                <div className="py-6 text-center text-xs text-ink-3">
                  {t("invite.noCodes")}
                </div>
              )}
            </div>
          </FlatCard>
        </div>

        <div className="min-w-0 lg:col-span-7">
          <FlatCard
            variant="surface"
            radius="xl"
            padding="md"
            title={t("invite.logsTitle")}
            className="min-w-0"
            action={
              <StatusBadge tone="neutral" dot={false}>
                {t("common.itemsCount", { count: logs.length })}
              </StatusBadge>
            }
          >
            <FlatDataTable<CommissionRow>
              columns={logColumns}
              rows={logs.map((l) => ({ ...l, id: String(l.id) }))}
              pageSize={6}
              emptyText={t("invite.noLogs")}
              renderMobileCard={(r) => (
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="truncate font-mono text-xs font-semibold text-ink">
                      {r.trade_no}
                    </div>
                    <div className="mt-0.5 text-[11px] text-ink-3">
                      {formatDateTime(r.created_at).slice(0, 10)}
                    </div>
                  </div>
                  <span className="shrink-0 font-mono text-sm font-bold text-ok">
                    +{formatCurrency(r.get_amount, symbol)}
                  </span>
                </div>
              )}
            />
          </FlatCard>
        </div>
      </div>

      {/* Transfer commission modal */}
      <FlatModal
        open={transferOpen}
        onClose={() => setTransferOpen(false)}
        title={t("invite.transferModalTitle")}
        description={t("invite.transferModalDesc", {
          amount: formatCurrency(stat[4], symbol),
        })}
        size="sm"
        footer={
          <div className="flex justify-end gap-2">
            <PillButton variant="ghost" onClick={() => setTransferOpen(false)}>
              {t("common.cancel")}
            </PillButton>
            <PillButton variant="primary" loading={transferring} onClick={handleTransfer}>
              {t("invite.transferConfirm")}
            </PillButton>
          </div>
        }
      >
        <FlatInput
          label={t("invite.transferAmountLabel", { symbol })}
          inputMode="decimal"
          placeholder={t("invite.transferPlaceholder")}
          value={transferAmountYuan}
          onChange={(e) => setTransferAmountYuan(e.target.value)}
        />
      </FlatModal>

      {/* Withdraw modal */}
      <FlatModal
        open={withdrawOpen}
        onClose={() => setWithdrawOpen(false)}
        title={t("invite.withdrawModalTitle")}
        description={t("invite.withdrawModalDesc", {
          amount: formatCurrency(stat[4], symbol),
        })}
        size="sm"
        footer={
          <div className="flex justify-end gap-2">
            <PillButton variant="ghost" onClick={() => setWithdrawOpen(false)}>
              {t("common.cancel")}
            </PillButton>
            <PillButton variant="primary" loading={withdrawing} onClick={handleWithdraw}>
              {t("invite.withdrawSubmit")}
            </PillButton>
          </div>
        }
      >
        <div className="space-y-4">
          <div className="space-y-2">
            <div className="text-xs font-medium text-ink-2">{t("invite.withdrawMethod")}</div>
            <div className="flex flex-wrap gap-2">
              {(commConfig?.withdraw_methods ?? ["Alipay", "USDT"]).map((m) => {
                const active = withdrawMethod === m;
                return (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setWithdrawMethod(m)}
                    className={`cursor-pointer rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                      active
                        ? "bg-accent text-accent-fg"
                        : "bg-bg text-ink-2 hover:bg-surface-2 hover:text-ink"
                    }`}
                  >
                    {m}
                  </button>
                );
              })}
            </div>
          </div>
          <FlatInput
            label={t("invite.withdrawAccount")}
            placeholder={t("invite.withdrawAccountPlaceholder")}
            value={withdrawAccount}
            onChange={(e) => setWithdrawAccount(e.target.value)}
          />
        </div>
      </FlatModal>
    </div>
  );
}
