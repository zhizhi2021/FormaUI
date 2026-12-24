import { useState, type ReactNode } from "react";
import {
  FlatBackToTop, FlatCommandPalette, FlatDataTable, FlatDescriptionList,
  FlatDiffViewer, FlatDrawer, FlatFilterBar, FlatInput, FlatModal,
  FlatProgressBar, FlatSelect, FlatSidebarNav, FlatTextarea, FlatTimePicker,
  FlatToastViewport, FlatTransfer, FormaIllustration, LiquidBridgeCard, NotchCard, PillBarChart,
  PillButton, SculptedAvatarStack, SculptedCreditCard, SculptedGaugeBar,
  SculptedHeatmap, SculptedKanbanLane, SculptedNotificationCenter,
  SculptedPricingCard, SculptedSparklineCard, SculptedTimeline,
  SegmentedControl, SegmentedRingCard, StatusBadge, useFormaTheme, useFormaToast,
  type FlatAvatarItem, type FormaAccent, type HeatmapCell, type KanbanLane,
  type NotificationItem, type PricingTierItem, type TimelineEntry,
} from "./components/forma";

const paths = {
  overview: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
  clusters: "M3 4h18v6H3z M3 14h18v6H3z M6 7h2 M6 17h2",
  releases: "M6 8v8 M18 8v2a3 3 0 0 1-3 3H9a3 3 0 0 0-3 3 M3 5a3 3 0 1 0 6 0 3 3 0 1 0-6 0 M15 5a3 3 0 1 0 6 0 3 3 0 1 0-6 0 M3 19a3 3 0 1 0 6 0 3 3 0 1 0-6 0",
  billing: "M2 5h20v14H2z M2 10h20 M6 15h4",
  search: "M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0 M15 15l6 6",
  moon: "M21 14A9 9 0 0 1 10 3a9.3 9.3 0 1 0 11 11Z",
  sun: "M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0 M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5",
  bell: "M5 10a7 7 0 0 1 14 0v3l2 4H3l2-4z M10 20q2 3 4 0",
  plus: "M5 12h14M12 5v14",
  menu: "M3 6h18M3 12h18M3 18h18",
};

function Icon({ name }: { name: keyof typeof paths }) {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={paths[name]} />
  </svg>;
}

const views = [
  { id: "overview", label: "运行总览", icon: <Icon name="overview" /> },
  { id: "clusters", label: "算力节点", icon: <Icon name="clusters" /> },
  { id: "releases", label: "发布流转", icon: <Icon name="releases" /> },
  { id: "billing", label: "团队与账单", icon: <Icon name="billing" /> },
];

const team: FlatAvatarItem[] = [
  { id: "lin", name: "林澈", initials: "LC", role: "平台工程", tone: "accent", status: "online" },
  { id: "zhou", name: "周宁", initials: "ZN", role: "推理服务", tone: "ink", status: "online" },
  { id: "xu", name: "徐遥", initials: "XY", role: "可靠性工程", tone: "ok", status: "busy" },
  { id: "chen", name: "陈安", initials: "CA", role: "数据工程", tone: "warn", status: "away" },
  { id: "ye", name: "叶青", initials: "YQ", role: "产品研发", status: "offline" },
];

const lanes: KanbanLane[] = [
  { id: "ready", title: "待发布", tone: "neutral" },
  { id: "canary", title: "灰度中", tone: "accent" },
  { id: "live", title: "已上线", tone: "ok" },
];

const services = ["inference-api", "edge-gateway", "vector-index", "batch-worker"];
const initialReleases = [
  { id: "r42", service: services[0], version: "2.8.0", previous: "2.7.3", laneId: "ready", assignee: "周宁", time: "18:30", notes: "启用动态批处理，降低推理延迟。" },
  { id: "r41", service: services[3], version: "1.5.2", previous: "1.5.1", laneId: "ready", assignee: "林澈", time: "17:00", notes: "修复批量任务重试逻辑。" },
  { id: "r40", service: services[1], version: "3.4.1", previous: "3.4.0", laneId: "canary", assignee: "徐遥", time: "14:10", notes: "观察华东入口的请求错误率。" },
  { id: "r39", service: services[2], version: "1.9.0", previous: "1.8.6", laneId: "live", assignee: "林澈", time: "13:45", notes: "更新向量索引缓存策略。" },
];
type Release = typeof initialReleases[number];

