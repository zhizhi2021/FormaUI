import { useEffect, useMemo, useState } from "react";
import {
  FlatCard,
  FlatDataTable,
  PillBarChart,
  StatusBadge,
  type DataColumn,
} from "../../components/forma";
import { xboardApi } from "../api";
import { AnimatedBytes } from "../components/AnimatedPrice";
import { TrafficFlowCard } from "../components/TrafficFlowCard";
import { formatBytes, formatDate } from "../format";
import { useI18n } from "../i18n";
import type { TrafficLogItem } from "../types";

interface TrafficRow extends TrafficLogItem {
  id: string;
  billed: number;
}

export function TrafficPage() {
  const { t } = useI18n();
  const [logs, setLogs] = useState<TrafficLogItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    xboardApi
      .getTrafficLog()
      .then((data) => setLogs(Array.isArray(data) ? data : []))
      .catch(() => setLogs([]))
      .finally(() => setLoading(false));
  }, []);

  const rows: TrafficRow[] = useMemo(
    () =>
      logs.map((item, i) => ({
        ...item,
        id: `${item.record_at}-${i}`,
        billed: Math.round((item.u + item.d) * Number(item.server_rate || 1)),
      })),
    [logs]
  );

  const totals = useMemo(() => {
    return rows.reduce(
      (acc, r) => ({
        u: acc.u + r.u,
        d: acc.d + r.d,
        billed: acc.billed + r.billed,
      }),
      { u: 0, d: 0, billed: 0 }
    );
  }, [rows]);

  const chartData = useMemo(() => {
    const asc = [...rows].sort((a, b) => a.record_at - b.record_at);
    const mapPoint = (r: TrafficRow) => ({
      label: formatDate(r.record_at).slice(5),
      value: Number((r.billed / 1024 / 1024 / 1024).toFixed(2)),
    });
    const weekly = asc.slice(-7).map(mapPoint);
    const monthly = asc.slice(-14).map(mapPoint);
    return {
      weekly: loading ? [] : weekly,
      monthly: loading ? [] : monthly,
    };
  }, [rows, loading]);

  const columns: DataColumn<TrafficRow>[] = [
    {
      key: "record_at",
      label: t("traffic.colDate"),
      sortable: true,
      sortValue: (r) => r.record_at,
      render: (r) => <span className="font-mono text-xs text-ink">{formatDate(r.record_at)}</span>,
    },
    {
      key: "u",
      label: t("traffic.colUp"),
      align: "right",
      sortable: true,
      sortValue: (r) => r.u,
      render: (r) => <span className="font-mono text-xs text-ink-2">{formatBytes(r.u)}</span>,
    },
    {
      key: "d",
      label: t("traffic.colDown"),
      align: "right",
      sortable: true,
      sortValue: (r) => r.d,
      render: (r) => <span className="font-mono text-xs text-ink-2">{formatBytes(r.d)}</span>,
    },
    {
      key: "rate",
      label: t("traffic.colRate"),
      align: "right",
      sortable: true,
      sortValue: (r) => Number(r.server_rate),
      render: (r) => <StatusBadge tone="neutral">{r.server_rate}x</StatusBadge>,
    },
    {
      key: "billed",
      label: t("traffic.colBilled"),
      align: "right",
      sortable: true,
      sortValue: (r) => r.billed,
      render: (r) => (
        <span className="font-mono text-xs font-semibold text-accent">
          {formatBytes(r.billed)}
        </span>
      ),
    },
  ];

  return (
    <div className="grid min-w-0 gap-4">
      <FlatCard variant="surface" radius="xl" padding="md">
        <div className="grid grid-cols-3 divide-x divide-surface-2 text-center sm:text-left">
          <div className="pr-3 sm:px-2">
            <div className="text-[11px] text-ink-3">{t("traffic.monthBilled")}</div>
            <div className="mt-1 text-base font-bold text-accent sm:text-2xl">
              <AnimatedBytes bytes={totals.billed} />
            </div>
          </div>
          <div className="px-3 sm:px-6">
            <div className="text-[11px] text-ink-3">{t("traffic.totalDown")}</div>
            <div className="mt-1 text-base font-bold text-ink sm:text-2xl">
              <AnimatedBytes bytes={totals.d} delayMs={60} />
            </div>
          </div>
          <div className="pl-3 sm:px-6">
            <div className="text-[11px] text-ink-3">{t("traffic.totalUp")}</div>
            <div className="mt-1 text-base font-bold text-ink sm:text-2xl">
              <AnimatedBytes bytes={totals.u} delayMs={120} />
            </div>
          </div>
        </div>
      </FlatCard>

      <div className="grid min-w-0 gap-5 xl:grid-cols-12">
        <div className="min-w-0 xl:col-span-8">
          <PillBarChart
            title={t("traffic.chartTitle")}
            unit="GB"
            weekly={chartData.weekly}
            monthly={chartData.monthly}
            weeklyLabel={t("dash.last7Days")}
            monthlyLabel={t("dash.last14Days")}
            className="h-full min-w-0 max-sm:p-5!"
          />
        </div>
        <div className="hidden min-w-0 xl:col-span-4 xl:block">
          <TrafficFlowCard />
        </div>
      </div>

      <FlatCard variant="surface" radius="xl" padding="md" title={t("traffic.tableTitle")} className="min-w-0">
        <FlatDataTable<TrafficRow>
          columns={columns}
          rows={rows}
          pageSize={10}
          emptyText={t("traffic.emptyText")}
          renderMobileCard={(r) => (
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-ink">
                    {formatDate(r.record_at)}
                  </span>
                  <StatusBadge tone="neutral" size="sm">
                    {r.server_rate}x
                  </StatusBadge>
                </div>
                <div className="mt-1 font-mono text-[11px] text-ink-3">
                  ↑ {formatBytes(r.u)} · ↓ {formatBytes(r.d)}
                </div>
              </div>
              <span className="shrink-0 font-mono text-sm font-bold text-accent">
                {formatBytes(r.billed)}
              </span>
            </div>
          )}
        />
      </FlatCard>
    </div>
  );
}
