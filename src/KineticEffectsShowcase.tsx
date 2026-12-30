import { useState } from "react";
import {
  AnimatedMetric,
  FlatCard,
  FlatInput,
  FlatPopoverMenu,
  FlatProgressBar,
  FlatQrCode,
  FlatSidebarNav,
  FormaSection,
  FormaStaggerItem,
  FormaViewTransition,
  PillButton,
  SculptedActivityBubble,
  SculptedBentoReveal,
  SculptedCornerMotif,
  SculptedCountdownFlip,
  SculptedDialKnob,
  SculptedElasticTabs,
  SculptedEqualizerCard,
  SculptedExpandableSearch,
  SculptedFlipCounter,
  SculptedFloatingToolbar,
  SculptedGlobeCard,
  SculptedHoldButton,
  SculptedIdentityShield,
  SculptedInfinityCard,
  SculptedLiveBadgeTicker,
  SculptedMagneticDock,
  SculptedMarqueeStrip,
  SculptedMorphButton,
  SculptedOrbitDeck,
  SculptedPriorityBoard,
  SculptedPulseTimeline,
  SculptedRadarBeacon,
  SculptedRadarScanner,
  SculptedReactionBar,
  SculptedScanReceipt,
  SculptedScratchReveal,
  SculptedSegmentedMeter,
  SculptedSignalMatrix,
  SculptedSpeedometerArc,
  SculptedSpotlightGrid,
  SculptedStepRibbon,
  SculptedSwitch,
  SculptedTypewriterBanner,
  SculptedVoucherPass,
  SculptedWaveFieldCard,
  SculptedWorldDotMap,
  SegmentedControl,
  StatusBadge,
} from "./components/forma";

const DEMO_MARQUEE_ITEMS = [
  { id: "m1", label: "Forma Glacier & Mono", meta: "148 Components", dotTone: "accent" as const },
  { id: "m2", label: "0px Pure Flat", meta: "Zero Shadows", dotTone: "ok" as const },
  { id: "m3", label: "Concentric Geometry", meta: "R_out = R_in + gap", dotTone: "violet" as const },
  { id: "m4", label: "Native Top-Layer", meta: "<dialog>", dotTone: "warn" as const },
  { id: "m5", label: "MCP + Agent Skill", meta: "Zero Deps", dotTone: "promo" as const },
];

const DEMO_ORBIT_CARDS = [
  {
    id: "od-1",
    eyebrow: "01 / TACTILE MOTION",
    title: "无阴影三层色阶叠放",
    description: "通过 bg-surface / bg-surface-2 / bg-surface-3 三级冷灰明度步进表现层叠纵深，零 box-shadow 依旧立体通透。",
    metric: "0px",
    badge: "纯扁平",
  },
  {
    id: "od-2",
    eyebrow: "02 / SPRING PHYSICS",
    title: "克制阻尼弹性曲线",
    description: "所有悬停放大、翻页数字与按钮形变均采用 4% 轻阻尼 --ease-spring，并严格遵循 prefers-reduced-motion。",
    metric: "60fps",
    badge: "顺滑反馈",
  },
  {
    id: "od-3",
    eyebrow: "03 / KEYBOARD FIRST",
    title: "点击切牌与方向键导航",
    description: "支持点击顶层卡片、底部进度胶囊或键盘左右方向键顺位切换，适合新手引导与核心特性轮播。",
    metric: "← / →",
    badge: "无障碍",
  },
];

const DEMO_RADAR_TARGETS = [
  { id: "rt1", label: "HK-Edge-01", x: 124, y: 54, latencyMs: 14, throughput: "3.2 Gbps", tone: "ok" as const },
  { id: "rt2", label: "TYO-Core-04", x: 56, y: 66, latencyMs: 22, throughput: "4.8 Gbps", tone: "accent" as const },
  { id: "rt3", label: "SG-Relay-02", x: 112, y: 128, latencyMs: 39, throughput: "1.9 Gbps", tone: "warn" as const },
];

const DEMO_PRIORITY_ITEMS = [
  { id: "pr1", title: "亚太极速直连（IEPL）", meta: "权重 60% · 14ms" },
  { id: "pr2", title: "东京多线智能分流", meta: "权重 25% · 22ms" },
  { id: "pr3", title: "新加坡灾备兜底集群", meta: "权重 15% · 39ms" },
];

const DEMO_BULK_ITEMS = [
  { id: "bk1", label: "Q4 算力结算账单", meta: "PDF · 2.4 MB" },
  { id: "bk2", label: "边缘节点健康快照", meta: "JSON · 418 KB" },
  { id: "bk3", label: "Forma 148 组件清单", meta: "MD · 92 KB" },
  { id: "bk4", label: "审计日志签名包", meta: "TAR · 5.1 MB" },
];

