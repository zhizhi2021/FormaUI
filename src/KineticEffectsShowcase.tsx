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
  SculptedCornerMotif,
  SculptedGlobeCard,
  SculptedIdentityShield,
  SculptedInfinityCard,
  SculptedRadarBeacon,
  SculptedScanReceipt,
  SculptedSwitch,
  SculptedVoucherPass,
  SculptedWaveFieldCard,
  SculptedWorldDotMap,
  SegmentedControl,
  StatusBadge,
} from "./components/forma";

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
              <div className="flex items-center justify-between text-xs">
                <span className="text-ink-3">AnimatedMetric · 金额</span>
                <AnimatedMetric
                  value={sampleCents}
                  mode="currency"
                  className="text-sm font-bold text-accent"
                />
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-ink-3">AnimatedMetric · 流量</span>
                <AnimatedMetric
                  value={sampleBytes}
                  mode="bytes"
                  delayMs={60}
                  className="text-sm font-bold text-ink"
                />
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-ink-3">AnimatedMetric · 计数</span>
                <AnimatedMetric
                  value={sampleCount}
                  mode="count"
                  suffix=" 台"
                  delayMs={120}
                  className="text-sm font-bold text-ok"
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
      </FormaSection>
    </div>
  );
}