const initialEvents: TimelineEntry[] = [
  { id: "e1", title: "网关进入灰度", description: "edge-gateway · 10% 流量", time: "14:10", tone: "accent" },
  { id: "e2", title: "向量服务已上线", description: "vector-index · v1.9.0", time: "13:45", tone: "ok" },
  { id: "e3", title: "节点同步中", description: "sg-gpu-02 · 更新模型镜像", time: "13:20", tone: "warn" },
];

const panel = "min-w-0 rounded-card-xl bg-surface p-5 sm:p-7";
const eyebrow = "font-mono text-[10px] tracking-widest text-ink-3 uppercase";
const grid = "grid min-w-0 gap-4";
const compact = "min-w-0 max-sm:p-5!";

function ComputeMark() {
  return <FormaIllustration name="server-stack" className="w-[32%] max-w-36" />;
}

function Overview({ events, openNodes, load, setLoad }: {
  events: TimelineEntry[];
  openNodes: () => void;
  load: number;
  setLoad: (next: number) => void;
}) {
  const latency = [51, 48, 42, 46, 53, 49, 45, 44, 48, 41, 39, 43, 50, 48, 42,
    41, 39, 43, 45, 38, 41, 45, 43, 40, 38, 42, 36, 39, 35, 32];
  return (
    <div className={grid}>
      <div className={`${grid} xl:grid-cols-[5fr_6fr]`}>
        <NotchCard actionLabel="查看算力节点" onActionClick={openNodes} notchPosition="top-right" className={compact}>
          <div className={eyebrow}>Compute / 24h</div>
          <h2 className="mt-1 text-lg font-semibold">GPU 算力用量</h2>
          <div className="mt-3 flex items-end justify-between gap-2">
            <div>
              <div className="mb-3 text-4xl font-semibold tracking-tight tabular-nums sm:text-5xl">
                1,842 <span className="font-mono text-sm text-ink-2">卡时</span>
              </div>
              <StatusBadge tone="accent" dot={false}>较昨日 +8.6%</StatusBadge>
            </div>
            <ComputeMark />
          </div>
        </NotchCard>
        <LiquidBridgeCard className="max-md:grid-cols-2! [&>div]:max-sm:p-4!" left={<>
          <h2 className="text-sm font-semibold">服务可用性</h2>
          <strong className="my-5 text-3xl font-semibold tracking-tight tabular-nums sm:text-4xl">99.98%</strong>
          <div className="text-xs text-ink-2">近 30 天 · 达标</div>
        </>} right={<>
          <h2 className="text-sm font-semibold">SLO 目标</h2>
          <strong className="my-5 text-3xl font-semibold tracking-tight tabular-nums sm:text-4xl">99.90%</strong>
          <div className="text-xs">剩余错误预算 80%</div>
        </>} />
      </div>
      <div className={`${grid} md:grid-cols-2`}>
        <PillBarChart title="入口流量 · TB" weeklyLabel="本周" monthlyLabel="本月" className={compact}
          weekly={[28, 42, 35, 61, 48, 54, 39].map((value, i) => ({ label: "一二三四五六日"[i], value }))}
          monthly={[238, 315, 272, 346].map((value, i) => ({ label: `第 ${i + 1} 周`, value }))} />
        <SculptedSparklineCard eyebrow="Inference / P95" title="P95 推理延迟" unit="ms" className={compact}
          series={[7, 30].map(days => ({
            id: String(days), label: `${days}D`,
            points: latency.slice(-days).map((value, i) => ({ label: i === days - 1 ? "今天" : `${days - 1 - i} 天前`, value })),
          }))} />
      </div>
      <div className={`${grid} md:grid-cols-2 2xl:grid-cols-3`}>
        <SegmentedRingCard title="资源分配" centerLabel="GPU" unit=" 卡"
          className={`${compact} [&>div]:md:flex-col! [&>div]:xl:flex-row! [&>div]:2xl:flex-col!`}
          segments={[
            { id: "api", label: "推理", value: 56, colorClass: "stroke-accent", dotClass: "bg-accent" },
            { id: "train", label: "训练", value: 24, colorClass: "stroke-ink-2", dotClass: "bg-ink-2" },
            { id: "idle", label: "空闲", value: 16, colorClass: "stroke-surface-3", dotClass: "bg-surface-3" },
          ]} />
        <SculptedGaugeBar eyebrow="GPU / Simulation" title="集群负载模拟" value={load}
          onChange={setLoad} unit="%" segments={20} warnAt={75} dangerAt={90} className={compact} />
        <section className={`${panel} md:col-span-2 2xl:col-span-1`}>
          <div className={eyebrow}>Activity</div>
          <h2 className="mt-1 mb-5 text-lg font-semibold">近期运维事件</h2>
          <SculptedTimeline entries={events.slice(0, 3)} />
        </section>
      </div>
    </div>
  );
}

