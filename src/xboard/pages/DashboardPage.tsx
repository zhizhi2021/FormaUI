import { useEffect, useMemo, useState } from "react";
import {
  FlatAlertBanner,
  FlatCard,
  FlatConfirmDialog,
  FlatCopyPill,
  FlatModal,
  FlatPopoverMenu,
  FlatProgressBar,
  NotchCard,
  PillBarChart,
  PillButton,
  SculptedEmptyState,
  StatusBadge,
} from "../../components/forma";
import { xboardApi } from "../api";
import { useI18n } from "../i18n";
import { AnimatedPrice } from "../components/AnimatedPrice";
import {
  IconClash,
  IconHiddify,
  IconKaring,
  IconLoon,
  IconQuantumultX,
  IconShadowrocket,
  IconSingbox,
  IconStash,
  IconSurfboard,
  IconSurge,
  IconV2Box,
  IconV2rayNG,
} from "../components/ClientIcons";
import { QrCodeBox } from "../components/QrCodeBox";
import { SculptedGlobeCard } from "../components/SculptedGlobeCard";
import { IconQr, IconRefresh } from "../components/XboardIcons";
import {
  buildClientImportUrl,
  daysUntil,
  formatBytes,
  formatDate,
  type ClientImportTarget,
} from "../format";
import type {
  NoticeItem,
  TrafficLogItem,
  UserCommConfig,
  UserInfo,
  UserStat,
  UserSubscribe,
  XboardPage,
} from "../types";

export interface DashboardPageProps {
  siteName: string;
  user: UserInfo | null;
  subscribe: UserSubscribe | null;
  stat: UserStat;
  commConfig: UserCommConfig | null;
  notices: NoticeItem[];
  onOpenNotice: (notice?: NoticeItem) => void;
  onNavigate: (page: XboardPage) => void;
  onRefreshCore: () => Promise<void>;
  onNotify: (title: string, description?: string, tone?: "ok" | "danger" | "warn" | "accent") => void;
}

const CLIENT_TARGETS: Array<{
  id: ClientImportTarget;
  clientName: string;
  platform: string;
  separatorBefore?: boolean;
  icon: React.ReactNode;
}> = [
  { id: "clash", clientName: "Clash Verge", platform: "Clash", icon: <IconClash /> },
  { id: "singbox", clientName: "Sing-box", platform: "All", icon: <IconSingbox /> },
  { id: "hiddify", clientName: "Hiddify", platform: "All", icon: <IconHiddify /> },
  { id: "karing", clientName: "Karing", platform: "All", icon: <IconKaring /> },
  { id: "shadowrocket", clientName: "Shadowrocket", platform: "iOS", separatorBefore: true, icon: <IconShadowrocket /> },
  { id: "surge", clientName: "Surge", platform: "Apple", icon: <IconSurge /> },
  { id: "stash", clientName: "Stash", platform: "Apple", icon: <IconStash /> },
  { id: "loon", clientName: "Loon", platform: "iOS", icon: <IconLoon /> },
  { id: "quantumultx", clientName: "Quantumult X", platform: "iOS", icon: <IconQuantumultX /> },
  { id: "v2box", clientName: "V2Box", platform: "iOS", icon: <IconV2Box /> },
  { id: "surfboard", clientName: "Surfboard", platform: "Android", separatorBefore: true, icon: <IconSurfboard /> },
  { id: "v2rayng", clientName: "v2rayNG", platform: "Android", icon: <IconV2rayNG /> },
];

