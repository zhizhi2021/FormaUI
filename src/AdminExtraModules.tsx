import { useState } from "react";
import {
  FlatCard,
  FlatCodeBlock,
  FlatDataTable,
  FlatDescriptionList,
  FlatDrawer,
  FlatFilterBar,
  FlatProgressBar,
  FormaGrid,
  FormaIllustration,
  FormaLoadingOverlay,
  FormaSplit,
  PillButton,
  SculptedAvatarStack,
  SculptedCheckInStreak,
  SculptedCouponCard,
  SculptedGiftPackCard,
  SculptedPromoBanner,
  SculptedReferralCard,
  SculptedTreeView,
  SegmentedControl,
  StatusBadge,
  type FlatAvatarItem,
  type GiftMilestoneItem,
  type PromoBannerVariant,
  type TreeNodeItem,
} from "./components/forma";

const caption =
  "font-mono text-[10px] font-semibold uppercase tracking-widest text-ink-3";

type Notify = (title: string) => void;

/* ==========================================================================
   1. 营销与激励（Campaigns & Growth）
   ========================================================================== */
const REFERRAL_AVATARS: FlatAvatarItem[] = [
  { id: "r1", name: "林晓", initials: "林", tone: "accent", status: "online" },
  { id: "r2", name: "周琪", initials: "周", tone: "ok", status: "online" },
  { id: "r3", name: "陈远", initials: "陈", tone: "ink", status: "busy" },
  { id: "r4", name: "沈瑜", initials: "沈", tone: "warn", status: "online" },
];

const CAMPAIGN_MILESTONES: GiftMilestoneItem[] = [
  {
    id: "cm1",
    points: 100,
    title: "新客激活礼包",
    perks: ["¥20 无门槛券", "7 天极速通道"],
  },
  {
    id: "cm2",
    points: 300,
    title: "成长会员礼盒",
    perks: ["¥80 算力券", "专属徽章", "优先工单"],
  },
  {
    id: "cm3",
    points: 600,
    title: "团队扩容礼包",
    perks: ["¥200 团队券", "免费 5 席位", "并发翻倍"],
  },
  {
    id: "cm4",
    points: 1000,
    title: "年度尊享盲盒",
    perks: ["¥500 礼金", "限量周边礼盒", "架构师 1v1"],
  },
];