const regions = ["上海", "北京", "新加坡"];
const tiers = ["H100", "A100", "L40S"];
const nodes = Array.from({ length: 12 }, (_, index) => {
  const prefix = ["sh", "bj", "sg"][index % 3];
  const sync = index === 5 ? 72 : index === 9 ? 46 : 100;
  return {
    id: `${prefix}-gpu-0${Math.floor(index / 3) + 1}`,
    region: regions[index % 3],
    tier: tiers[(index + Math.floor(index / 3)) % 3],
    status: sync === 100 ? "运行中" : "同步中",
    usage: [68, 54, 81, 42, 76, 24, 56, 62, 87, 18, 64, 58][index],
    sync,
  };
});

const facets = (["region", "status", "tier"] as const).map((id, i) => ({
  id, label: ["区域", "状态", "型号"][i],
  options: [
    { value: "all", label: "全部" },
    ...Array.from(new Set(nodes.map(node => node[id])), value => ({
      value, label: value, count: nodes.filter(node => node[id] === value).length,
    })),
  ],
}));

function activityCells(): HeatmapCell[] {
  // End on Sunday so the matrix starts on the Monday of the first full week.
  const end = new Date();
  end.setDate(end.getDate() - end.getDay());
  return Array.from({ length: 84 }, (_, i) => {
    const day = new Date(end);
    day.setDate(end.getDate() - 83 + i);
    const count = ((i * 31 + i * i * 7 + 5) % 23) % (i % 7 > 4 ? 4 : 17);
    return {
      date: [day.getFullYear(), day.getMonth() + 1, day.getDate()].map(n => String(n).padStart(2, "0")).join("-"),
      count, level: count === 0 ? 0 : count < 4 ? 1 : count < 8 ? 2 : count < 12 ? 3 : 4,
    };
  });
}