const DEMO_TICKER_ITEMS = [
  { id: "tk1", tag: "RELEASE", text: "Forma Glacier & Mono 已扩展至 143 个零依赖纯扁平组件", tone: "accent" as const },
  { id: "tk2", tag: "ONLINE", text: "全球 12 区域边缘节点心跳正常 · 平均延迟 18ms", tone: "ok" as const },
  { id: "tk3", tag: "PROMO", text: "冬季算力节活动进行中，刮开下方礼码可立减 ¥80", tone: "promo" as const },
];

const DEMO_SIGNAL_SERVICES = [
  {
    id: "svc-api",
    name: "推理 API 网关（ap-east）",
    uptime: "99.98%",
    latencyMs: 18,
    slots: Array.from({ length: 24 }, (_, i) =>
      i === 14 ? ("degraded" as const) : ("ok" as const)
    ),
  },
  {
    id: "svc-mcp",
    name: "MCP 工具索引服务",
    uptime: "100.00%",
    latencyMs: 6,
    slots: Array.from({ length: 24 }, () => "ok" as const),
  },
];

const DEMO_REACTIONS = [
  { id: "check", label: "赞同", count: 42, reacted: true },
  { id: "star", label: "收藏", count: 19 },
  { id: "spark", label: "丝滑", count: 27 },
  { id: "rocket", label: "推进", count: 11 },
];

const DEMO_SPOTLIGHT_TILES = [
  { id: "sp1", tag: "01 / DIAL", title: "阻尼旋钮控制", description: "支持垂直拖拽与方向键调节", metric: "270°" },
  { id: "sp2", tag: "02 / GAUGE", title: "弹性指针仪表", description: "与旋钮实时同步并切换语义色", metric: "500ms" },
  { id: "sp3", tag: "03 / SEARCH", title: "伸缩胶囊搜索", description: "点击展开宽度与快捷联想标签", metric: "ESC" },
  { id: "sp4", tag: "04 / REACT", title: "微弹互动计数", description: "点击触发 +1 轻盈上浮动效", metric: "+1" },
];

const DEMO_STEP_RIBBON = [
  { id: "s1", title: "拉取镜像", subtitle: "sha256:9f4a 校验通过" },
  { id: "s2", title: "灰度放量", subtitle: "已切流 25% 亚太边缘节点" },
  { id: "s3", title: "健康探测", subtitle: "P99 延迟 18ms · 0 报错" },
  { id: "s4", title: "全量上线", subtitle: "自动归档旧版本快照" },
];

const INITIAL_PULSE_EVENTS = [
  {
    id: "pe-3",
    title: "Tokyo-02 节点自动扩容完成",
    detail: "新增 4 × H100 实例并加入推理负载均衡池",
    time: "刚刚",
    tone: "ok" as const,
  },
  {
    id: "pe-2",
    title: "边缘网关流量峰值预警",
    detail: "ap-east-1 入口并发突破 4,200 req/s",
    time: "2 分钟前",
    tone: "warn" as const,
  },
  {
    id: "pe-1",
    title: "Forma MCP 索引热更新",
    detail: "已同步 133 个组件 Props 与 12 场景等轴测目录",
    time: "6 分钟前",
    tone: "accent" as const,
  },
];

const DEMO_DRILL_ITEMS = [
  {
    id: "hk",
    title: "香港 IEPL 专线集群",
    tag: "VLESS",
    latency: "18 ms",
    load: 38,
    desc: "低延迟直连亚太核心枢纽，进入详情页触发 forma-view-forward 前进转场，返回时触发 forma-view-back 回退转场。",
  },
  {
    id: "jp",
    title: "东京 BGP 优选节点",
    tag: "Hysteria2",
    latency: "28 ms",
    load: 64,
    desc: "晚高峰稳定吞吐，配合 FormaStaggerItem 实现卡片阶梯入场与平滑进度条动画。",
  },
  {
    id: "sg",
    title: "新加坡原生解锁集群",
    tag: "Trojan",
    latency: "34 ms",
    load: 51,
    desc: "全平台一键导入支持，点击右上角下拉菜单体验 FlatPopoverMenu 弹性弹出与视口防裁切。",
  },
];