export function DashboardPage({
  siteName,
  user,
  subscribe,
  stat,
  commConfig,
  notices,
  onOpenNotice,
  onNavigate,
  onRefreshCore,
  onNotify,
}: DashboardPageProps) {
  const { t } = useI18n();
  const [trafficLogs, setTrafficLogs] = useState<TrafficLogItem[]>([]);
  const [qrOpen, setQrOpen] = useState(false);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [resetting, setResetting] = useState(false);

  const currencySymbol = commConfig?.currency_symbol || "¥";

  useEffect(() => {
    let active = true;
    xboardApi
      .getTrafficLog()
      .then((logRes) => {
        if (active) setTrafficLogs(Array.isArray(logRes) ? logRes : []);
      })
      .catch(() => {
        if (active) setTrafficLogs([]);
      });
    return () => {
      active = false;
    };
  }, []);

  const usedBytes = (subscribe?.u ?? 0) + (subscribe?.d ?? 0);
  const totalBytes = subscribe?.transfer_enable ?? 0;
  const remainingBytes = Math.max(0, totalBytes - usedBytes);
  const usedPercent =
    totalBytes > 0 ? Math.min(100, Math.round((usedBytes / totalBytes) * 100)) : 0;
  const remainDays = daysUntil(subscribe?.expired_at);
  const resetDays =
    subscribe?.reset_day !== null && subscribe?.reset_day !== undefined
      ? subscribe.reset_day
      : daysUntil(subscribe?.next_reset_at);

  const chartSeries = useMemo(() => {
    const sorted = [...trafficLogs]
      .sort((a, b) => a.record_at - b.record_at)
      .slice(-14);
    const toGb = (item: TrafficLogItem) =>
      Number(
        (((item.u + item.d) / 1024 / 1024 / 1024) * Number(item.server_rate || 1)).toFixed(2)
      );
    const weekly = sorted.slice(-7).map((item) => ({
      label: formatDate(item.record_at).slice(5),
      value: toGb(item),
    }));
    const monthly = sorted.map((item) => ({
      label: formatDate(item.record_at).slice(5),
      value: toGb(item),
    }));
    return {
      weekly: weekly.length ? weekly : [{ label: "—", value: 0 }],
      monthly: monthly.length ? monthly : [{ label: "—", value: 0 }],
    };
  }, [trafficLogs]);

  const handleResetSecurity = async () => {
    setResetting(true);
    try {
      await xboardApi.resetSecurity();
      await onRefreshCore();
      setResetConfirmOpen(false);
      onNotify(t("dash.resetOk"), t("dash.resetOkDesc"), "ok");
    } catch (err) {
      onNotify(t("dash.resetFail"), err instanceof Error ? err.message : t("common.tryLater"), "danger");
    } finally {
      setResetting(false);
    }
  };

  const hasPlan = Boolean(subscribe?.plan_id && subscribe?.plan);
  const latestNotice = notices[0] ?? null;

  return (
    <div className="grid min-w-0 gap-4">
      {latestNotice && (
        <button
          type="button"
          onClick={() => onOpenNotice(latestNotice)}
          className="group flex w-full cursor-pointer items-center justify-between gap-3 rounded-[20px] bg-surface px-4 py-3 text-left transition-[background-color,transform] duration-200 ease-atelier hover:bg-surface-2 active:scale-[0.995] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <StatusBadge tone="accent" size="sm" dot={false}>
              {latestNotice.tags?.[0] || t("header.demoBanner")}
            </StatusBadge>
            <span className="truncate text-sm font-medium text-ink">
              {latestNotice.title}
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-2 text-ink-3">
            {notices.length > 1 && (
              <span className="hidden rounded-full bg-bg px-2 py-0.5 font-mono text-[10px] font-medium text-ink-2 sm:inline">
                {t("common.itemsCount", { count: notices.length })}
              </span>
            )}
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="shrink-0 transition-[transform,color] duration-200 ease-atelier group-hover:translate-x-0.5 group-hover:text-ink"
            >
              <path d="m9 18 6-6-6-6" />
            </svg>
          </div>
        </button>
      )}
      {user?.banned === 1 && (
        <FlatAlertBanner
          tone="danger"
          badgeLabel={t("dash.bannedBadge")}
          title={t("dash.bannedTitle")}
        />
      )}
      {hasPlan && remainDays !== null && remainDays <= 0 && (
        <FlatAlertBanner
          tone="danger"
          badgeLabel={t("common.expired")}
          title={t("dash.expiredAlert")}
          action={
            <PillButton size="sm" variant="primary" onClick={() => onNavigate("plan")}>
              {t("dash.buyPlan")}
            </PillButton>
          }
        />
      )}
      {hasPlan && (remainDays === null || remainDays > 0) && totalBytes > 0 && usedPercent >= 100 && (
        <FlatAlertBanner
          tone="warn"
          badgeLabel="100%"
          title={t("dash.trafficOutAlert")}
          action={
            <PillButton size="sm" variant="primary" onClick={() => onNavigate("plan")}>
              {t("dash.buyPlan")}
            </PillButton>
          }
        />
      )}
      {(stat[0] > 0 || stat[1] > 0) && (
        <div className="grid gap-3 md:grid-cols-2">
          {stat[0] > 0 && (
            <FlatAlertBanner
              tone="warn"
              badgeLabel={t("dash.unpaidBadge")}
              title={t("dash.unpaidTitle", { count: stat[0] })}
              action={
                <PillButton size="sm" variant="primary" onClick={() => onNavigate("order")}>
                  {t("dash.goPay")}
                </PillButton>
              }
            />
          )}
          {stat[1] > 0 && (
            <FlatAlertBanner
              tone="accent"
              badgeLabel={t("dash.ticketBadge")}
              title={t("dash.ticketTitle", { count: stat[1] })}
              action={
                <PillButton size="sm" variant="secondary" onClick={() => onNavigate("ticket")}>
                  {t("dash.viewTicket")}
                </PillButton>
              }
            />
          )}
        </div>
      )}

      {/* Row 1: Subscription Card + Clean Stacked Wallet Cards */}
      <div className="grid min-w-0 gap-5 xl:grid-cols-12">
        <div className="min-w-0 xl:col-span-8">
          {hasPlan && subscribe ? (
            <NotchCard
              actionLabel={t("dash.viewPlansAria")}
              onActionClick={() => onNavigate("plan")}
              notchPosition="top-right"
              className="h-full min-h-[296px] min-w-0 sm:p-8 max-sm:p-5!"
            >
              <div className="flex h-full flex-col justify-between gap-6">
                <div className="pr-16 sm:pr-20">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-xl font-bold tracking-tight text-ink">
                      {subscribe.plan?.name}
                    </h2>
                    <StatusBadge
                      tone={
                        remainDays !== null && remainDays <= 0
                          ? "danger"
                          : remainDays !== null && remainDays <= 3
                          ? "warn"
                          : "ok"
                      }
                      dot
                    >
                      {remainDays === null
                        ? t("common.forever")
                        : remainDays > 0
                        ? t("common.daysLeft", { days: remainDays })
                        : t("common.expired")}
                    </StatusBadge>
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-xs text-ink-2">
                    <span>{t("dash.expireAt", { date: formatDate(subscribe.expired_at) })}</span>
                    {resetDays !== null && resetDays >= 0 && (
                      <span>{t("dash.resetInDays", { days: resetDays })}</span>
                    )}
                    {subscribe.speed_limit ? <span>{subscribe.speed_limit} Mbps</span> : null}
                    {subscribe.device_limit ? (
                      <span>{t("common.devicesUnit", { count: subscribe.device_limit })}</span>
                    ) : null}
                  </div>
                </div>

                {/* Traffic progress */}
                <div className="rounded-[20px] bg-bg p-4">
                  <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2 text-xs">
                    <span className="text-ink-2">
                      {t("dash.usedLabel")}{" "}
                      <strong className="font-mono text-ink">{formatBytes(usedBytes)}</strong> /{" "}
                      <span className="font-mono">{formatBytes(totalBytes)}</span>
                    </span>
                    <span className="font-mono font-semibold text-accent">
                      {t("dash.remainLabel")} {formatBytes(remainingBytes)}
                    </span>
                  </div>
                  <FlatProgressBar
                    value={usedPercent}
                    showValue={false}
                    tone={usedPercent >= 90 ? "danger" : usedPercent >= 75 ? "warn" : "accent"}
                  />
                  <div className="mt-2 flex items-center justify-between text-[11px] text-ink-3">
                    <span>
                      {t("dash.uploadDownload", {
                        up: formatBytes(subscribe.u),
                        down: formatBytes(subscribe.d),
                      })}
                    </span>
                    <span className="font-mono">{usedPercent}%</span>
                  </div>
                </div>

                {/* Subscribe Controls + One-Click Import Dropdown (stacks cleanly on mobile) */}
                <div className="flex flex-wrap items-center gap-2">
                  <div className="w-full min-w-0 sm:w-auto sm:min-w-[220px] sm:flex-1">
                    <FlatCopyPill
                      value={subscribe.subscribe_url}
                      label={t("dash.subUrlLabel")}
                      copyText={t("common.copy")}
                      copiedText={t("common.copied")}
                      onCopied={() =>
                        onNotify(t("dash.subUrlCopied"), t("dash.subUrlCopiedDesc"), "ok")
                      }
                      className="w-full justify-between"
                    />
                  </div>

                  <FlatPopoverMenu
                    align="left"
                    trigger={
                      <span className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-accent px-4 text-xs font-semibold text-accent-fg transition-opacity hover:opacity-90">
                        {t("dash.quickImport")}
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="m6 9 6 6 6-6" />
                        </svg>
                      </span>
                    }
                    items={CLIENT_TARGETS.map((c) => ({
                      id: c.id,
                      label: c.clientName,
                      shortcut: c.platform,
                      separatorBefore: c.separatorBefore,
                      icon: c.icon,
                      onSelect: () => {
                        window.location.href = buildClientImportUrl(
                          c.id,
                          subscribe.subscribe_url,
                          siteName
                        );
                      },
                    }))}
                  />

                  <PillButton
                    size="sm"
                    variant="secondary"
                    leadingIcon={<IconQr />}
                    onClick={() => setQrOpen(true)}
                  >
                    {t("dash.qrCode")}
                  </PillButton>
                  <PillButton
                    size="sm"
                    variant="ghost"
                    leadingIcon={<IconRefresh />}
                    onClick={() => setResetConfirmOpen(true)}
                  >
                    {t("common.reset")}
                  </PillButton>
                </div>
              </div>
            </NotchCard>
          ) : (
            <FlatCard
              variant="surface"
              radius="xl"
              padding="lg"
              className="flex h-full min-h-[296px] items-center justify-center"
            >
              <SculptedEmptyState
                compact
                surface="surface"
                title={t("dash.noPlanTitle")}
                description={t("dash.noPlanDesc")}
                action={
                  <PillButton variant="primary" size="sm" onClick={() => onNavigate("plan")}>
                    {t("dash.buyPlan")}
                  </PillButton>
                }
              />
            </FlatCard>
          )}
        </div>

        {/* Clean balance & commission cards (2-column single row on mobile, stacked on xl; z-10 prevents NotchCard fillet bleed) */}
        <div className="relative z-10 grid min-w-0 grid-cols-2 gap-3 sm:gap-4 xl:col-span-4 xl:grid-cols-1">
          <FlatCard
            variant="surface"
            radius="xl"
            padding="none"
            className="flex flex-col justify-between gap-2.5 p-4 sm:gap-3.5 sm:p-5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-ink-3">{t("dash.balanceTitle")}</span>
              <PillButton
                size="sm"
                variant="secondary"
                className="h-7 px-2.5 text-[11px] sm:h-8 sm:px-3.5 sm:text-xs"
                onClick={() => onNavigate("gift-card")}
              >
                <span className="sm:hidden">{t("dash.rechargeShort")}</span>
                <span className="hidden sm:inline">{t("dash.rechargeFull")}</span>
              </PillButton>
            </div>
            <div>
              <div className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                <AnimatedPrice cents={user?.balance} symbol={currencySymbol} />
              </div>
              <div className="mt-1 truncate text-[11px] text-ink-3 sm:text-xs">
                {t("dash.balanceHint")}
              </div>
            </div>
          </FlatCard>

          <FlatCard
            variant="surface"
            radius="xl"
            padding="none"
            className="flex flex-col justify-between gap-2.5 p-4 sm:gap-3.5 sm:p-5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-ink-3">{t("dash.commissionTitle")}</span>
              <PillButton
                size="sm"
                variant="secondary"
                className="h-7 px-2.5 text-[11px] sm:h-8 sm:px-3.5 sm:text-xs"
                onClick={() => onNavigate("invite")}
              >
                <span className="sm:hidden">{t("dash.manageShort")}</span>
                <span className="hidden sm:inline">{t("dash.manageFull")}</span>
              </PillButton>
            </div>
            <div>
              <div className="text-2xl font-bold tracking-tight text-accent sm:text-3xl">
                <AnimatedPrice
                  cents={user?.commission_balance}
                  symbol={currencySymbol}
                  delayMs={70}
                />
              </div>
              <div className="mt-1 truncate text-[11px] text-ink-3 sm:text-xs">
                {t("dash.invitedHint", { count: stat[2] })}
              </div>
            </div>
          </FlatCard>
        </div>
      </div>

      {/* Row 2: Recent Traffic Chart + Pure Kinetic Dot-Globe Sculpture (aligned to Row 1's 8/4 grid) */}
      <div className="grid min-w-0 gap-5 xl:grid-cols-12">
        <div className="min-w-0 xl:col-span-8">
          {trafficLogs.length === 0 ? (
            <FlatCard
              variant="surface"
              radius="xl"
              padding="md"
              title={t("dash.recentTraffic")}
              className="flex h-full min-h-[268px] flex-col justify-center"
            >
              <SculptedEmptyState
                compact
                title={t("dash.noTrafficTitle")}
                description={t("dash.noTrafficDesc")}
              />
            </FlatCard>
          ) : (
            <PillBarChart
              title={t("dash.recentTraffic")}
              unit="GB"
              weekly={chartSeries.weekly}
              monthly={chartSeries.monthly}
              weeklyLabel={t("dash.last7Days")}
              monthlyLabel={t("dash.last14Days")}
              className="h-full min-w-0 max-sm:p-5!"
            />
          )}
        </div>

        <div className="hidden min-w-0 xl:col-span-4 xl:block">
          <SculptedGlobeCard />
        </div>
      </div>

      {/* Modals */}
      <FlatModal
        open={qrOpen}
        onClose={() => setQrOpen(false)}
        title={t("dash.qrModalTitle")}
        description={t("dash.qrModalDesc")}
        size="sm"
      >
        {subscribe && <QrCodeBox value={subscribe.subscribe_url} />}
      </FlatModal>

      <FlatConfirmDialog
        open={resetConfirmOpen}
        onClose={() => setResetConfirmOpen(false)}
        onConfirm={handleResetSecurity}
        loading={resetting}
        tone="danger"
        title={t("dash.resetConfirmTitle")}
        description={t("dash.resetConfirmDesc")}
        confirmLabel={t("dash.resetConfirmBtn")}
        cancelLabel={t("common.cancel")}
      />
    </div>
  );
}