function Clusters() {
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Record<string, string>>({});
  const [page, setPage] = useState(1);
  const [focusId, setFocusId] = useState(nodes[0].id);
  const [cells] = useState(activityCells);
  const rows = nodes.filter(node =>
    [node.id, node.region, node.tier, node.status].join(" ").toLowerCase().includes(search.trim().toLowerCase()) &&
    facets.every(({ id }) => !selected[id] || selected[id] === "all" || selected[id] === node[id])
  );
  const current = rows.find(node => node.id === focusId) ?? rows[0];

  return (
    <div className={grid}>
      <section className={`${panel} flex flex-col justify-between gap-4 sm:flex-row sm:items-center`}>
        <div className="min-w-0 space-y-2">
          <div className={eyebrow}>Cluster Topology / Multi-Region</div>
          <h2 className="text-2xl font-semibold tracking-tight">{nodes.length} 台 GPU 节点在线调度</h2>
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <StatusBadge tone="ok">可用区 · 4</StatusBadge>
            <StatusBadge tone="accent" dot={false}>平均负载 · {Math.round(nodes.reduce((a, n) => a + n.usage, 0) / nodes.length)}%</StatusBadge>
          </div>
        </div>
        <FormaIllustration name="cloud-cluster" className="w-28 self-end sm:w-36 sm:self-auto" />
      </section>
      <FlatFilterBar title="GPU 节点" eyebrow="Infrastructure" searchPlaceholder="搜索节点、区域或型号"
        className="max-sm:p-4! max-lg:[&_[role=listbox]]:right-0 max-lg:[&_[role=listbox]]:left-auto!"
        searchValue={search} onSearchChange={value => { setSearch(value); setPage(1); }}
        facets={facets} selected={selected} resultCount={rows.length} totalCount={nodes.length}
        onSelectFacet={(id, value) => { setSelected({ ...selected, [id]: value }); setPage(1); }}
        onReset={() => { setSearch(""); setSelected({}); setPage(1); }}>
        <FlatDataTable rows={rows} page={page} pageSize={6} onPageChange={setPage}
          ariaLabel="GPU 节点列表" emptyText="未找到匹配节点，请调整搜索条件。"
          className="[&_table]:min-w-0! max-sm:[&_td]:px-1! max-sm:[&_th]:px-1!"
          columns={[
            { key: "id", label: "节点", sortable: true, sortValue: row => row.id,
              render: row => <button type="button" aria-pressed={row.id === current?.id}
                className="cursor-pointer rounded-full px-2 py-1 font-mono text-xs text-accent hover:bg-surface-2 aria-pressed:bg-accent aria-pressed:text-accent-fg"
                onClick={() => setFocusId(row.id)}>{row.id}</button> },
            { key: "region", label: "区域", className: "hidden sm:table-cell", sortable: true, sortValue: row => row.region, render: row => row.region },
            { key: "tier", label: "GPU", className: "hidden sm:table-cell", sortable: true, sortValue: row => row.tier, render: row => `8 × ${row.tier}` },
            { key: "usage", label: "负载", sortable: true, sortValue: row => row.usage, render: row => `${row.usage}%` },
            { key: "status", label: "状态", align: "right", sortable: true, sortValue: row => row.status,
              render: row => <StatusBadge tone={row.sync === 100 ? "ok" : "warn"}>{row.status}</StatusBadge> },
          ]} />
      </FlatFilterBar>
      <div className={`${grid} md:grid-cols-2`}>
        {current && <section className={panel}>
          <FlatDescriptionList eyebrow="Node details" className="p-0!" title={current.id} columns={2}
            items={[
              { label: "区域", value: current.region }, { label: "加速卡", value: `8 × ${current.tier}` },
              { label: "单卡显存", value: current.tier === "L40S" ? "48 GB" : "80 GB" },
              { label: "GPU 负载", value: `${current.usage}%` },
            ]} />
          <FlatProgressBar className="mt-5" label="模型镜像同步" value={current.sync} showValue
            tone={current.sync === 100 ? "ok" : "accent"} />
        </section>}
        <SculptedHeatmap eyebrow="Deployments" title="全区部署记录" cells={cells} weeks={12} unit="次" className={compact} />
      </div>
    </div>
  );
}

