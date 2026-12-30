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
import { GiftVoucherArtwork } from "../components/PageVisuals";
import { formatDateTime, formatGiftReward } from "../format";
import { useI18n } from "../i18n";
import type {
  GiftCardCheckResult,
  GiftCardDetailItem,
  GiftCardHistoryItem,
  UserCommConfig,
} from "../types";

type HistoryRow = Omit<GiftCardHistoryItem, "id"> & { id: string };

export interface GiftCardPageProps {
  commConfig?: UserCommConfig | null;
  onRefreshCore: () => Promise<void>;
  onNotify: (title: string, description?: string, tone?: "ok" | "danger" | "warn" | "accent") => void;
}

export function GiftCardPage({ commConfig, onRefreshCore, onNotify }: GiftCardPageProps) {
  const { t } = useI18n();
  const symbol = commConfig?.currency_symbol || "¥";
  const [code, setCode] = useState("");
  const [checking, setChecking] = useState(false);
  const [redeeming, setRedeeming] = useState(false);
  const [preview, setPreview] = useState<GiftCardCheckResult | null>(null);
  const [history, setHistory] = useState<GiftCardHistoryItem[]>([]);
  const [activeDetail, setActiveDetail] = useState<GiftCardDetailItem | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  const openDetail = async (id: number) => {
    setLoadingDetail(true);
    try {
      const detail = await xboardApi.getGiftCardDetail(id);
      setActiveDetail(detail);
    } catch (err) {
      onNotify(t("common.actionFailed"), err instanceof Error ? err.message : undefined, "danger");
    } finally {
      setLoadingDetail(false);
    }
  };

  const loadHistory = async () => {
    const res = await xboardApi.getGiftCardHistory(1, 100).catch(() => ({
      data: [],
      pagination: { current_page: 1, last_page: 1, per_page: 100, total: 0 },
    }));
    setHistory(Array.isArray(res.data) ? res.data : []);
  };

  useEffect(() => {
    void loadHistory();
  }, []);

  const handleCheck = async () => {
    if (!code.trim()) {
      onNotify(t("gift.errEmpty"), undefined, "danger");
      return;
    }
    setChecking(true);
    try {
      const res = await xboardApi.checkGiftCard(code.trim());
      setPreview(res);
      if (!res.can_redeem && res.reason) {
        onNotify(t("gift.warnUnavailable"), res.reason, "warn");
      }
    } catch (err) {
      setPreview(null);
      onNotify(t("gift.errCheck"), err instanceof Error ? err.message : undefined, "danger");
    } finally {
      setChecking(false);
    }
  };

  const handleRedeem = async () => {
    if (!code.trim()) return;
    setRedeeming(true);
    try {
      const res = await xboardApi.redeemGiftCard(code.trim());
      const planName = preview?.code_info.plan_info?.name;
      const rewardSummary = Object.entries(res.rewards ?? {})
        .map(([k, v]) => formatGiftReward(k, v, symbol, planName))
        .filter((x): x is string => Boolean(x))
        .join(" · ");
      setPreview(null);
      setCode("");
      await Promise.all([loadHistory(), onRefreshCore()]);
      onNotify(
        t("gift.redeemOk"),
        rewardSummary || res.message || res.template_name,
        "ok"
      );
    } catch (err) {
      onNotify(t("gift.redeemFail"), err instanceof Error ? err.message : undefined, "danger");
    } finally {
      setRedeeming(false);
    }
  };

  const columns: DataColumn<HistoryRow>[] = [
    {
      key: "code",
      label: t("gift.colCode"),
      render: (r) => <span className="font-mono text-xs font-semibold text-ink">{r.code}</span>,
    },
    {
      key: "template_name",
      label: t("gift.colName"),
      render: (r) => (
        <div className="space-y-0.5">
          <div className="text-sm font-medium text-ink">{r.template_name}</div>
          <StatusBadge tone="neutral" size="sm">
            {r.template_type_name || r.template_type}
          </StatusBadge>
        </div>
      ),
    },
    {
      key: "rewards",
      label: t("gift.colReward"),
      render: (r) => (
        <span className="font-mono text-xs text-ok">
          {Object.entries(r.rewards_given ?? {})
            .map(([k, v]) => formatGiftReward(k, v, symbol))
            .filter((x): x is string => Boolean(x))
            .join(" · ") || t("gift.rewardIssued")}
        </span>
      ),
    },
    {
      key: "created_at",
      label: t("gift.colTime"),
      align: "right",
      render: (r) => (
        <span className="font-mono text-xs text-ink-3">
          {formatDateTime(r.created_at)}
        </span>
      ),
    },
    {
      key: "action",
      label: t("order.colAction"),
      align: "right",
      render: (r) => (
        <PillButton
          size="sm"
          variant="secondary"
          disabled={loadingDetail}
          onClick={() => openDetail(Number(r.id))}
        >
          {t("common.detail")}
        </PillButton>
      ),
    },
  ];

  return (
    <div className="grid min-w-0 gap-4">
      <FlatCard variant="surface" radius="xl" padding="lg">
        <div className="grid items-center gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-end">
            <div className="flex-1">
              <FlatInput
                label={t("gift.codeLabel")}
                placeholder={t("gift.codePlaceholder")}
                value={code}
                onChange={(e) => {
                  setCode(e.target.value);
                  setPreview(null);
                }}
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
              />
            </div>
            <PillButton variant="primary" loading={checking} onClick={handleCheck}>
              {t("gift.checkBtn")}
            </PillButton>
          </div>

          {preview && (
            <div className="space-y-4 rounded-[22px] border border-surface-2 bg-bg p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-base font-bold text-ink">
                      {preview.code_info.template?.name ||
                        preview.code_info.template_name ||
                        t("gift.defaultName")}
                    </span>
                    {(preview.code_info.template?.type_name ||
                      preview.code_info.template_type_name) && (
                      <StatusBadge tone="neutral" size="sm">
                        {preview.code_info.template?.type_name ||
                          preview.code_info.template_type_name}
                      </StatusBadge>
                    )}
                  </div>
                  {(preview.code_info.template?.description ||
                    preview.code_info.description) && (
                    <p className="mt-1 text-xs text-ink-2">
                      {preview.code_info.template?.description ||
                        preview.code_info.description}
                    </p>
                  )}
                </div>
                <StatusBadge tone={preview.can_redeem ? "ok" : "danger"} dot>
                  {preview.can_redeem ? t("gift.canRedeem") : t("gift.cannotRedeem")}
                </StatusBadge>
              </div>

              {preview.code_info.plan_info?.name && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-[16px] bg-surface px-4 py-3 text-xs">
                  <span className="font-semibold text-ink">
                    {preview.code_info.plan_info.name}
                  </span>
                  <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-ink-3">
                    {preview.code_info.plan_info.transfer_enable ? (
                      <span>{preview.code_info.plan_info.transfer_enable} GB</span>
                    ) : null}
                    {preview.code_info.plan_info.speed_limit ? (
                      <span>{preview.code_info.plan_info.speed_limit} Mbps</span>
                    ) : null}
                    {preview.code_info.plan_info.device_limit ? (
                      <span>
                        {t("common.devicesUnit", {
                          count: preview.code_info.plan_info.device_limit,
                        })}
                      </span>
                    ) : null}
                  </div>
                </div>
              )}

              <div className="flex flex-wrap gap-2">
                {Object.entries(preview.reward_preview ?? {})
                  .map(([k, v]) => ({
                    k,
                    label: formatGiftReward(
                      k,
                      v,
                      symbol,
                      preview.code_info.plan_info?.name
                    ),
                  }))
                  .filter((item): item is { k: string; label: string } => Boolean(item.label))
                  .map(({ k, label }) => (
                    <StatusBadge key={k} tone="accent">
                      {label}
                    </StatusBadge>
                  ))}
              </div>

              {!preview.can_redeem && preview.reason && (
                <p className="text-xs font-medium text-warn">{preview.reason}</p>
              )}

              <div className="flex justify-end">
                <PillButton
                  variant="primary"
                  disabled={!preview.can_redeem}
                  loading={redeeming}
                  onClick={handleRedeem}
                >
                  {t("gift.redeemNow")}
                </PillButton>
              </div>
            </div>
          )}
          </div>

          <div className="hidden lg:col-span-5 lg:block">
            <GiftVoucherArtwork active={Boolean(preview?.can_redeem || code.trim())} />
          </div>
        </div>
      </FlatCard>

      <FlatCard variant="surface" radius="lg" padding="md" title={t("gift.historyTitle")} className="min-w-0">
        <FlatDataTable<HistoryRow>
          columns={columns}
          rows={history.map((h) => ({ ...h, id: String(h.id) }))}
          pageSize={8}
          emptyText={t("gift.emptyHistory")}
          renderMobileCard={(r) => (
            <button
              type="button"
              onClick={() => openDetail(Number(r.id))}
              className="flex w-full cursor-pointer items-center justify-between gap-3 text-left"
            >
              <div className="min-w-0">
                <div className="truncate text-sm font-semibold text-ink">
                  {r.template_name}
                </div>
                <div className="mt-0.5 font-mono text-[11px] text-ink-3">
                  {formatDateTime(r.created_at).slice(0, 10)}
                </div>
              </div>
              <span className="shrink-0 font-mono text-xs font-semibold text-ok">
                {Object.entries(r.rewards_given ?? {})
                  .map(([k, v]) => formatGiftReward(k, v, symbol))
                  .filter((x): x is string => Boolean(x))
                  .join(" · ") || t("gift.rewardIssued")}
              </span>
            </button>
          )}
        />
      </FlatCard>

      <FlatModal
        open={Boolean(activeDetail)}
        onClose={() => setActiveDetail(null)}
        title={activeDetail?.template?.name || t("gift.detailTitle")}
        description={
          activeDetail ? formatDateTime(activeDetail.created_at) : undefined
        }
        size="sm"
        footer={
          <PillButton variant="primary" onClick={() => setActiveDetail(null)}>
            {t("common.close")}
          </PillButton>
        }
      >
        {activeDetail && (
          <div className="space-y-4 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              {activeDetail.template?.type_name && (
                <StatusBadge tone="neutral" size="sm">
                  {activeDetail.template.type_name}
                </StatusBadge>
              )}
              {activeDetail.multiplier_applied && activeDetail.multiplier_applied > 1 && (
                <StatusBadge tone="accent" size="sm">
                  {t("gift.multiplier")} {activeDetail.multiplier_applied}x
                </StatusBadge>
              )}
            </div>
            {activeDetail.template?.description && (
              <p className="leading-relaxed text-ink-2">
                {activeDetail.template.description}
              </p>
            )}
            <div className="space-y-2 rounded-[16px] bg-bg p-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-ink-3">{t("gift.colCode")}</span>
                <span className="font-mono font-semibold text-ink">{activeDetail.code}</span>
              </div>
              <div className="flex items-start justify-between gap-2">
                <span className="shrink-0 text-ink-3">{t("gift.colReward")}</span>
                <div className="flex flex-wrap justify-end gap-1.5">
                  {Object.entries(activeDetail.rewards_given ?? {})
                    .map(([k, v]) => ({ k, label: formatGiftReward(k, v, symbol) }))
                    .filter((item): item is { k: string; label: string } => Boolean(item.label))
                    .map(({ k, label }) => (
                      <StatusBadge key={k} tone="ok" size="sm">
                        {label}
                      </StatusBadge>
                    ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </FlatModal>
    </div>
  );
}