export function CampaignsModule({ notify }: { notify: Notify }) {
  const [bannerTone, setBannerTone] = useState<PromoBannerVariant>("promo");
  const [points, setPoints] = useState(420);

  return (
    <div className="grid min-w-0 gap-5">
      <FlatCard
        eyebrow="Forma Admin / Campaigns"
        title="营销与激励中心"
        description="实时配置全站推广活动横幅、打孔礼券、签到积分与老带新返佣策略。"
        action={
          <SegmentedControl<PromoBannerVariant>
            ariaLabel="切换活动横幅配色"
            size="sm"
            value={bannerTone}
            onChange={setBannerTone}
            options={[
              { value: "promo", label: "珊瑚红" },
              { value: "gold", label: "鎏金" },
              { value: "violet", label: "电光紫" },
              { value: "mint", label: "翡翠" },
            ]}
          />
        }
      >
        <SculptedPromoBanner
          variant={bannerTone}
          badge="线上投放中 · Q4 冲刺"
          title="企业版年付立减 20%，加赠 500 算力卡时礼盒"
          description="已触达 14,820 位活跃客户 · 当前转化率 6.4% · 支持与打孔礼券叠加。"
          perks={["年付 8 折", "加赠 500 卡时", "自动发券"]}
          countdownSeconds={124580}
          ctaLabel="发布推广更新"
          onAction={() => notify("已将最新活动横幅推送至全站首页")}
        />
      </FlatCard>

      <FormaGrid cols={2} gap="md">
        <SculptedCouponCard
          badge="NEW USER"
          title="新客首单无门槛算力券"
          subtitle="已领取 1,240 / 2,000 张 · 核销率 68%"
          value="50"
          unit="¥"
          threshold="满 ¥100 可用"
          code="ADMIN50"
          expiresAt="2027-01-31"
          tone="promo"
          onClaim={(code) => notify(`已测试领取券码 ${code}`)}
          onCopy={(code) => notify(`已复制券码 ${code}`)}
        />
        <SculptedCouponCard
          badge="VIP GIFT"
          title="老带新专属 8.5 折鎏金礼券"
          subtitle="邀约转化自动下发 · 支持团队转赠"
          value="8.5"
          unit=""
          threshold="全场通用折扣"
          code="VIP85"
          expiresAt="2027-02-15"
          tone="gold"
          defaultClaimed
          onCopy={(code) => notify(`已复制礼品券码 ${code}`)}
        />
      </FormaGrid>

      <SculptedCheckInStreak
        tone="gold"
        title="7 日连签规则预览"
        defaultCompletedDays={4}
        onCheckIn={(day, reward) => {
          setPoints((p) => p + 30);
          notify(`模拟第 ${day} 天签到成功（${reward}）`);
        }}
      />

      <SculptedGiftPackCard
        tone="violet"
        currentPoints={points}
        milestones={CAMPAIGN_MILESTONES}
        defaultClaimedIds={["cm1"]}
        onClaim={(m) => notify(`已模拟发放礼盒「${m.title}」`)}
      />

      <SculptedReferralCard
        tone="mint"
        inviteCode="STAR-2026"
        inviteUrl="https://forma.cloud/invite/STAR-2026"
        invitedCount={18}
        earnedReward="¥ 900"
        pendingReward="¥ 250"
        recentInvitees={REFERRAL_AVATARS}
        onCopyCode={(code) => notify(`已复制渠道码 ${code}`)}
        onCopyLink={() => notify("已复制推广链接")}
        onShare={() => notify("已导出推广渠道海报 PNG")}
      />
    </div>
  );
}

/* ==========================================================================
   2. 组织架构（Organization Tree & Headcount）
   ========================================================================== */
interface DeptInfo {
  id: string;
  name: string;
  code: string;
  lead: string;
  headcount: number;
  budget: number;
  location: string;
  summary: string;
  members: FlatAvatarItem[];
}