function Releases({ releases, onMove }: {
  releases: Release[];
  onMove: (id: string, target: string) => void;
}) {
  const [selectedId, setSelectedId] = useState(releases[0].id);
  const active = releases.find(item => item.id === selectedId) ?? releases[0];
  const weight = active.laneId === "live" ? 100 : active.laneId === "canary" ? 10 : 0;
  return (
    <div className={grid}>
      <section className={`${panel} flex flex-col justify-between gap-4 sm:flex-row sm:items-center`}>
        <div className="min-w-0 space-y-2">
          <div className={eyebrow}>Release Pipeline / GitOps</div>
          <h2 className="text-2xl font-semibold tracking-tight">生产灰度与自动回滚通道</h2>
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <StatusBadge tone="ok">已上线 {releases.filter(r => r.laneId === "live").length}</StatusBadge>
            <StatusBadge tone="warn">灰度中 {releases.filter(r => r.laneId === "canary").length}</StatusBadge>
            <StatusBadge tone="neutral" dot={false}>待发布 {releases.filter(r => r.laneId === "queue").length}</StatusBadge>
          </div>
        </div>
        <FormaIllustration name="pipeline-rocket" className="w-28 self-end sm:w-36 sm:self-auto" />
      </section>
      <SculptedKanbanLane title="生产发布看板" eyebrow="Production" lanes={lanes}
        className={`${compact} [overflow-wrap:anywhere]`}
        cards={releases.map(item => ({
          ...item, title: `${item.service} · v${item.version}`, tag: item.time,
          tone: lanes.find(lane => lane.id === item.laneId)?.tone,
        }))}
        onMoveCard={(id, target) => { onMove(id, target); setSelectedId(id); }} />
      <div className={`${grid} md:grid-cols-[2fr_3fr]`}>
        <section className={`${panel} space-y-5`}>
          <FlatSelect label="查看发布配置" value={active.id} onChange={setSelectedId}
            options={releases.map(item => ({ value: item.id, label: `${item.service} · v${item.version}` }))} />
          <p className="text-sm leading-relaxed break-words text-ink-2">{active.notes || "未填写发布说明"}</p>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-surface-2 pt-4">
            <h3 className="text-sm font-semibold">值班工程师</h3>
            <SculptedAvatarStack items={team.slice(0, 3)} showPresence />
          </div>
        </section>
        <FlatDiffViewer className={compact} eyebrow="Config / YAML" title="发布配置变更"
          filePath={`prod/${active.service}.yaml`}
          lines={[
            { type: "context", oldNum: 1, newNum: 1, content: `service: ${active.service}` },
            { type: "remove", oldNum: 2, content: `image: ${active.service}:${active.previous}` },
            { type: "add", newNum: 2, content: `image: ${active.service}:${active.version}` },
            { type: "add", newNum: 3, content: `trafficPercent: ${weight}` },
            { type: "context", oldNum: 3, newNum: 4, content: "replicas: 8" },
          ]} />
      </div>
    </div>
  );
}

const plans: PricingTierItem[] = [
  { id: "dev", name: "开发版", description: "原型验证与小批量推理", monthlyPrice: 199, annualPrice: 159,
    features: ["100 GPU 卡时 / 月", "2 个并发任务", "7 天日志留存"], ctaLabel: "选择开发版" },
  { id: "pro", name: "团队版", description: "多区域生产服务与协作发布", monthlyPrice: 1999, annualPrice: 1599,
    features: ["2,000 GPU 卡时 / 月", "32 个并发任务", "灰度发布与回滚"], ctaLabel: "选择团队版" },
  { id: "scale", name: "企业版", description: "大规模训练与专属资源池", monthlyPrice: 9999, annualPrice: 7999,
    features: ["12,000 GPU 卡时 / 月", "独立算力集群", "全天候技术支持"], ctaLabel: "选择企业版" },
];

function Billing({ notify }: { notify: (title: string) => void }) {
  const [plan, setPlan] = useState("pro");
  const [members, setMembers] = useState(["lin", "zhou", "xu"]);
  return (
    <div className="grid min-w-0 gap-6">
      <section className={`${panel} flex flex-col justify-between gap-4 sm:flex-row sm:items-center`}>
        <div className="min-w-0 space-y-2">
          <div className={eyebrow}>Billing &amp; Entitlements</div>
          <h2 className="text-2xl font-semibold tracking-tight">
            当前订阅 · {plans.find(p => p.id === plan)?.name ?? "团队版"}
          </h2>
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <StatusBadge tone="accent">已授权发布成员 {members.length} 人</StatusBadge>
            <StatusBadge tone="ok" dot={false}>自动续费已开启</StatusBadge>
          </div>
        </div>
        <FormaIllustration name="ledger-vault" className="w-28 self-end sm:w-36 sm:self-auto" />
      </section>
      <SculptedPricingCard eyebrow="Subscription" title="算力套餐" tiers={plans} selectedTierId={plan}
        annualDiscountLabel="约省 20%" onSelectTier={(tier, cycle) => {
          setPlan(tier.id);
          notify(`已选择${tier.name} · ${cycle === "annual" ? "年付" : "月付"}`);
        }} />
      <div className={`${grid} xl:grid-cols-[2fr_3fr]`}>
        <SculptedCreditCard eyebrow="Payment" title="团队虚拟卡" brandLabel="Forma Cloud"
          holder="FORMA LABS" number="4242424242424242" expiry="08/30" cvv="123" className={compact}
          onFreezeChange={frozen => notify(frozen ? "团队卡已冻结" : "团队卡已解冻")} />
        <FlatTransfer eyebrow="Access control" title="生产发布权限" sourceTitle="其他成员" targetTitle="可发布"
          items={team.map(person => ({ id: person.id, label: person.name, meta: person.role }))}
          targetIds={members} onChange={ids => { setMembers(ids); notify(`已更新发布权限 · ${ids.length} 人`); }}
          className={compact} />
      </div>
    </div>
  );
}

