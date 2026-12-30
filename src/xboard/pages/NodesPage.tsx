import { useEffect, useMemo, useState } from "react";
import {
  FlatCard,
  FlatDataTable,
  FlatInput,
  PillButton,
  SculptedEmptyState,
  SegmentedControl,
  StatusBadge,
  type DataColumn,
} from "../../components/forma";
import { xboardApi } from "../api";
import { NodeSignalGlyph } from "../components/PageVisuals";
import {
  formatDateTime,
  formatProtocolLabel,
  getCanonicalProtocolKey,
} from "../format";
import { useI18n } from "../i18n";
import type { ServerNode } from "../types";

type NodeRow = Omit<ServerNode, "id"> & { id: string };

export function NodesPage() {
  const { t } = useI18n();
  const [nodes, setNodes] = useState<ServerNode[]>([]);
  const [query, setQuery] = useState("");
  const [protocol, setProtocol] = useState<string>("all");
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");

  useEffect(() => {
    xboardApi
      .getServers()
      .then((data) => setNodes(Array.isArray(data) ? data : []))
      .catch(() => setNodes([]));
  }, []);

  const protocols = useMemo(() => {
    const set = Array.from(
      new Set(nodes.map((n) => getCanonicalProtocolKey(n.type, n.version)))
    );
    return [
      { value: "all", label: `${t("common.all")} (${nodes.length})` },
      ...set.map((p) => ({ value: p, label: formatProtocolLabel(p) })),
    ];
  }, [nodes, t]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return nodes.filter((node) => {
      const canonical = getCanonicalProtocolKey(node.type, node.version);
      if (protocol !== "all" && canonical !== protocol) return false;
      if (!q) return true;
      return (
        node.name.toLowerCase().includes(q) ||
        node.type.toLowerCase().includes(q) ||
        canonical.includes(q) ||
        (node.tags ?? []).some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [nodes, protocol, query]);

  const onlineCount = nodes.filter((n) => Boolean(n.is_online)).length;

  const columns: DataColumn<NodeRow>[] = [
    {
      key: "name",
      label: t("node.colName"),
      sortable: true,
      sortValue: (r) => r.name,
      render: (r) => (
        <div className="space-y-1">
          <div className="font-medium text-ink">{r.name}</div>
          {r.tags && r.tags.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {r.tags.map((tag) => (
                <StatusBadge key={tag} tone="neutral" size="sm">
                  {tag}
                </StatusBadge>
              ))}
            </div>
          )}
        </div>
      ),
    },
    {
      key: "type",
      label: t("node.colProtocol"),
      sortable: true,
      sortValue: (r) => r.type,
      render: (r) => (
        <StatusBadge tone="accent" size="sm">
          {formatProtocolLabel(r.type, r.version)}
        </StatusBadge>
      ),
    },
    {
      key: "rate",
      label: t("node.colRate"),
      align: "right",
      sortable: true,
      sortValue: (r) => Number(r.rate),
      render: (r) => (
        <span className="font-mono text-xs font-semibold text-ink">
          {r.rate}x
        </span>
      ),
    },
    {
      key: "status",
      label: t("node.colStatus"),
      sortable: true,
      sortValue: (r) => (r.is_online ? 1 : 0),
      render: (r) => (
        <StatusBadge tone={r.is_online ? "ok" : "danger"} dot pulse={Boolean(r.is_online)}>
          {r.is_online ? t("node.online") : t("node.offline")}
        </StatusBadge>
      ),
    },
    {
      key: "last_check_at",
      label: t("node.colHeartbeat"),
      align: "right",
      render: (r) => (
        <span className="font-mono text-xs text-ink-3">
          {formatDateTime(r.last_check_at)}
        </span>
      ),
    },
  ];

  return (
    <div className="grid min-w-0 gap-4">
      {/* Filter toolbar */}
      <FlatCard variant="surface" radius="xl" padding="md">
        <search className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <div className="w-full sm:w-64">
              <FlatInput
                aria-label={t("node.searchPlaceholder")}
                placeholder={t("node.searchPlaceholder")}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                clearable
                onClear={() => setQuery("")}
                shape="pill"
              />
            </div>
            <StatusBadge tone="ok" dot pulse>
              {t("node.onlineSummary", { online: onlineCount, total: nodes.length })}
            </StatusBadge>
          </div>
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <div className="max-w-full overflow-x-auto pb-0.5">
              <SegmentedControl
                ariaLabel={t("node.colProtocol")}
                value={protocol}
                onChange={setProtocol}
                options={protocols}
              />
            </div>
            <SegmentedControl<"cards" | "table">
              ariaLabel={t("node.viewCards")}
              value={viewMode}
              onChange={setViewMode}
              options={[
                { value: "cards", label: t("node.viewCards") },
                { value: "table", label: t("node.viewTable") },
              ]}
            />
          </div>
        </search>
      </FlatCard>

      {filtered.length === 0 ? (
        <FlatCard variant="surface" radius="lg" padding="lg">
          <SculptedEmptyState
            title={t("node.emptyTitle")}
            description={t("node.emptyDesc")}
            action={
              query || protocol !== "all" ? (
                <PillButton
                  variant="secondary"
                  onClick={() => {
                    setQuery("");
                    setProtocol("all");
                  }}
                >
                  {t("node.resetFilter")}
                </PillButton>
              ) : undefined
            }
          />
        </FlatCard>
      ) : viewMode === "cards" ? (
        <div key={`cards-${protocol}`} className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((node, idx) => (
            <FlatCard
              key={node.id}
              variant="surface"
              radius="lg"
              padding="md"
              style={{ animationDelay: `${Math.min(idx * 28, 220)}ms` }}
              className="forma-card-in flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="font-semibold text-ink">{node.name}</div>
                  <StatusBadge
                    tone={node.is_online ? "ok" : "danger"}
                    dot
                    pulse={Boolean(node.is_online)}
                  >
                    {node.is_online ? t("node.online") : t("node.offline")}
                  </StatusBadge>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <StatusBadge tone="accent" size="sm">
                    {formatProtocolLabel(node.type, node.version)}
                  </StatusBadge>
                  <StatusBadge tone="neutral" size="sm">
                    {t("node.rateBadge", { rate: node.rate })}
                  </StatusBadge>
                  {(node.tags ?? []).map((tag) => (
                    <StatusBadge key={tag} tone="neutral" size="sm">
                      {tag}
                    </StatusBadge>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-surface-2 pt-3 text-[11px] text-ink-3">
                <div className="flex items-center gap-2">
                  <NodeSignalGlyph online={Boolean(node.is_online)} />
                  <span>{t("node.nodeId", { id: node.id })}</span>
                </div>
                <span className="font-mono">{formatDateTime(node.last_check_at)}</span>
              </div>
            </FlatCard>
          ))}
        </div>
      ) : (
        <FlatCard variant="surface" radius="xl" padding="md" className="min-w-0">
          <FlatDataTable<NodeRow>
            columns={columns}
            rows={filtered.map((n) => ({ ...n, id: String(n.id) }))}
            pageSize={10}
            emptyText={t("node.emptyTable")}
            renderMobileCard={(r) => (
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold text-ink">{r.name}</div>
                  <div className="mt-1 flex items-center gap-1.5">
                    <StatusBadge tone="accent" size="sm">
                      {r.type.toUpperCase()}
                    </StatusBadge>
                    <span className="font-mono text-[11px] text-ink-3">{r.rate}x</span>
                  </div>
                </div>
                <StatusBadge
                  tone={r.is_online ? "ok" : "danger"}
                  dot
                  pulse={Boolean(r.is_online)}
                  size="sm"
                >
                  {r.is_online ? t("node.online") : t("node.offline")}
                </StatusBadge>
              </div>
            )}
          />
        </FlatCard>
      )}
    </div>
  );
}