export function KineticEffectsShowcase() {
  const [voucherActive, setVoucherActive] = useState(true);
  const [beaconOnline, setBeaconOnline] = useState(true);
  const [metricSeed, setMetricSeed] = useState(0);
  const [dockId, setDockId] = useState("home");
  const [flipValue, setFlipValue] = useState(12840);
  const [marqueeDir, setMarqueeDir] = useState<"left" | "right">("left");
  const [stepIdx, setStepIdx] = useState(1);
  const [holdCount, setHoldCount] = useState(0);
  const [pulseEvents, setPulseEvents] = useState(INITIAL_PULSE_EVENTS);
  const [pulseSeq, setPulseSeq] = useState(4);
  const [dialValue, setDialValue] = useState(64);
  const [searchPick, setSearchPick] = useState("");
  const [qrText, setQrText] = useState("https://forma.design/glacier-mono");
  const [activeDrillId, setActiveDrillId] = useState<string | null>(null);
  const [returningToList, setReturningToList] = useState(false);
  const [demoTab, setDemoTab] = useState<"overview" | "nodes" | "security">("overview");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [sidebarActive, setSidebarActive] = useState("dash");
  const [selectedImport, setSelectedImport] = useState("Clash Verge");

  const activeDrillItem = DEMO_DRILL_ITEMS.find((i) => i.id === activeDrillId) ?? null;

  const sampleCents = [1800, 3800, 12800, 36800][metricSeed % 4];
  const sampleBytes = [
    190 * 1024 * 1024 * 1024,
    512 * 1024 * 1024 * 1024,
    1.42 * 1024 * 1024 * 1024 * 1024,
    68.5 * 1024 * 1024 * 1024,
  ][metricSeed % 4];
  const sampleCount = [42, 128, 1024, 9][metricSeed % 4];

  return (
    <div id="kinetic-effects-showcase" className="forma-panel-in scroll-mt-24 space-y-5">
      <FormaSection
        eyebrow="KINETIC CANVAS · MOTION · UI TRANSITIONS"
        title="动效、交互转场与视觉特效套件（14 个新增组件）"
        description="包含方向性视图切换（FormaViewTransition）、阶梯卡片入场（FormaStaggerItem）、平滑侧栏伸缩、弹性下拉弹出、3D 微点阵交互雕塑、动态建筑角饰与本地真二维码。"
      >
        {/* 0. Live UI Transition & Micro-Interaction Playground */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Directional List <-> Detail Transition + Staggered Cards */}
          <FlatCard variant="surface" radius="xl" padding="lg" className="lg:col-span-7">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold text-ink">
                  FormaViewTransition &amp; FormaStaggerItem · 列表/详情方向转场
                </h3>
                <p className="mt-0.5 text-xs text-ink-3">
                  点击条目触发前进滑入（forward），点击返回触发回退滑出（back），列表项按 32ms 阶梯入场
                </p>
              </div>
              <FlatPopoverMenu
                align="right"
                trigger={
                  <span className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full bg-surface-2 px-3.5 text-xs font-semibold text-ink transition-colors hover:bg-surface-3">
                    {selectedImport}
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="m6 9 6 6 6-6" />
                    </svg>
                  </span>
                }
                items={[
                  { id: "clash", label: "Clash Verge", shortcut: "Clash", onSelect: () => setSelectedImport("Clash Verge") },
                  { id: "singbox", label: "Sing-box", shortcut: "All", onSelect: () => setSelectedImport("Sing-box") },
                  { id: "hiddify", label: "Hiddify", shortcut: "All", onSelect: () => setSelectedImport("Hiddify") },
                  { id: "sr", label: "Shadowrocket", shortcut: "iOS", separatorBefore: true, onSelect: () => setSelectedImport("Shadowrocket") },
                  { id: "surge", label: "Surge", shortcut: "Apple", onSelect: () => setSelectedImport("Surge") },
                ]}
              />
            </div>

            {activeDrillItem ? (
              <FormaViewTransition
                viewKey={`detail-${activeDrillItem.id}`}
                direction="forward"
                className="space-y-4 rounded-[22px] bg-bg p-5"
              >
                <div className="flex items-center justify-between gap-3">
                  <PillButton
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      setReturningToList(true);
                      setActiveDrillId(null);
                    }}
                  >
                    ← 返回列表
                  </PillButton>
                  <StatusBadge tone="ok" dot pulse size="sm">
                    {activeDrillItem.latency}
                  </StatusBadge>
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="text-base font-bold text-ink">{activeDrillItem.title}</h4>
                    <StatusBadge tone="accent" size="sm">
                      {activeDrillItem.tag}
                    </StatusBadge>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-ink-2">
                    {activeDrillItem.desc}
                  </p>
                </div>
                <FlatProgressBar
                  label="当前负载（首帧自动动画填充）"
                  value={activeDrillItem.load}
                  tone={activeDrillItem.load > 60 ? "warn" : "accent"}
                />
              </FormaViewTransition>
            ) : (
              <FormaViewTransition
                viewKey="drill-list"
                direction={returningToList ? "back" : "fade"}
                className="space-y-2.5"
              >
                {DEMO_DRILL_ITEMS.map((item, idx) => (
                  <FormaStaggerItem key={item.id} index={idx}>
                    <button
                      type="button"
                      onClick={() => {
                        setReturningToList(false);
                        setActiveDrillId(item.id);
                      }}
                      className="forma-action flex w-full cursor-pointer items-center justify-between gap-3 rounded-[18px] bg-bg px-4 py-3 text-left transition-colors hover:bg-surface-2"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <SculptedRadarBeacon online size={18} />
                        <span className="truncate text-sm font-semibold text-ink">
                          {item.title}
                        </span>
                        <StatusBadge tone="accent" size="sm">
                          {item.tag}
                        </StatusBadge>
                      </div>
                      <span className="shrink-0 font-mono text-xs text-ink-3">
                        {item.latency} →
                      </span>
                    </button>
                  </FormaStaggerItem>
                ))}
              </FormaViewTransition>
            )}
          </FlatCard>

          {/* Smooth Collapsible Sidebar + Sliding Segmented Control Panel Switch */}
          <FlatCard variant="surface" radius="xl" padding="lg" className="flex flex-col justify-between gap-4 lg:col-span-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold text-ink">
                  侧栏平移伸缩 &amp; 分段面板切换
                </h3>
                <p className="mt-0.5 text-xs text-ink-3">
                  丝滑宽度过渡 + 弹簧滑块分段器 + 面板淡入切换
                </p>
              </div>
              <SegmentedControl<"overview" | "nodes" | "security">
                ariaLabel="切换示例面板"
                size="sm"
                value={demoTab}
                onChange={setDemoTab}
                options={[
                  { value: "overview", label: "概览" },
                  { value: "nodes", label: "线路" },
                  { value: "security", label: "安全" },
                ]}
              />
            </div>

            <div className="flex min-h-[188px] gap-3 rounded-[22px] bg-bg p-3">
              <FlatSidebarNav
                brand="Forma"
                collapsed={sidebarCollapsed}
                onCollapsedChange={setSidebarCollapsed}
                activeId={sidebarActive}
                onChange={setSidebarActive}
                items={[
                  {
                    id: "dash",
                    label: "仪表盘",
                    group: "导航",
                    icon: (
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="3" y="3" width="7" height="7" rx="2" />
                        <rect x="14" y="3" width="7" height="7" rx="2" />
                        <rect x="3" y="14" width="7" height="7" rx="2" />
                        <rect x="14" y="14" width="7" height="7" rx="2" />
                      </svg>
                    ),
                  },
                  {
                    id: "plan",
                    label: "订阅方案",
                    group: "导航",
                    badge: "NEW",
                    icon: (
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M12 3 4 7.5v9L12 21l8-4.5v-9L12 3Z" />
                      </svg>
                    ),
                  },
                  {
                    id: "order",
                    label: "订单记录",
                    group: "导航",
                    icon: (
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M6 3h12a1 1 0 0 1 1 1v17l-3-2-3 2-3-2-3 2-3-2V4a1 1 0 0 1 1-1Z" />
                      </svg>
                    ),
                  },
                ]}
                className="shrink-0"
              />
              <FormaViewTransition
                viewKey={`${demoTab}-${sidebarActive}`}
                direction="fade"
                className="flex min-w-0 flex-1 flex-col justify-between rounded-[18px] bg-surface p-4"
              >
                <div className="space-y-1.5">
                  <StatusBadge tone="accent" size="sm">
                    {demoTab.toUpperCase()}
                  </StatusBadge>
                  <div className="text-sm font-semibold text-ink">
                    {demoTab === "overview"
                      ? "平滑侧栏缩放过渡"
                      : demoTab === "nodes"
                        ? "实时状态呼吸动效"
                        : "零闪烁顶层弹窗体系"}
                  </div>
                  <p className="text-xs leading-relaxed text-ink-3">
                    点击左侧折叠箭头体验宽度平移与文字平滑渐隐；切换上方分段器体验弹簧滑块与内容入场。
                  </p>
                </div>
                <div className="flex items-center justify-between pt-2">
                  <span className="font-mono text-[11px] text-ink-3">
                    {sidebarCollapsed ? "Collapsed · 72px" : "Expanded · 244px"}
                  </span>
                  <PillButton
                    size="sm"
                    variant="secondary"
                    onClick={() => setSidebarCollapsed((c) => !c)}
                  >
                    {sidebarCollapsed ? "展开" : "收起"}
                  </PillButton>
                </div>
              </FormaViewTransition>
            </div>
          </FlatCard>
        </div>

        {/* 1. Interactive Spring-Physics World Dot Map */}
        <FlatCard variant="surface" radius="xl" padding="lg" className="overflow-hidden">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-semibold text-ink">
                SculptedWorldDotMap · 弹簧物理世界点阵地图
              </h3>
              <p className="mt-0.5 text-xs text-ink-3">
                5 组随机迁移呼吸热区 + 120fps 欠阻尼鼠标悬停弹起物理特效 + 脉冲枢纽标记（移动鼠标体验弹性交互）
              </p>
            </div>
            <StatusBadge tone="accent" dot pulse>
              Interactive Canvas
            </StatusBadge>
          </div>
          <div className="relative overflow-hidden rounded-[22px] bg-bg p-3">
            <SculptedWorldDotMap className="w-full" />
          </div>
        </FlatCard>

        {/* 2. Three 3D Micro-Dot Canvas Sculptures */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          <FlatCard variant="surface" radius="xl" padding="md" className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-ink">SculptedGlobeCard</span>
              <span className="font-mono text-[10px] text-ink-3">3D 真实大陆地球 · 可拖拽</span>
            </div>
            <div className="h-[268px] overflow-hidden rounded-[22px] bg-bg">
              <SculptedGlobeCard className="bg-transparent!" />
            </div>
          </FlatCard>

          <FlatCard variant="surface" radius="xl" padding="md" className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-ink">SculptedInfinityCard</span>
              <span className="font-mono text-[10px] text-ink-3">3D 莫比乌斯无限流光环</span>
            </div>
            <div className="h-[268px] overflow-hidden rounded-[22px] bg-bg">
              <SculptedInfinityCard className="bg-transparent!" />
            </div>
          </FlatCard>

          <FlatCard variant="surface" radius="xl" padding="md" className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-ink">SculptedWaveFieldCard</span>
              <span className="font-mono text-[10px] text-ink-3">3D 流动带宽微点波面</span>
            </div>
            <div className="h-[268px] overflow-hidden rounded-[22px] bg-bg">
              <SculptedWaveFieldCard className="bg-transparent!" />
            </div>
          </FlatCard>
        </div>

        {/* 3. Edge-Bleeding Corner Motifs */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {(
            [
              { variant: "arcs" as const, name: "arcs · 同心冰川流光弧", featured: false },
              { variant: "dot-orbit" as const, name: "dot-orbit · 曲面微点轨珠", featured: true },
              { variant: "lattice" as const, name: "lattice · 斜向精密切面晶格", featured: false },
            ]
          ).map((item) => (
            <FlatCard
              key={item.variant}
              variant="surface"
              radius="xl"
              padding="lg"
              className={`relative overflow-hidden ${item.featured ? "ring-2 ring-accent" : ""}`}
            >
              <SculptedCornerMotif variant={item.variant} featured={item.featured} />
              <div className="relative z-10 space-y-2 pr-12">
                <StatusBadge tone={item.featured ? "accent" : "neutral"} size="sm">
                  SculptedCornerMotif
                </StatusBadge>
                <div className="text-base font-bold text-ink">{item.name}</div>
                <p className="text-xs leading-relaxed text-ink-3">
                  无背景色块侵染、出血式贴合卡片右上角的建筑级动态线稿与粒子角饰。
                </p>
              </div>
            </FlatCard>
          ))}
        </div>

        {/* 4. Kinetic SVG Glyphs + Voucher Pass + Local QR + AnimatedMetric */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <FlatCard variant="surface" radius="xl" padding="lg" className="lg:col-span-5">
            <div className="mb-4 flex items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold text-ink">SculptedVoucherPass</h3>
                <p className="text-[11px] text-ink-3">斜向扫光 + 错相悬浮打孔礼券</p>
              </div>
              <SculptedSwitch
                checked={voucherActive}
                onChange={setVoucherActive}
                label="激活态"
              />
            </div>
            <SculptedVoucherPass active={voucherActive} />
          </FlatCard>

          <FlatCard variant="surface" radius="xl" padding="lg" className="lg:col-span-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold text-ink">FlatQrCode</h3>
                <p className="text-[11px] text-ink-3">零外链 · 本地标准 ISO-18004 真二维码</p>
              </div>
            </div>
            <div className="space-y-3">
              <FlatInput
                aria-label="二维码内容"
                value={qrText}
                onChange={(e) => setQrText(e.target.value)}
                placeholder="输入任意链接实时生成"
                shape="pill"
              />
              <FlatQrCode value={qrText || "https://forma.design"} size={148} hideCopy />
            </div>
          </FlatCard>

          <FlatCard variant="surface" radius="xl" padding="lg" className="flex flex-col justify-between gap-5 lg:col-span-3">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-ink">动态微徽标与数值</h3>
                <SculptedSwitch
                  checked={beaconOnline}
                  onChange={setBeaconOnline}
                  label="在线"
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-[18px] bg-bg p-3.5">
                <SculptedIdentityShield size={46} />
                <SculptedScanReceipt size={44} />
                <SculptedActivityBubble active={beaconOnline} />
                <div className="grid size-10 place-items-center rounded-[13px] bg-surface">
                  <SculptedRadarBeacon online={beaconOnline} size={22} />
                </div>
              </div>
            </div>

            <div className="space-y-2.5 rounded-[18px] bg-bg p-3.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="whitespace-nowrap text-ink-3">金额 · Currency</span>
                <AnimatedMetric
                  value={sampleCents}
                  mode="currency"
                  className="whitespace-nowrap text-sm font-bold text-accent"
                />
              </div>
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="whitespace-nowrap text-ink-3">流量 · Bytes</span>
                <AnimatedMetric
                  value={sampleBytes}
                  mode="bytes"
                  delayMs={60}
                  className="whitespace-nowrap text-sm font-bold text-ink"
                />
              </div>
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="whitespace-nowrap text-ink-3">计数 · Count</span>
                <AnimatedMetric
                  value={sampleCount}
                  mode="count"
                  suffix=" 台"
                  delayMs={120}
                  className="whitespace-nowrap text-sm font-bold text-ok"
                />
              </div>
              <PillButton
                size="sm"
                variant="secondary"
                className="mt-1 w-full justify-center"
                onClick={() => setMetricSeed((s) => s + 1)}
              >
                切换数值触发动画
              </PillButton>
            </div>
          </FlatCard>
        </div>

        {/* Batch 15: 5 New Interactive Kinetic Components */}
        <div className="space-y-5 pt-2">
          <SculptedMarqueeStrip
            items={DEMO_MARQUEE_ITEMS}
            direction={marqueeDir}
            speed="normal"
            ariaLabel="Forma 特性动态跑马灯"
          />

          <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
            {/* Left Column: Magnetic Dock Card + Morph Button Card */}
            <div className="grid gap-5 lg:col-span-6">
              <FlatCard
                variant="surface"
                radius="xl"
                padding="lg"
                className="space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-mono text-[10px] font-semibold tracking-widest text-ink-3 uppercase">
                      SculptedMagneticDock
                    </span>
                    <h3 className="mt-0.5 text-base font-semibold text-ink">
                      磁吸邻域缩放悬浮坞
                    </h3>
                  </div>
                  <StatusBadge tone="accent" size="sm">
                    当前 · {dockId}
                  </StatusBadge>
                </div>

                <div className="flex justify-center rounded-[22px] bg-bg px-3 pt-10 pb-5">
                  <SculptedMagneticDock
                    activeId={dockId}
                    onSelect={setDockId}
                    items={[
                      {
                        id: "home",
                        label: "总览工作台",
                        icon: (
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <rect x="3" y="3" width="7" height="7" rx="1.5" />
                            <rect x="14" y="3" width="7" height="7" rx="1.5" />
                            <rect x="3" y="14" width="7" height="7" rx="1.5" />
                            <rect x="14" y="14" width="7" height="7" rx="1.5" />
                          </svg>
                        ),
                      },
                      {
                        id: "nodes",
                        label: "全球节点",
                        badge: 4,
                        icon: (
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <circle cx="12" cy="12" r="9" />
                            <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
                          </svg>
                        ),
                      },
                      {
                        id: "rewards",
                        label: "营销礼盒",
                        icon: (
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <rect x="3" y="8" width="18" height="4" rx="1" />
                            <path d="M12 8v13M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7" />
                          </svg>
                        ),
                      },
                      {
                        id: "terminal",
                        label: "MCP 工具",
                        icon: (
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M4 17l6-5-6-5M12 19h8" />
                          </svg>
                        ),
                      },
                      {
                        id: "settings",
                        label: "系统偏好",
                        icon: (
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <circle cx="12" cy="12" r="3" />
                            <path d="M12 3v3M12 18v3M3 12h3M18 12h3" />
                          </svg>
                        ),
                      },
                    ]}
                  />
                </div>
              </FlatCard>

              <FlatCard
                variant="surface"
                radius="xl"
                padding="lg"
                className="space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-mono text-[10px] font-semibold tracking-widest text-ink-3 uppercase">
                      SculptedMorphButton
                    </span>
                    <h4 className="mt-0.5 text-base font-semibold text-ink">
                      多态形变胶囊按钮（成功 / 抖动报错）
                    </h4>
                  </div>
                  <SegmentedControl<"left" | "right">
                    ariaLabel="切换跑马灯方向"
                    size="sm"
                    value={marqueeDir}
                    onChange={setMarqueeDir}
                    options={[
                      { value: "left", label: "← 左滑" },
                      { value: "right", label: "右滑 →" },
                    ]}
                  />
                </div>

                <p className="text-xs leading-relaxed text-ink-2">
                  单钮平滑形变过渡 idle → loading → success / error，成功态绘制对勾，失败态轻水平抖动并自动复位。
                </p>

                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <SculptedMorphButton
                    idleLabel="发布到生产环境"
                    loadingLabel="正在校验构建…"
                    successLabel="发布成功"
                    onTrigger={() =>
                      new Promise<boolean>((resolve) =>
                        window.setTimeout(() => resolve(true), 850)
                      )
                    }
                  />
                  <SculptedMorphButton
                    size="sm"
                    idleLabel="模拟校验失败"
                    loadingLabel="校验中…"
                    errorLabel="签名校验失败"
                    onTrigger={() =>
                      new Promise<boolean>((resolve) =>
                        window.setTimeout(() => resolve(false), 700)
                      )
                    }
                  />
                </div>
              </FlatCard>
            </div>

            {/* Flip Counter + Orbit Card Deck */}
            <div className="grid gap-5 lg:col-span-6">
              <FlatCard
                variant="surface"
                radius="xl"
                padding="lg"
                className="space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-mono text-[10px] font-semibold tracking-widest text-ink-3 uppercase">
                      SculptedFlipCounter
                    </span>
                    <h3 className="mt-0.5 text-base font-semibold text-ink">
                      纯扁平机械翻页数字牌
                    </h3>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <PillButton
                      size="sm"
                      variant="secondary"
                      onClick={() => setFlipValue((v) => v + 137)}
                    >
                      +137
                    </PillButton>
                    <PillButton
                      size="sm"
                      variant="primary"
                      onClick={() => setFlipValue((v) => v + 1024)}
                    >
                      +1,024
                    </PillButton>
                  </div>
                </div>

                <SculptedFlipCounter
                  value={flipValue}
                  prefix="¥"
                  suffix="CNY"
                  tone="accent"
                  size="md"
                  label="今日实时成交额"
                />
              </FlatCard>

              <SculptedOrbitDeck
                cards={DEMO_ORBIT_CARDS}
                ariaLabel="Forma 动效特性层叠卡片堆"
              />
            </div>
          </div>

          {/* Batch 16: Step Ribbon, Hold-to-Confirm, Sliding Shutter, Equalizer & Live Pulse Stream */}
          <SculptedStepRibbon
            steps={DEMO_STEP_RIBBON}
            activeIndex={stepIdx}
            onStepChange={setStepIdx}
            ariaLabel="生产发布流体步骤条"
          />

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div className="grid gap-5 lg:col-span-5">
              <SculptedEqualizerCard
                tone="accent"
                defaultPreset="normal"
              />

              <FlatCard
                variant="surface"
                radius="xl"
                padding="lg"
                className="space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-mono text-[10px] font-semibold tracking-widest text-ink-3 uppercase">
                      SculptedHoldButton
                    </span>
                    <h4 className="mt-0.5 text-base font-semibold text-ink">
                      长按确认防误触胶囊
                    </h4>
                  </div>
                  <StatusBadge tone="neutral" size="sm">
                    已触发 {holdCount} 次
                  </StatusBadge>
                </div>
                <p className="text-xs leading-relaxed text-ink-2">
                  长按鼠标、触屏或空格键 0.9 秒完成进度填充，提前松手自动回弹取消，替代繁琐的二次确认弹窗。
                </p>
                <div className="flex flex-wrap items-center gap-2.5">
                  <SculptedHoldButton
                    label="长按销毁临时节点"
                    holdingLabel="继续按住确认销毁…"
                    confirmedLabel="节点已安全销毁"
                    tone="danger"
                    onConfirm={() => setHoldCount((c) => c + 1)}
                  />
                  <SculptedHoldButton
                    size="sm"
                    label="长按重置配额"
                    holdingLabel="蓄力重置中…"
                    confirmedLabel="配额已重置"
                    tone="accent"
                    durationMs={700}
                    onConfirm={() => setHoldCount((c) => c + 1)}
                  />
                </div>
              </FlatCard>
            </div>

            <div className="grid gap-5 lg:col-span-7">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <SculptedBentoReveal
                  eyebrow="Bento Shutter"
                  title="API 网关吞吐"
                  metric="99.98%"
                  frontHint="悬停 / 点击展开"
                  revealTitle="Quick Action · Gateway"
                  revealTone="accent"
                  revealContent={
                    <div className="space-y-3">
                      <p className="text-xs leading-relaxed opacity-90">
                        全部 12 个边缘区域响应正常，平均 TTFB 18ms，支持一键触发灰度切换。
                      </p>
                      <div className="flex items-center gap-2 font-mono text-[11px] opacity-85">
                        <span>HK · 14ms</span>
                        <span>·</span>
                        <span>SG · 21ms</span>
                        <span>·</span>
                        <span>TYO · 19ms</span>
                      </div>
                    </div>
                  }
                />
                <SculptedBentoReveal
                  eyebrow="Bento Shutter"
                  title="本月节省算力成本"
                  metric="¥ 42.8k"
                  frontHint="悬停 / 点击展开"
                  revealTitle="Cost Breakdown"
                  revealTone="bg"
                  revealContent={
                    <div className="space-y-2 text-xs text-ink-2">
                      <div className="flex justify-between">
                        <span>弹性缩容节省</span>
                        <span className="font-mono font-semibold text-ok">¥ 28,400</span>
                      </div>
                      <div className="flex justify-between">
                        <span>竞价实例抵扣</span>
                        <span className="font-mono font-semibold text-accent">¥ 14,400</span>
                      </div>
                    </div>
                  }
                />
              </div>

              <SculptedPulseTimeline
                events={pulseEvents}
                onSimulateEvent={() => {
                  const tones = ["ok", "accent", "warn"] as const;
                  const tone = tones[pulseSeq % tones.length];
                  const samples = [
                    { title: "新加坡节点镜像同步完毕", detail: "v2.4.1 模型权重校验通过（0 丢包）" },
                    { title: "自动弹性伸缩触发", detail: "推理队列长度回落至 12，平滑释放 2 台空闲节点" },
                    { title: "高频接口限流保护", detail: "已自动拦截异常突发请求 184 次" },
                  ];
                  const pick = samples[pulseSeq % samples.length];
                  setPulseEvents((prev) => [
                    {
                      id: `pe-${pulseSeq}`,
                      title: pick.title,
                      detail: pick.detail,
                      time: "刚刚",
                      tone,
                    },
                    ...prev.slice(0, 3),
                  ]);
                  setPulseSeq((n) => n + 1);
                }}
              />
            </div>
          </div>

          {/* Batch 17: Rotary Dial + Speedometer Arc, Expandable Search + Reaction Bar, Spotlight Grid */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <SculptedDialKnob
              value={dialValue}
              onChange={setDialValue}
              title="GPU 负载模拟旋钮"
              className="lg:col-span-4"
            />
            <SculptedSpeedometerArc
              value={dialValue}
              title="实时负载指针（联动旋钮）"
              className="lg:col-span-4"
            />
            <FlatCard
              variant="surface"
              radius="xl"
              padding="lg"
              className="flex flex-col justify-between gap-5 lg:col-span-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] font-semibold tracking-widest text-ink-3 uppercase">
                    SculptedExpandableSearch
                  </span>
                  {searchPick && (
                    <StatusBadge tone="accent" size="sm">
                      已选 · {searchPick}
                    </StatusBadge>
                  )}
                </div>
                <SculptedExpandableSearch
                  onSelectSuggestion={setSearchPick}
                />
              </div>

              <div className="space-y-2.5 border-t border-surface-2 pt-4">
                <span className="block font-mono text-[10px] font-semibold tracking-widest text-ink-3 uppercase">
                  SculptedReactionBar · 点击触发 +1 上浮
                </span>
                <SculptedReactionBar items={DEMO_REACTIONS} />
              </div>
            </FlatCard>
          </div>

          <SculptedSpotlightGrid items={DEMO_SPOTLIGHT_TILES} />

          {/* Batch 18: Vertical Ticker, Typewriter, Scratch Reveal, Elastic Tabs & Signal Matrix */}
          <SculptedLiveBadgeTicker items={DEMO_TICKER_ITEMS} />

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <SculptedTypewriterBanner
              phrases={[
                "保持 0px 纯净扁平",
                "拥有丝滑弹性微动效",
                "零依赖即插即用",
              ]}
              className="lg:col-span-6"
            />
            <SculptedScratchReveal
              secretCode="FORMA-2026-VIP"
              className="lg:col-span-6"
            />
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <SculptedElasticTabs
              className="lg:col-span-5"
              items={[
                {
                  id: "motion",
                  label: "动效体系",
                  badge: 4,
                  content: (
                    <p className="text-xs leading-relaxed text-ink-2">
                      内置 --ease-atelier、--ease-out-expo、--ease-spring 与 --ease-snappy 四套物理曲线，全量包裹在 prefers-reduced-motion 媒体查询中。
                    </p>
                  ),
                },
                {
                  id: "tokens",
                  label: "语义令牌",
                  badge: "4×2",
                  content: (
                    <p className="text-xs leading-relaxed text-ink-2">
                      支持 Glacier / Mono 浅深 4 套基础主题与 4 组克制营销语义色，零硬编码十六进制色值。
                    </p>
                  ),
                },
                {
                  id: "mcp",
                  label: "MCP 工具",
                  badge: 6,
                  content: (
                    <p className="text-xs leading-relaxed text-ink-2">
                      零依赖 Node ESM stdio 服务，实时索引全部 143 个组件 Props、12 场景等轴测插画与代码规范审计器。
                    </p>
                  ),
                },
              ]}
            />
            <SculptedSignalMatrix
              services={DEMO_SIGNAL_SERVICES}
              className="lg:col-span-7"
            />
          </div>

          {/* Batch 19: Radar Scanner, Split-Flap Countdown, Stepped Meter, Priority Board & Floating Toolbar */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <SculptedRadarScanner
              targets={DEMO_RADAR_TARGETS}
              className="lg:col-span-6"
            />
            <div className="grid gap-5 lg:col-span-6">
              <SculptedCountdownFlip initialSeconds={5432} />
              <SculptedSegmentedMeter defaultValue={65} />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <SculptedPriorityBoard
              items={DEMO_PRIORITY_ITEMS}
              className="lg:col-span-5"
            />
            <SculptedFloatingToolbar
              items={DEMO_BULK_ITEMS}
              className="lg:col-span-7"
            />
          </div>
        </div>
      </FormaSection>
    </div>
  );
}