function ReleaseForm({ releases, close, create }: {
  releases: Release[];
  close: () => void;
  create: (release: Release) => void;
}) {
  const [service, setService] = useState(services[0]);
  const [version, setVersion] = useState("");
  const [time, setTime] = useState("20:00");
  const [notes, setNotes] = useState("");
  const duplicate = releases.some(item => item.service === service && item.version === version);
  return (
    <FlatModal open title="新建发布" description="创建生产环境发布单，待审核后手动推进。" onClose={close}>
      <form className="space-y-4" onSubmit={event => {
        event.preventDefault();
        if (duplicate) return;
        const base = releases.find(item => item.service === service && item.laneId === "live");
        const fallback = initialReleases.find(item => item.service === service);
        create({
          id: crypto.randomUUID(), laneId: "ready", service, version, time,
          notes: notes.trim(), assignee: team[0].name, previous: base?.version ?? fallback?.previous ?? "latest",
        });
      }}>
        <FlatSelect label="目标服务" options={services.map(value => ({ value, label: value }))}
          value={service} onChange={setService} />
        <FlatInput label="镜像版本" value={version} placeholder="例如 2.8.1" required maxLength={24}
          pattern="[0-9]+[.][0-9]+[.][0-9]+" title="请输入三段数字版本号，如 2.8.1"
          onChange={event => setVersion(event.target.value.trim())} error={duplicate ? "该服务已有此版本" : undefined} />
        <FlatTimePicker label="计划时间（北京时间）" value={time} onChange={setTime} minuteStep={5} />
        <FlatTextarea label="发布说明" value={notes} onChange={setNotes} maxLength={240} rows={3} showCount
          placeholder="变更内容、验证步骤或回滚条件" />
        <div className="flex justify-end gap-2">
          <PillButton variant="secondary" onClick={close}>取消</PillButton>
          <PillButton type="submit" disabled={duplicate}>创建发布单</PillButton>
        </div>
      </form>
    </FlatModal>
  );
}

function IconButton({ label, children, onClick }: {
  label: string;
  children: ReactNode;
  onClick: () => void;
}) {
  return <button type="button" title={label} aria-label={label} onClick={onClick}
    className="relative grid size-9 shrink-0 cursor-pointer place-items-center rounded-full text-ink-2 transition-colors ease-atelier hover:bg-surface-2 hover:text-ink focus-visible:outline-accent">
    {children}
  </button>;
}

function asNotification(event: TimelineEntry): NotificationItem {
  return { ...event, body: event.description ?? "" };
}