const DEPT_MAP: Record<string, DeptInfo> = {
  hq: {
    id: "hq",
    name: "星河数字科技（总部）",
    code: "ORG-001",
    lead: "林晓",
    headcount: 48,
    budget: 56,
    location: "上海 · 张江",
    summary: "统筹产品研发、商业化增长、客户成功与企业级平台治理。",
    members: [
      { id: "o1", name: "林晓", initials: "林", tone: "accent", status: "online" },
      { id: "o2", name: "周琪", initials: "周", tone: "ok", status: "online" },
      { id: "o3", name: "陈远", initials: "陈", tone: "ink", status: "busy" },
      { id: "o4", name: "沈瑜", initials: "沈", tone: "warn", status: "online" },
    ],
  },
  rd: {
    id: "rd",
    name: "产研中心",
    code: "ORG-100",
    lead: "陈远",
    headcount: 22,
    budget: 26,
    location: "上海 / 杭州",
    summary: "负责核心平台架构、Forma 设计系统与 GPU 调度引擎研发。",
    members: [
      { id: "r1", name: "陈远", initials: "陈", tone: "accent", status: "online" },
      { id: "r2", name: "方舟", initials: "方", tone: "ok", status: "online" },
      { id: "r3", name: "江川", initials: "江", tone: "ink", status: "online" },
    ],
  },
  "rd-fe": {
    id: "rd-fe",
    name: "前端与设计系统组",
    code: "ORG-101",
    lead: "方舟",
    headcount: 9,
    budget: 10,
    location: "上海",
    summary: "维护 109 个纯扁平组件、MCP 工具链与全站无障碍合规。",
    members: [
      { id: "f1", name: "方舟", initials: "方", tone: "accent", status: "online" },
      { id: "f2", name: "宋宁", initials: "宋", tone: "ok", status: "online" },
    ],
  },
  "rd-infra": {
    id: "rd-infra",
    name: "云原生与基础设施组",
    code: "ORG-102",
    lead: "江川",
    headcount: 13,
    budget: 16,
    location: "杭州",
    summary: "负责多区域 GPU 集群、灰度发布网关与可观测性平台。",
    members: [
      { id: "i1", name: "江川", initials: "江", tone: "ink", status: "online" },
      { id: "i2", name: "顾言", initials: "顾", tone: "warn", status: "busy" },
    ],
  },
  biz: {
    id: "biz",
    name: "商业化与运营中心",
    code: "ORG-200",
    lead: "周琪",
    headcount: 16,
    budget: 18,
    location: "北京 / 深圳",
    summary: "负责企业大客户拓展、渠道返佣激励与全站增长运营。",
    members: [
      { id: "b1", name: "周琪", initials: "周", tone: "ok", status: "online" },
      { id: "b2", name: "程悦", initials: "程", tone: "accent", status: "online" },
      { id: "b3", name: "吴彤", initials: "吴", tone: "warn", status: "offline" },
    ],
  },
  gov: {
    id: "gov",
    name: "财务与合规治理部",
    code: "ORG-300",
    lead: "沈瑜",
    headcount: 10,
    budget: 12,
    location: "上海",
    summary: "负责账期对账、发票结算、数据安全审计与权限合规。",
    members: [
      { id: "g1", name: "沈瑜", initials: "沈", tone: "warn", status: "online" },
      { id: "g2", name: "许文", initials: "许", tone: "ink", status: "online" },
      { id: "g3", name: "李澄", initials: "李", tone: "accent", status: "online" },
    ],
  },
};

const ORG_TREE: TreeNodeItem[] = [
  {
    id: "hq",
    label: "星河数字科技（总部）",
    kind: "folder",
    badge: "48 人",
    children: [
      {
        id: "rd",
        label: "产研中心",
        kind: "folder",
        badge: "22 人",
        children: [
          { id: "rd-fe", label: "前端与设计系统组", kind: "file", badge: "9 人" },
          { id: "rd-infra", label: "云原生与基础设施组", kind: "file", badge: "13 人" },
        ],
      },
      { id: "biz", label: "商业化与运营中心", kind: "file", badge: "16 人" },
      { id: "gov", label: "财务与合规治理部", kind: "file", badge: "10 人" },
    ],
  },
];

export function OrganizationModule({ notify }: { notify: Notify }) {
  const [selectedId, setSelectedId] = useState("rd-fe");
  const [syncing, setSyncing] = useState(false);

  const dept = DEPT_MAP[selectedId] ?? DEPT_MAP.hq;
  const fillPct = Math.round((dept.headcount / dept.budget) * 100);

  const handleSync = () => {
    setSyncing(true);
    window.setTimeout(() => {
      setSyncing(false);
      notify(`已同步「${dept.name}」最新编制数据`);
    }, 900);
  };

  return (
    <div className="grid min-w-0 gap-5">
      <section className="flex min-w-0 flex-col gap-4 rounded-card-xl bg-surface p-5 sm:flex-row sm:items-center sm:justify-between sm:p-7">
        <div className="min-w-0 space-y-3">
          <p className={caption}>Forma Admin / Organization</p>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            组织架构与编制管理
          </h1>
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge tone="accent">4 个一级中心</StatusBadge>
            <StatusBadge tone="ok" dot={false}>
              在编 48 / 56 人（86%）
            </StatusBadge>
            <PillButton size="sm" variant="secondary" onClick={handleSync}>
              刷新编制同步
            </PillButton>
          </div>
        </div>
        <div className="w-32 shrink-0 self-end sm:w-40 sm:self-auto">
          <FormaIllustration name="cloud-cluster" />
        </div>
      </section>

      <FormaSplit
        ratio="1:2"
        left={
          <SculptedTreeView
            eyebrow="Org Hierarchy"
            title="部门层级目录"
            nodes={ORG_TREE}
            selectedId={selectedId}
            onSelect={(node) => setSelectedId(node.id)}
            defaultExpandedIds={["hq", "rd"]}
            className="h-full"
          />
        }
        right={
          <FormaLoadingOverlay
            loading={syncing}
            variant="iso-pulse"
            label="正在同步 HRIS 编制数据…"
            className="rounded-card-xl"
          >
            <FlatCard
              eyebrow={`Department / ${dept.code}`}
              title={dept.name}
              description={dept.summary}
              action={
                <StatusBadge tone={fillPct >= 85 ? "ok" : "accent"}>
                  编制达成 {fillPct}%
                </StatusBadge>
              }
              className="space-y-5"
            >
              <FlatDescriptionList
                columns={2}
                className="rounded-none! bg-transparent! p-0!"
                items={[
                  { label: "部门负责人", value: dept.lead },
                  { label: "办公地点", value: dept.location },
                  {
                    label: "当前在编人数",
                    value: `${dept.headcount} 人`,
                    mono: true,
                  },
                  {
                    label: "年度编制预算",
                    value: `${dept.budget} 人`,
                    mono: true,
                  },
                ]}
              />

              <FlatProgressBar
                label="年度编制使用率"
                value={fillPct}
                tone={fillPct >= 90 ? "warn" : "accent"}
                showValue
              />

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-[22px] bg-bg px-4 py-3.5">
                <div>
                  <span className="block font-mono text-[10px] font-semibold tracking-widest text-ink-3 uppercase">
                    Core Members
                  </span>
                  <span className="mt-0.5 block text-xs text-ink-2">
                    部门核心成员与在线状态
                  </span>
                </div>
                <SculptedAvatarStack items={dept.members} size="sm" max={4} />
              </div>
            </FlatCard>
          </FormaLoadingOverlay>
        }
      />
    </div>
  );
}

/* ==========================================================================
   3. 审计日志（Security & Operation Audit Logs）
   ========================================================================== */
interface AuditLogRow {
  id: string;
  time: string;
  actor: string;
  module: string;
  action: string;
  risk: "低危" | "中危" | "高危";
  ip: string;
  payload: string;
}

const AUDIT_LOGS: AuditLogRow[] = [
  {
    id: "AUD-9041",
    time: "2026-12-24 21:42:18",
    actor: "林晓",
    module: "用户与权限",
    action: "修改成员角色（管理员 → 运营）",
    risk: "中危",
    ip: "10.24.18.92",
    payload: JSON.stringify(
      {
        eventId: "AUD-9041",
        targetUser: "U1024",
        diff: { role: ["管理员", "运营"] },
        mfaVerified: true,
      },
      null,
      2
    ),
  },
  {
    id: "AUD-9040",
    time: "2026-12-24 21:15:04",
    actor: "沈瑜",
    module: "订单与财务",
    action: "导出近 90 天财务对账单（CSV）",
    risk: "高危",
    ip: "10.24.31.14",
    payload: JSON.stringify(
      {
        eventId: "AUD-9040",
        scope: "90d-ledger",
        rowsExported: 90,
        watermark: "shenyu@forma.example",
      },
      null,
      2
    ),
  },
  {
    id: "AUD-9039",
    time: "2026-12-24 20:51:33",
    actor: "周琪",
    module: "营销与激励",
    action: "上线冬季算力节活动横幅（珊瑚红）",
    risk: "低危",
    ip: "10.24.12.67",
    payload: JSON.stringify(
      {
        eventId: "AUD-9039",
        campaignId: "CMP-2026-Q4",
        variant: "promo",
        couponCode: "ADMIN50",
      },
      null,
      2
    ),
  },
  {
    id: "AUD-9038",
    time: "2026-12-24 19:28:10",
    actor: "陈远",
    module: "系统设置",
    action: "开启全员强制双重身份验证（MFA）",
    risk: "高危",
    ip: "10.24.08.11",
    payload: JSON.stringify(
      {
        eventId: "AUD-9038",
        policy: "enforce_mfa",
        previous: false,
        next: true,
      },
      null,
      2
    ),
  },
  {
    id: "AUD-9037",
    time: "2026-12-24 18:10:45",
    actor: "方舟",
    module: "内容与资产",
    action: "发布《冬季产品更新日志》至生产环境",
    risk: "低危",
    ip: "10.24.19.203",
    payload: JSON.stringify(
      {
        eventId: "AUD-9037",
        docId: "DOC-001",
        status: "live",
        reviewers: ["周琪"],
      },
      null,
      2
    ),
  },
  {
    id: "AUD-9036",
    time: "2026-12-24 16:44:12",
    actor: "江川",
    module: "组织架构",
    action: "调整云原生与基础设施组年度编制至 16 人",
    risk: "中危",
    ip: "10.24.05.49",
    payload: JSON.stringify(
      {
        eventId: "AUD-9036",
        orgCode: "ORG-102",
        budget: [14, 16],
      },
      null,
      2
    ),
  },
];