export default function DashboardDemo({
  onOpenAdmin,
  onOpenGallery,
  onOpenAuth,
}: {
  onOpenAdmin?: () => void;
  onOpenGallery?: () => void;
  onOpenAuth?: () => void;
}) {
  const { theme, accent, setAccent, toggleTheme } = useFormaTheme();
  const { toasts, push, dismiss } = useFormaToast();
  const [view, setView] = useState("overview");
  const [overlay, setOverlay] = useState<"nav" | "commands" | "inbox" | "create" | null>(null);
  const [events, setEvents] = useState(initialEvents);
  const [notifications, setNotifications] = useState(initialEvents.map(asNotification));
  const [releases, setReleases] = useState(initialReleases);
  const [load, setLoad] = useState(65);
  const unread = notifications.filter(item => !item.read).length;
  const active = views.find(item => item.id === view) ?? views[0];
  const close = () => setOverlay(null);
  const navigate = (id: string) => {
    close();
    setView(id);
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  function record(release: Release, title: string) {
    const event: TimelineEntry = {
      id: crypto.randomUUID(), title, tone: release.laneId === "live" ? "ok" : "accent",
      description: `${release.service} · v${release.version}`,
      time: new Date().toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Shanghai" }),
    };
    setEvents(prev => [event, ...prev].slice(0, 3));
    setNotifications(prev => [asNotification(event), ...prev]);
    push({ title, description: event.description, tone: "ok" });
  }

  function move(id: string, target: string) {
    const item = releases.find(release => release.id === id);
    const lane = lanes.find(entry => entry.id === target);
    if (!item || !lane || item.laneId === target) return;
    const next = { ...item, laneId: target };
    setReleases(prev => prev.map(release => release.id === id ? next : release));
    record(next, `发布单已移至「${lane.title}」`);
  }

  const sidebar = <FlatSidebarNav brand="Forma Labs" activeId={view} onChange={navigate}
    className="bg-surface! [&_nav_button]:py-3! [&_nav_button]:text-sm!"
    items={views.map(item => ({
      ...item,
      badge: item.id === "releases" ? releases.filter(r => r.laneId !== "live").length : undefined,
    }))} />;
  const switcher = <SegmentedControl<FormaAccent> ariaLabel="配色" size="sm" value={accent} onChange={setAccent}
    options={[{ value: "glacier", label: "Glacier" }, { value: "mono", label: "Mono" }]} />;
  const adminBtn = onOpenAdmin && <PillButton size="sm" variant="secondary"
    onClick={() => { close(); onOpenAdmin(); }}>通用后台</PillButton>;
  const gallery = onOpenGallery && <PillButton size="sm" variant="secondary"
    onClick={() => { close(); onOpenGallery(); }}>109 组件画廊</PillButton>;
  const authBtn = onOpenAuth && <PillButton size="sm" variant="secondary"
    onClick={() => { close(); onOpenAuth(); }}>登录 / 注册</PillButton>;

  return (
    <div className="min-h-dvh bg-bg text-ink">
      <div className="mx-auto max-w-[1680px] px-3 py-3 sm:px-6 sm:py-5 xl:px-8">
        <header className="sticky top-3 z-30 flex items-center gap-1 rounded-full border border-surface-3/65 bg-surface p-1.5 pr-2 ring-[3px] ring-bg sm:gap-2 sm:p-2.5">
          <div className="lg:hidden">
            <IconButton label="打开导航" onClick={() => setOverlay("nav")}><Icon name="menu" /></IconButton>
          </div>
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-accent text-accent-fg sm:size-10">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M3 19 10 5h5L8 19zm8 0 5.5-11L22 19z" />
            </svg>
          </span>
          <div className="mr-auto flex min-w-0 items-center gap-3 px-1">
            <span className="hidden text-lg font-bold tracking-tight sm:inline">Forma Cloud</span>
            <span className="hidden h-4 w-px bg-surface-3 md:block" />
            <h1 className="truncate text-sm font-semibold">{active.label}</h1>
          </div>
          <button type="button" aria-label="搜索命令 ⌘K" onClick={() => setOverlay("commands")}
            className="flex h-9 shrink-0 cursor-pointer items-center gap-3 rounded-full px-2 text-xs text-ink-2 hover:bg-surface-2 sm:bg-bg sm:px-3">
            <Icon name="search" /><span className="hidden xl:inline">搜索命令</span><kbd className="hidden sm:inline">⌘K</kbd>
          </button>
          <div className="hidden lg:block">{switcher}</div>
          <div className="hidden sm:block">
            <IconButton label={theme === "light" ? "切换深色模式" : "切换浅色模式"} onClick={toggleTheme}>
              <Icon name={theme === "light" ? "moon" : "sun"} />
            </IconButton>
          </div>
          <IconButton label={`通知中心，${unread} 条未读`} onClick={() => setOverlay("inbox")}>
            <Icon name="bell" />
            {unread > 0 && <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-danger" />}
          </IconButton>
          {adminBtn && <div className="hidden xl:block">{adminBtn}</div>}
          {authBtn && <div className="hidden lg:block">{authBtn}</div>}
          {gallery && <div className="hidden lg:block">{gallery}</div>}
          <PillButton size="sm" leadingIcon={<Icon name="plus" />} onClick={() => setOverlay("create")}>新建发布</PillButton>
        </header>

        <div className="mt-5 flex items-start gap-5">
          <div className="sticky top-24 hidden shrink-0 lg:block">{sidebar}</div>
          <main className="min-w-0 flex-1">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 px-1">
              <div>
                <p className={eyebrow}>Forma Cloud / Production</p>
                <h2 className="mt-1 text-xl font-semibold tracking-tight sm:text-2xl">智能算力与发布控制台</h2>
              </div>
              <StatusBadge tone="ok" pulse>生产环境正常</StatusBadge>
            </div>
            {view === "overview" && <div key="overview" className="forma-panel-in"><Overview events={events} openNodes={() => navigate("clusters")} load={load} setLoad={setLoad} /></div>}
            {view === "clusters" && <div key="clusters" className="forma-panel-in"><Clusters /></div>}
            {view === "releases" && <div key="releases" className="forma-panel-in"><Releases releases={releases} onMove={move} /></div>}
            <div hidden={view !== "billing"} className={view === "billing" ? "forma-panel-in" : undefined}>
              <Billing notify={title => push({ title, tone: "ok" })} />
            </div>
          </main>
        </div>
      </div>
      <FlatDrawer open={overlay === "nav"} onClose={close} title="Forma Cloud" side="left">
        {sidebar}
        <div className="mt-6 flex flex-wrap items-center gap-3">
          {switcher}
          <IconButton label="切换明暗模式" onClick={toggleTheme}><Icon name={theme === "light" ? "moon" : "sun"} /></IconButton>
          {adminBtn}
          {authBtn}
          {gallery}
        </div>
      </FlatDrawer>
      <FlatCommandPalette open={overlay === "commands"} onOpen={() => setOverlay("commands")}
        onClose={close} enableShortcut={overlay === null || overlay === "commands"} placeholder="搜索页面或操作…"
        commands={[
          ...views.map(item => ({ ...item, group: "页面", keywords: [item.id], onSelect: () => navigate(item.id) })),
          { id: "create", label: "新建发布", group: "操作", onSelect: () => setOverlay("create") },
          { id: "inbox", label: "通知中心", group: "操作", onSelect: () => setOverlay("inbox") },
          { id: "theme", label: "切换明暗模式", group: "外观", onSelect: toggleTheme },
          ...(onOpenAdmin ? [{ id: "admin", label: "通用企业后台", onSelect: onOpenAdmin }] : []),
          ...(onOpenAuth ? [{ id: "auth", label: "登录 / 注册基础页", onSelect: onOpenAuth }] : []),
          ...(onOpenGallery ? [{ id: "gallery", label: "109 组件画廊", onSelect: onOpenGallery }] : []),
        ]} />
      <FlatDrawer open={overlay === "inbox"} onClose={close} title="通知中心" subtitle={`${unread} 条未读`}>
        <SculptedNotificationCenter items={notifications}
          onToggleRead={id => setNotifications(prev => prev.map(item => item.id === id ? { ...item, read: !item.read } : item))}
          onRemove={id => setNotifications(prev => prev.filter(item => item.id !== id))}
          onMarkAllRead={() => setNotifications(prev => prev.map(item => ({ ...item, read: true })))} />
      </FlatDrawer>
      {overlay === "create" && <ReleaseForm releases={releases} close={close} create={release => {
        setReleases(prev => [release, ...prev]);
        record(release, "已创建发布单");
        navigate("releases");
      }} />}
      <FlatBackToTop />
      <FlatToastViewport toasts={toasts} onDismiss={dismiss} />
    </div>
  );
}