const RISK_TONE: Record<AuditLogRow["risk"], "ok" | "warn" | "danger"> = {
  低危: "ok",
  中危: "warn",
  高危: "danger",
};

export function AuditLogsModule({ notify }: { notify: Notify }) {
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [refreshing, setRefreshing] = useState(false);
  const [activeLog, setActiveLog] = useState<AuditLogRow | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const rows = AUDIT_LOGS.filter((row) => {
    const riskOk =
      !filters.risk || filters.risk === "all" || filters.risk === row.risk;
    const modOk =
      !filters.module ||
      filters.module === "all" ||
      filters.module === row.module;
    const q = search.trim().toLowerCase();
    const textOk =
      !q ||
      [row.id, row.actor, row.module, row.action, row.ip]
        .join(" ")
        .toLowerCase()
        .includes(q);
    return riskOk && modOk && textOk;
  });

  const handleRefresh = () => {
    setRefreshing(true);
    window.setTimeout(() => {
      setRefreshing(false);
      notify("审计日志已同步至最新快照");
    }, 850);
  };

  return (
    <div className="grid min-w-0 gap-5">
      <section className="flex min-w-0 flex-col gap-4 rounded-card-xl bg-surface p-5 sm:flex-row sm:items-center sm:justify-between sm:p-7">
        <div className="min-w-0 space-y-3">
          <p className={caption}>Forma Admin / Security Audit</p>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            安全与操作审计日志
          </h1>
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge tone="ok">实时采集运行中</StatusBadge>
            <StatusBadge tone="danger">高危操作 · 2 条</StatusBadge>
            <PillButton size="sm" variant="secondary" onClick={handleRefresh}>
              拉取最新日志
            </PillButton>
          </div>
        </div>
        <div className="w-32 shrink-0 self-end sm:w-40 sm:self-auto">
          <FormaIllustration name="status-radar" />
        </div>
      </section>

      <FormaLoadingOverlay
        loading={refreshing}
        variant="orbit"
        label="正在校验审计日志签名…"
        className="rounded-card-xl"
      >
        <FlatFilterBar
          eyebrow="Audit Stream"
          title="操作流水检索"
          searchPlaceholder="搜索编号、操作人、IP 或行为"
          searchValue={search}
          onSearchChange={setSearch}
          selected={filters}
          resultCount={rows.length}
          totalCount={AUDIT_LOGS.length}
          onReset={() => {
            setSearch("");
            setFilters({});
          }}
          onSelectFacet={(id, val) => setFilters({ ...filters, [id]: val })}
          facets={[
            {
              id: "risk",
              label: "风险等级",
              options: [
                { value: "all", label: "全部等级" },
                { value: "低危", label: "低危" },
                { value: "中危", label: "中危" },
                { value: "高危", label: "高危" },
              ],
            },
            {
              id: "module",
              label: "所属模块",
              options: [
                { value: "all", label: "全部模块" },
                { value: "用户与权限", label: "用户与权限" },
                { value: "订单与财务", label: "订单与财务" },
                { value: "营销与激励", label: "营销与激励" },
                { value: "系统设置", label: "系统设置" },
                { value: "组织架构", label: "组织架构" },
              ],
            },
          ]}
          className="min-w-0 max-sm:p-4!"
        >
          <FlatDataTable
            ariaLabel="审计日志列表"
            rows={rows}
            pageSize={6}
            className="min-w-0 max-sm:[&_table]:min-w-0! max-sm:[&_th]:px-1! max-sm:[&_td]:px-1! max-sm:[&_td]:text-xs"
            columns={[
              {
                key: "id",
                label: "事件编号",
                sortable: true,
                sortValue: (r) => r.id,
                render: (r) => (
                  <button
                    type="button"
                    onClick={() => {
                      setActiveLog(r);
                      setDrawerOpen(true);
                    }}
                    className="cursor-pointer font-mono text-xs font-semibold text-accent hover:underline"
                  >
                    {r.id}
                  </button>
                ),
              },
              {
                key: "actor",
                label: "操作人",
                sortable: true,
                sortValue: (r) => r.actor,
                render: (r) => (
                  <div>
                    <div className="font-semibold text-ink">{r.actor}</div>
                    <div className="font-mono text-[10px] text-ink-3">
                      {r.ip}
                    </div>
                  </div>
                ),
              },
              {
                key: "action",
                label: "操作内容",
                render: (r) => (
                  <div>
                    <div className="text-ink">{r.action}</div>
                    <div className="text-[11px] text-ink-3">{r.module}</div>
                  </div>
                ),
              },
              {
                key: "time",
                label: "时间",
                className: "hidden md:table-cell",
                sortable: true,
                sortValue: (r) => r.time,
                render: (r) => (
                  <span className="font-mono text-xs text-ink-2 tabular-nums">
                    {r.time}
                  </span>
                ),
              },
              {
                key: "risk",
                label: "风险",
                align: "right",
                render: (r) => (
                  <StatusBadge size="sm" tone={RISK_TONE[r.risk]}>
                    {r.risk}
                  </StatusBadge>
                ),
              },
            ]}
          />
        </FlatFilterBar>
      </FormaLoadingOverlay>

      <FlatDrawer
        title="审计事件详情"
        subtitle={activeLog ? `${activeLog.id} · ${activeLog.module}` : undefined}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        footer={
          <PillButton size="sm" onClick={() => setDrawerOpen(false)}>
            关闭
          </PillButton>
        }
      >
        {activeLog && (
          <div className="space-y-4">
            <FlatDescriptionList
              columns={2}
              className="rounded-none! bg-transparent! p-0!"
              items={[
                { label: "操作人", value: activeLog.actor },
                {
                  label: "风险等级",
                  value: (
                    <StatusBadge size="sm" tone={RISK_TONE[activeLog.risk]}>
                      {activeLog.risk}
                    </StatusBadge>
                  ),
                },
                { label: "来源 IP", value: activeLog.ip, mono: true },
                { label: "发生时间", value: activeLog.time, mono: true },
                { label: "行为摘要", value: activeLog.action, span: 2 },
              ]}
            />
            <FlatCodeBlock
              eyebrow="Event Payload"
              title="原始审计报文（JSON）"
              tabs={[
                {
                  id: "json",
                  label: "payload.json",
                  language: "json",
                  code: activeLog.payload,
                },
              ]}
            />
          </div>
        )}
      </FlatDrawer>
    </div>
  );
}
