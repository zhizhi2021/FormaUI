import { useEffect, useMemo, useRef, useState } from "react";
import { FoundationsShowcase } from "./FoundationsShowcase";
import { KineticEffectsShowcase } from "./KineticEffectsShowcase";
import { RewardsShowcase } from "./RewardsShowcase";
import {
  ArchDockCard,
  BookmarkTabCard,
  CapsuleToggleGroup,
  CornerDockCard,
  FORMA_ILLUSTRATION_CATALOG,
  FORMA_PALETTE,
  FormaIllustration,
  FlatAlertBanner,
  FlatBackToTop,
  FlatCodeBlock,
  FlatColorPicker,
  FlatCommandPalette,
  FlatCompareCard,
  FlatConfirmDialog,
  FlatContextMenu,
  FlatCopyPill,
  FlatDataTable,
  FlatDescriptionList,
  FlatDiffViewer,
  FlatDivider,
  FlatDrawer,
  FlatFilterBar,
  FlatHoverCard,
  FlatImageLightbox,
  FlatInput,
  FlatKbd,
  FlatMentionInput,
  FlatModal,
  FlatMultiSelect,
  FlatOtpInput,
  FlatPasswordInput,
  FlatPopoverMenu,
  FlatProgressBar,
  FlatRangeSlider,
  FlatRating,
  FlatResizableSplit,
  FlatSelect,
  FlatSheet,
  FlatSidebarNav,
  FlatSkeleton,
  FlatSlider,
  FlatSplitButton,
  FlatTagInput,
  FlatTextarea,
  FlatTimePicker,
  FlatToastViewport,
  FlatTooltip,
  FlatTransfer,
  FolderTabsCard,
  LShapeBentoCard,
  LiquidBridgeCard,
  NotchCard,
  NotchedFabDock,
  PillBarChart,
  PillButton,
  PillCarousel,
  RibbonNotchCard,
  RollingCounter,
  SculptedAccordion,
  SculptedAvatarStack,
  SculptedBreadcrumb,
  SculptedCalendarStrip,
  SculptedCheckbox,
  SculptedColorSwatch,
  SculptedCreditCard,
  SculptedDateRange,
  SculptedEmptyState,
  SculptedFileDropzone,
  SculptedGaugeBar,
  SculptedMediaPlayer,
  SculptedMetricBar,
  SculptedNotificationCenter,
  SculptedPricingCard,
  SculptedProgressRing,
  SculptedRadioGroup,
  SculptedStepper,
  SculptedHeatmap,
  SculptedKanbanLane,
  SculptedNumberInput,
  SculptedRadialBar,
  SculptedSparklineCard,
  SculptedSwitch,
  SculptedTimeline,
  SculptedTreeView,
  SegmentedControl,
  SegmentedRingCard,
  SplitPillCard,
  SquircleDialCard,
  StampEdgeCard,
  StatusBadge,
  StepPillDock,
  TicketPassCard,
  TriBridgeCluster,
  VaultFolderStack,
  WaveformBar,
  useFormaTheme,
  useFormaToast,
  type AttachedFile,
  type CalendarEvent,
  type CarouselSlide,
  type CodeTabItem,
  type ColorSwatchToken,
  type CommandItem,
  type DataColumn,
  type DiffLine,
  type DockItem,
  type FabDockNavItem,
  type FilterFacet,
  type FlatAvatarItem,
  type FormaAccent,
  type FormaIllustrationTone,
  type HeatmapCell,
  type KanbanCardItem,
  type KanbanLane,
  type LightboxMediaItem,
  type MentionCandidate,
  type MultiSelectOption,
  type NotificationItem,
  type PricingTierItem,
  type RadialBarItem,
  type SidebarNavItem,
  type SparklineSeries,
  type TimelineEntry,
  type TransferItem,
  type TreeNodeItem,
  type TriBridgeItem,
  type VaultFolderItem,
} from "./components/forma";

type DemoCategory =
  | "all"
  | "kinetic"
  | "foundations"
  | "rewards"
  | "sculpted"
  | "data"
  | "forms"
  | "overlays";

const CATEGORY_OPTIONS = [
  { value: "all" as const, label: "全部" },
  { value: "kinetic" as const, label: "动效与特效" },
  { value: "foundations" as const, label: "基础规范" },
  { value: "rewards" as const, label: "奖励与推广" },
  { value: "sculpted" as const, label: "异形容器" },
  { value: "data" as const, label: "数据与日程" },
  { value: "forms" as const, label: "表单输入" },
  { value: "overlays" as const, label: "浮层与反馈" },
];

const RELEASE_STEPS = [
  { id: "tokens", title: "令牌定义", subtitle: "双冷调语义色" },
  { id: "geometry", title: "异形构建", subtitle: "反转圆角与桥接" },
  { id: "a11y", title: "无障碍校验", subtitle: "键盘与对比度" },
  { id: "ship", title: "发布交付", subtitle: "零依赖导出" },
];

const ENV_OPTIONS = [
  {
    value: "glacier-prod",
    label: "Glacier 生产集群",
    description: "东京 / 新加坡双活 · 99.98% SLA",
    badge: "PROD",
  },
  {
    value: "mono-preview",
    label: "Mono 预览节点",
    description: "PR 自动部署与可视化快照",
    badge: "STG",
  },
  {
    value: "edge-canary",
    label: "Edge 边缘节点",
    description: "低延迟灰度流量验证通道",
    badge: "DEV",
  },
] as const;

type EnvValue = (typeof ENV_OPTIONS)[number]["value"];

const PRESET_OPTIONS = [
  {
    value: "balanced",
    label: "均衡工作台",
    description: "保留完整微交互与数据密度",
    badge: "默认",
  },
  {
    value: "calm",
    label: "克制阅读",
    description: "弱化非必要动效，专注内容层级",
    badge: "静谧",
  },
  {
    value: "expressive",
    label: "雕塑展示",
    description: "强化异形轮廓与视觉转场张力",
    badge: "展陈",
  },
] as const;

type PresetValue = (typeof PRESET_OPTIONS)[number]["value"];

const INITIAL_CHECKLIST = [
  {
    id: "shadow",
    label: "零装饰阴影审计",
    desc: "仅保留反转圆角遮罩",
    checked: true,
  },
  {
    id: "motion",
    label: "减少动态效果降级",
    desc: "全站支持 prefers-reduced-motion",
    checked: true,
  },
  {
    id: "contrast",
    label: "深浅双模式对比度",
    desc: "正文 ≥ 4.5:1 语义令牌校验",
    checked: false,
  },
];

const TEAM_MEMBERS: FlatAvatarItem[] = [
  { id: "m1", name: "Zhou Lin", role: "Design Lead", initials: "ZL", tone: "accent", status: "online" },
  { id: "m2", name: "Lin Mo", role: "UI Engineer", initials: "LM", tone: "ink", status: "online" },
  { id: "m3", name: "Chen Yu", role: "Motion", initials: "CY", tone: "surface", status: "away" },
  { id: "m4", name: "Su Qi", role: "A11y Audit", initials: "SQ", tone: "ok", status: "online" },
  { id: "m5", name: "He Nan", role: "QA", initials: "HN", tone: "warn", status: "busy" },
  { id: "m6", name: "Wu Fan", role: "Docs", initials: "WF", tone: "surface", status: "offline" },
];

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: "n1",
    title: "提醒横幅与 Toast 已重做",
    body: "取消大面积饱和色块，改为克制的白底卡片 + 语义胶囊标签，并为 4 套主题独立配置 --toast-* 对比度令牌。",
    time: "刚刚",
    tag: "设计更新",
    tone: "accent",
    read: false,
  },
  {
    id: "n2",
    title: "Forma 44 组件构建通过",
    body: "tsc --noEmit 与 vite build 零警告完成，已通过静态设计规范检测。",
    time: "2 分钟前",
    tag: "CI",
    tone: "ok",
    read: false,
  },
  {
    id: "n3",
    title: "跨页排序已内置到表格",
    body: "FlatDataTable 现在先排序全量数据再切片分页，切换升序/降序自动回到第 1 页。",
    time: "8 分钟前",
    tag: "架构优化",
    tone: "warn",
    read: false,
  },
  {
    id: "n4",
    title: "令牌变量已同步",
    body: "Glacier 与 Mono 浅深 4 套色值已全部对齐。",
    time: "1 小时前",
    tag: "系统",
    tone: "neutral",
    read: true,
  },
];

const TIMELINE_ENTRIES: TimelineEntry[] = [
  {
    id: "t1",
    title: "架构打磨并扩展至 44 组件",
    time: "15:38",
    description: "新增确认弹窗、空态、分裂按钮与色板；修复 Mono Dark Toast 对比度与表格跨页排序。",
    badge: "Latest",
    tone: "accent",
  },
  {
    id: "t2",
    title: "重做提醒体系（横幅 + Toast）",
    time: "15:30",
    description: "升级白底胶囊横幅、柔彩内联提示与关闭按钮环形倒计时。",
    badge: "Verified",
    tone: "ok",
  },
  {
    id: "t3",
    title: "上线单输入框 OTP 与拖拽上传",
    time: "15:26",
    description: "补齐 FlatPagination、SculptedAvatarStack 与 SculptedTimeline。",
    tone: "neutral",
  },
  {
    id: "t4",
    title: "修正异形几何与切线桥接",
    time: "15:08",
    description: "重构同心嵌套双舱（34px / 26px）、8px 等距圆环弧段与 48 根纤细波形。",
    tone: "warn",
  },
];

const INITIAL_FILES: AttachedFile[] = [
  { id: "sample-1", name: "forma-tokens.json", size: 4280, type: "application/json" },
];

const CALENDAR_BASE_DATE = new Date(2026, 11, 24);

const CALENDAR_EVENTS: Record<string, CalendarEvent[]> = {
  "2026-12-22": [
    { id: "e1", title: "双冷调令牌定稿评审", time: "10:00", tone: "ok" },
    { id: "e2", title: "异形圆角 SVG 路径校对", time: "15:30", tone: "accent" },
  ],
  "2026-12-24": [
    { id: "e3", title: "Forma 44 组件联调发布", time: "14:00", tone: "accent" },
    { id: "e4", title: "键盘无障碍与对比度走查", time: "17:00", tone: "ok" },
  ],
  "2026-12-25": [
    { id: "e5", title: "移动端 390px 布局回归", time: "11:00", tone: "warn" },
  ],
  "2026-12-28": [
    { id: "e6", title: "极简与异形：数字界面雕塑展", time: "19:30", tone: "accent" },
  ],
};

interface ComponentRow {
  id: string;
  name: string;
  category: string;
  capability: string;
  status: "ready" | "beta";
  lines: number;
}

const TRI_BRIDGE_ITEMS: [TriBridgeItem, TriBridgeItem, TriBridgeItem] = [
  {
    id: "tri-tokens",
    tag: "01 / Tokens",
    title: "双冷调视觉令牌",
    metric: "4 Modes",
    description: "冰川银蓝与云石黑浅深双模式，全站语义变量无缝切换。",
  },
  {
    id: "tri-geometry",
    tag: "02 / Geometry",
    title: "异形反转与桥接",
    metric: "10 Forms",
    description: "双角凹槽、底部拱门、L 型咬合、邮票锯齿与三联液态桥。",
  },
  {
    id: "tri-motion",
    tag: "03 / Motion",
    title: "合成层微交互",
    metric: "60 FPS",
    description: "弹性入场、对勾描边、马蹄旋钮与减少动态效果降级。",
  },
];

const DOCK_ITEMS: DockItem[] = [
  {
    id: "overview",
    label: "总览",
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="7" height="7" rx="2" />
        <rect x="14" y="3" width="7" height="7" rx="2" />
        <rect x="3" y="14" width="7" height="7" rx="2" />
        <rect x="14" y="14" width="7" height="7" rx="2" />
      </svg>
    ),
  },
  {
    id: "shapes",
    label: "异形",
    badge: true,
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="8" />
        <path d="M12 4v8l5 5" />
      </svg>
    ),
  },
  {
    id: "tokens",
    label: "令牌",
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z" />
      </svg>
    ),
  },
  {
    id: "motion",
    label: "动效",
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 12c3-5 6-5 8 0s5 5 8 0" />
      </svg>
    ),
  },
];

const SPARKLINE_SERIES: SparklineSeries[] = [
  {
    id: "7d",
    label: "7D",
    points: [
      { label: "Mon", value: 42 },
      { label: "Tue", value: 38 },
      { label: "Wed", value: 51 },
      { label: "Thu", value: 46 },
      { label: "Fri", value: 34 },
      { label: "Sat", value: 29 },
      { label: "Sun", value: 31 },
    ],
  },
  {
    id: "30d",
    label: "30D",
    points: [
      { label: "W1", value: 58 },
      { label: "W2", value: 49 },
      { label: "W3", value: 54 },
      { label: "W4", value: 41 },
      { label: "W5", value: 37 },
      { label: "W6", value: 33 },
      { label: "W7", value: 36 },
      { label: "W8", value: 31 },
    ],
  },
];

const HEATMAP_CELLS: HeatmapCell[] = Array.from({ length: 84 }, (_, idx) => {
  const base = new Date(2026, 9, 5);
  base.setDate(base.getDate() + idx);
  const y = base.getFullYear();
  const m = String(base.getMonth() + 1).padStart(2, "0");
  const d = String(base.getDate()).padStart(2, "0");
  const wave = (idx * 7 + (idx % 5) * 3 + Math.floor(idx / 7) * 2) % 13;
  const count = wave <= 1 ? 0 : wave - 1;
  const level = (
    count === 0 ? 0 : count <= 2 ? 1 : count <= 5 ? 2 : count <= 8 ? 3 : 4
  ) as 0 | 1 | 2 | 3 | 4;
  const note =
    level === 4 ? "集中发版" : level === 3 ? "组件联调" : undefined;
  return { date: `${y}-${m}-${d}`, count, level, note };
});

const BUILD_TARGET_OPTIONS = [
  { value: "tokens", label: "CSS Tokens", count: 4 },
  { value: "react", label: "React ESM", count: 60 },
  { value: "types", label: "d.ts 声明", count: 60 },
  { value: "a11y", label: "A11y 审计", count: 12 },
  { value: "docs", label: "交互文档", count: 8 },
  { value: "icons", label: "SVG 图标", count: 24 },
];

const RANGE_PRESETS: { label: string; range: [number, number] }[] = [
  { label: "保守模式", range: [15, 50] },
  { label: "均衡推荐", range: [24, 78] },
  { label: "峰值扩容", range: [60, 95] },
];

const FAB_DOCK_ITEMS: FabDockNavItem[] = [
  {
    id: "home",
    label: "总览",
    icon: (
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />
      </svg>
    ),
  },
  {
    id: "grid",
    label: "组件",
    icon: (
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3" y="3" width="7" height="7" rx="2" />
        <rect x="14" y="3" width="7" height="7" rx="2" />
        <rect x="3" y="14" width="7" height="7" rx="2" />
        <rect x="14" y="14" width="7" height="7" rx="2" />
      </svg>
    ),
  },
  {
    id: "inbox",
    label: "消息",
    icon: (
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 6h16a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z" />
        <path d="M22 8l-10 6L2 8" />
      </svg>
    ),
  },
  {
    id: "user",
    label: "偏好",
    icon: (
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="8" r="4" />
        <path d="M5 20a7 7 0 0 1 14 0" />
      </svg>
    ),
  },
];

const RADIAL_BAR_ITEMS: RadialBarItem[] = [
  { id: "geo", label: "几何精度", value: 96, colorClass: "stroke-accent" },
  { id: "contrast", label: "对比度达标", value: 100, colorClass: "stroke-ink" },
  { id: "fps", label: "动效帧率", value: 88, colorClass: "stroke-ok" },
];

const KANBAN_LANES: KanbanLane[] = [
  { id: "todo", title: "待设计", tone: "neutral" },
  { id: "doing", title: "开发中", tone: "accent" },
  { id: "done", title: "已交付", tone: "ok" },
];

const INITIAL_KANBAN_CARDS: KanbanCardItem[] = [
  { id: "k1", laneId: "todo", title: "定义圆角 Token 校验脚本", tag: "Tokens", assignee: "ZL" },
  { id: "k2", laneId: "doing", title: "打磨 NotchedFabDock 凹槽", tag: "Sculpt", assignee: "CY" },
  { id: "k3", laneId: "doing", title: "校验 Kanban 拖拽无障碍", tag: "A11y", assignee: "SQ" },
  { id: "k4", laneId: "done", title: "顶部纯白 Toast 配色升级", tag: "Theme", assignee: "LM" },
];

const FORMA_TREE_NODES: TreeNodeItem[] = [
  {
    id: "src",
    label: "src",
    kind: "folder",
    children: [
      {
        id: "styles",
        label: "styles",
        kind: "folder",
        children: [
          { id: "globals", label: "globals.css", kind: "file", badge: "4 Modes" },
        ],
      },
      {
        id: "forma",
        label: "components/forma",
        kind: "folder",
        badge: "66",
        children: [
          { id: "index-ts", label: "index.ts", kind: "file", badge: "Export" },
          { id: "fab-dock", label: "NotchedFabDock.tsx", kind: "file", badge: "NEW" },
          { id: "compare", label: "FlatCompareCard.tsx", kind: "file", badge: "NEW" },
          { id: "kanban", label: "SculptedKanbanLane.tsx", kind: "file", badge: "NEW" },
          { id: "code-block", label: "FlatCodeBlock.tsx", kind: "file", badge: "NEW" },
        ],
      },
      { id: "app-tsx", label: "App.tsx", kind: "file", badge: "Demo" },
    ],
  },
];

const CODE_TABS: CodeTabItem[] = [
  {
    id: "tsx",
    label: "TSX",
    language: "tsx",
    highlightLines: [4, 5],
    code: `import { FlatCompareCard, NotchedFabDock } from "./components/forma";

export function Showcase() {
  // 零阴影同心凹槽 + 纯 CSS clipPath 对比视窗
  return <FlatCompareCard title="Theme Split" defaultPosition={52} />;
}`,
  },
  {
    id: "css",
    label: "CSS",
    language: "css",
    highlightLines: [2, 3],
    code: `/* Forma Glacier Light 语义令牌 */
:root {
  --bg: #f4f6f9;
  --surface: #ffffff;
  --accent: #2563eb;
}`,
  },
  {
    id: "cli",
    label: "CLI",
    language: "bash",
    highlightLines: [2],
    code: `# 类型校验 + 生产构建
npx tsc --noEmit && npm run build`,
  },
];

const VAULT_FOLDERS: VaultFolderItem[] = [
  {
    id: "tokens",
    tabLabel: "配色令牌",
    eyebrow: "DOSSIER 01 · TOKENS",
    title: "双冷调四模式色系",
    summary:
      "Glacier 与 Mono 均通过语义变量驱动，浅深模式切换与反转圆角遮罩保持毫秒级同步。",
    badge: "4 Modes",
    metric: "100%",
    details: [
      { label: "Glacier 主色", value: "#2563EB" },
      { label: "Mono 主色", value: "#1D1D1F" },
      { label: "画布隔离环", value: "3px ring-bg" },
      { label: "阴影层级", value: "0px Flat" },
    ],
  },
  {
    id: "geometry",
    tabLabel: "同心圆角",
    eyebrow: "DOSSIER 02 · GEOMETRY",
    title: "R_out = R_in + gap",
    summary:
      "从胶囊按钮、凹槽卡片到 U 型悬浮坞，所有内外圆弧严格遵循同心推导，杜绝厚薄不一。",
    badge: "Exact",
    metric: "14 Form",
    details: [
      { label: "大卡圆角", value: "34px" },
      { label: "中卡圆角", value: "28px" },
      { label: "侧坞内/外", value: "18 / 26px" },
      { label: "悬浮坞圆钮", value: "24 / 34px" },
    ],
  },
  {
    id: "a11y",
    tabLabel: "无障碍",
    eyebrow: "DOSSIER 03 · A11Y",
    title: "原生语义与降级动效",
    summary:
      "弹窗采用原生 dialog 顶层渲染，标签页与目录树具备完整键盘漫游，所有动画遵循 reduced-motion。",
    badge: "WCAG AA",
    metric: "98 pt",
    details: [
      { label: "键盘漫游", value: "Arrow / Esc" },
      { label: "焦点环", value: "2px accent" },
      { label: "动效降级", value: "Auto Respect" },
      { label: "零依赖包", value: "Pure React" },
    ],
  },
];

const CAROUSEL_SLIDES: CarouselSlide[] = [
  {
    id: "s1",
    tag: "Flat Core",
    metric: "0px",
    title: "纯色层级替代投影",
    description:
      "放弃模糊阴影与渐变叠加，仅依靠画布灰、纯白表层与高对比色块塑造清晰空间。",
    tone: "accent",
  },
  {
    id: "s2",
    tag: "Concentric",
    metric: "109",
    title: "零依赖高密度组件库",
    description:
      "覆盖异形容器、数据图表、表单输入、浮层交互与开发者工具，全部即插即用。",
    tone: "bg",
  },
  {
    id: "s3",
    tag: "Dynamic Island",
    metric: "3px",
    title: "顶部纯白通知隔离环",
    description:
      "使用画布色隔离环在白色粘性顶栏上方利落浮起，倒计时环与语义色实时联动。",
    tone: "ink",
  },
  {
    id: "s4",
    tag: "Responsive",
    metric: "390px",
    title: "双端零溢出自适应",
    description:
      "从 1440px 桌面大屏到 390px 移动视口均保持零横向滚动与触控友好间距。",
    tone: "bg",
  },
];

const DIFF_LINES: DiffLine[] = [
  { type: "context", oldNum: 19, newNum: 19, content: "  --danger: #dc2626;" },
  { type: "context", oldNum: 20, newNum: 20, content: "  --danger-soft: #fee8e8;" },
  { type: "remove", oldNum: 21, content: "  --toast-bg: #0f172a;" },
  { type: "remove", oldNum: 22, content: "  --toast-fg: #f8fafc;" },
  { type: "remove", oldNum: 23, content: "  --toast-border: rgb(255 255 255 / 0.08);" },
  { type: "add", newNum: 21, content: "  --toast-bg: #ffffff;" },
  { type: "add", newNum: 22, content: "  --toast-fg: #0f172a;" },
  { type: "add", newNum: 23, content: "  --toast-border: #cdd9ea;" },
  { type: "context", oldNum: 24, newNum: 24, content: "  color-scheme: light;" },
];

const MENTION_CANDIDATES: MentionCandidate[] = [
  { id: "mc1", handle: "lin", name: "Lin Mo", role: "Design Lead" },
  { id: "mc2", handle: "chen", name: "Chen Yi", role: "Frontend" },
  { id: "mc3", handle: "suqi", name: "Su Qi", role: "A11y Audit" },
  { id: "mc4", handle: "zhou", name: "Zhou Lin", role: "Tokens" },
];

const MENTION_TAGS = ["glacier", "mono", "a11y", "release", "tokens"];

const PRICING_TIERS: PricingTierItem[] = [
  {
    id: "starter",
    eyebrow: "01 / STARTER",
    highlight: "个人免费",
    name: "Starter",
    description: "适合个人原型验证与小型静态展示站。",
    monthlyPrice: 0,
    annualPrice: 0,
    features: ["全部 109 个基础与异形组件", "Glacier / Mono 浅深四套主题", "MIT 协议零依赖源码"],
    ctaLabel: "免费开始",
  },
  {
    id: "studio",
    eyebrow: "02 / STUDIO",
    name: "Studio",
    description: "面向设计系统团队的完整令牌与规范套件。",
    monthlyPrice: 160,
    annualPrice: 128,
    featured: true,
    badge: "团队推荐",
    features: ["包含 Starter 全部内容", "Figma 变量与圆角公式同步", "优先无障碍审计与升级支持", "私有组件模板库授权"],
    ctaLabel: "选择 Studio 方案",
  },
  {
    id: "enterprise",
    eyebrow: "03 / ENTERPRISE",
    highlight: "专属治理",
    name: "Enterprise",
    description: "多品牌大规模交付与定制化视觉治理。",
    monthlyPrice: 460,
    annualPrice: 368,
    features: ["无限子品牌色彩令牌扩展", "专属架构评审与性能调优", "季度版本回溯与 SLA 保障"],
    ctaLabel: "联系方案顾问",
  },
];

interface EdgeNode {
  id: string;
  name: string;
  region: string;
  status: "ok" | "warn" | "idle";
  tier: "edge" | "core";
  latency: string;
}

const EDGE_NODES: EdgeNode[] = [
  { id: "n1", name: "glacier-hkg-01", region: "ap", status: "ok", tier: "edge", latency: "14ms" },
  { id: "n2", name: "glacier-tyo-02", region: "ap", status: "ok", tier: "edge", latency: "22ms" },
  { id: "n3", name: "mono-fra-core", region: "eu", status: "ok", tier: "core", latency: "48ms" },
  { id: "n4", name: "mono-sfo-04", region: "us", status: "warn", tier: "edge", latency: "96ms" },
  { id: "n5", name: "glacier-iad-core", region: "us", status: "ok", tier: "core", latency: "61ms" },
  { id: "n6", name: "mono-lon-01", region: "eu", status: "idle", tier: "edge", latency: "—" },
];

const FILTER_FACETS: FilterFacet[] = [
  {
    id: "region",
    label: "区域",
    options: [
      { value: "all", label: "全部区域", count: 6 },
      { value: "ap", label: "亚太 (AP)", count: 2 },
      { value: "eu", label: "欧洲 (EU)", count: 2 },
      { value: "us", label: "北美 (US)", count: 2 },
    ],
  },
  {
    id: "status",
    label: "状态",
    options: [
      { value: "all", label: "全部状态", count: 6 },
      { value: "ok", label: "正常", count: 4 },
      { value: "warn", label: "延迟偏高", count: 1 },
      { value: "idle", label: "待机", count: 1 },
    ],
  },
  {
    id: "tier",
    label: "节点类型",
    options: [
      { value: "all", label: "全部类型", count: 6 },
      { value: "edge", label: "边缘节点", count: 4 },
      { value: "core", label: "核心枢纽", count: 2 },
    ],
  },
];

const MULTI_ROLE_OPTIONS: MultiSelectOption[] = [
  { value: "design", label: "设计系统", hint: "Tokens" },
  { value: "frontend", label: "前端架构", hint: "React" },
  { value: "a11y", label: "无障碍审计", hint: "WCAG" },
  { value: "motion", label: "动效工程", hint: "60fps" },
  { value: "qa", label: "回归测试", hint: "E2E" },
];

const TRANSFER_ITEMS: TransferItem[] = [
  { id: "p1", label: "令牌发布权限", meta: "tokens:write" },
  { id: "p2", label: "组件评审通过", meta: "pr:approve" },
  { id: "p3", label: "生产灰度放量", meta: "deploy:canary" },
  { id: "p4", label: "无障碍合规报告", meta: "a11y:export" },
  { id: "p5", label: "版本回滚操作", meta: "release:revert" },
];

const SIDEBAR_ITEMS: SidebarNavItem[] = [
  {
    id: "overview",
    label: "运行总览",
    group: "控制台",
    badge: 3,
    icon: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3" y="3" width="7" height="7" rx="2" />
        <rect x="14" y="3" width="7" height="7" rx="2" />
        <rect x="3" y="14" width="7" height="7" rx="2" />
        <rect x="14" y="14" width="7" height="7" rx="2" />
      </svg>
    ),
  },
  {
    id: "tokens",
    label: "令牌资产",
    group: "控制台",
    icon: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="8" />
        <circle cx="12" cy="12" r="3" />
      </svg>
    ),
  },
  {
    id: "audit",
    label: "质量审计",
    group: "治理",
    badge: "98",
    icon: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M20 6L9 17l-5-5" />
      </svg>
    ),
  },
];

const LIGHTBOX_ITEMS: LightboxMediaItem[] = [
  {
    id: "lb-1",
    title: "Glacier 同心圆角网格",
    caption: "R_out = R_in + gap · 零投影纯色块",
    preview: (
      <div className="flex h-full w-full items-center justify-center bg-accent p-4 text-accent-fg">
        <div className="grid h-full w-full place-items-center rounded-[18px] border-2 border-current/25">
          <div className="grid h-12 w-12 place-items-center rounded-full bg-current/20 font-mono text-xs font-bold">
            34px
          </div>
        </div>
      </div>
    ),
  },
  {
    id: "lb-2",
    title: "Mono 云石黑双模矩阵",
    caption: "石墨黑与纯白表层高对比度配比",
    preview: (
      <div className="flex h-full w-full items-center justify-center gap-2 bg-ink p-4 text-surface">
        <span className="h-10 w-10 rounded-2xl bg-surface/20" />
        <span className="h-10 w-10 rounded-full bg-surface" />
        <span className="h-10 w-10 rounded-2xl bg-surface/40" />
      </div>
    ),
  },
  {
    id: "lb-3",
    title: "SVG 动态表情语义系统",
    caption: "5 种状态情绪轻动效通知体系",
    preview: (
      <div className="flex h-full w-full items-center justify-center gap-3 bg-ok-soft p-4 text-ok">
        <span className="grid h-10 w-10 place-items-center rounded-[12px] bg-ok/16 font-mono text-sm font-bold">
          :)
        </span>
        <span className="font-mono text-xs font-semibold">OK · 60fps</span>
      </div>
    ),
  },
];

const COMPONENT_ROWS: ComponentRow[] = [
  { id: "NotchCard", name: "NotchCard", category: "异形容器", capability: "双反转圆角凹槽", status: "ready", lines: 76 },
  { id: "VaultFolderStack", name: "VaultFolderStack", category: "异形容器", capability: "三层档案袋叠卡", status: "ready", lines: 191 },
  { id: "PillCarousel", name: "PillCarousel", category: "异形容器", capability: "吸附滑动变形圆点", status: "ready", lines: 181 },
  { id: "NotchedFabDock", name: "NotchedFabDock", category: "异形容器", capability: "中置 U 槽悬浮坞", status: "ready", lines: 166 },
  { id: "FlatCompareCard", name: "FlatCompareCard", category: "异形容器", capability: "无压缩滑杆对比卡", status: "ready", lines: 136 },
  { id: "BookmarkTabCard", name: "BookmarkTabCard", category: "异形容器", capability: "右侧内凹快捷坞", status: "ready", lines: 110 },
  { id: "CornerDockCard", name: "CornerDockCard", category: "异形容器", capability: "同心对角双凹槽", status: "ready", lines: 96 },
  { id: "ArchDockCard", name: "ArchDockCard", category: "异形容器", capability: "同心底中拱门槽", status: "ready", lines: 66 },
  { id: "RibbonNotchCard", name: "RibbonNotchCard", category: "异形容器", capability: "顶部灵动岛凹槽", status: "ready", lines: 86 },
  { id: "SplitPillCard", name: "SplitPillCard", category: "异形容器", capability: "双卡中心交换徽章", status: "ready", lines: 102 },
  { id: "LShapeBentoCard", name: "LShapeBentoCard", category: "异形容器", capability: "L 型咬合卫星子卡", status: "ready", lines: 78 },
  { id: "StampEdgeCard", name: "StampEdgeCard", category: "异形容器", capability: "双侧邮票半圆锯齿", status: "ready", lines: 118 },
  { id: "SquircleDialCard", name: "SquircleDialCard", category: "异形容器", capability: "240° 马蹄旋钮表盘", status: "ready", lines: 152 },
  { id: "TriBridgeCluster", name: "TriBridgeCluster", category: "异形容器", capability: "三联交互液态桥", status: "ready", lines: 124 },
  { id: "SculptedMetricBar", name: "SculptedMetricBar", category: "数据展示", capability: "分段胶囊占比条", status: "ready", lines: 118 },
  { id: "SculptedSparklineCard", name: "SculptedSparklineCard", category: "数据展示", capability: "无渐变平滑折线卡", status: "ready", lines: 242 },
  { id: "SculptedHeatmap", name: "SculptedHeatmap", category: "数据展示", capability: "周矩阵活跃热力图", status: "ready", lines: 208 },
  { id: "SculptedRadialBar", name: "SculptedRadialBar", category: "数据展示", capability: "同心圆环达标图", status: "ready", lines: 179 },
  { id: "SculptedKanbanLane", name: "SculptedKanbanLane", category: "数据展示", capability: "可拖拽三列看板", status: "ready", lines: 210 },
  { id: "StepPillDock", name: "StepPillDock", category: "导航控件", capability: "展开式胶囊导航坞", status: "ready", lines: 82 },
  { id: "FolderTabsCard", name: "FolderTabsCard", category: "异形容器", capability: "键盘漫游标签页", status: "ready", lines: 118 },
  { id: "LiquidBridgeCard", name: "LiquidBridgeCard", category: "异形容器", capability: "同心嵌套双舱（34 / 26px）", status: "ready", lines: 39 },
  { id: "TicketPassCard", name: "TicketPassCard", category: "异形容器", capability: "核销状态章与描边", status: "ready", lines: 138 },
  { id: "FlatCommandPalette", name: "FlatCommandPalette", category: "浮层交互", capability: "⌘K 原生 dialog", status: "ready", lines: 296 },
  { id: "FlatConfirmDialog", name: "FlatConfirmDialog", category: "浮层交互", capability: "安全默认焦点确认", status: "ready", lines: 122 },
  { id: "FlatDrawer", name: "FlatDrawer", category: "浮层交互", capability: "侧边浮岛滑出面板", status: "ready", lines: 152 },
  { id: "FlatPopoverMenu", name: "FlatPopoverMenu", category: "浮层交互", capability: "键盘菜单与分隔符", status: "ready", lines: 196 },
  { id: "FlatSheet", name: "FlatSheet", category: "浮层交互", capability: "顶层动画抽屉", status: "ready", lines: 152 },
  { id: "FlatSplitButton", name: "FlatSplitButton", category: "交互控件", capability: "主操作 + 下拉菜单", status: "ready", lines: 192 },
  { id: "FlatAlertBanner", name: "FlatAlertBanner", category: "反馈通知", capability: "白底胶囊横幅", status: "ready", lines: 146 },
  { id: "FlatToast", name: "FlatToast", category: "反馈通知", capability: "SVG 动态表情方圆通知", status: "ready", lines: 365 },
  { id: "SculptedNotificationCenter", name: "SculptedNotificationCenter", category: "反馈通知", capability: "筛选与已读管理", status: "ready", lines: 130 },
  { id: "SculptedEmptyState", name: "SculptedEmptyState", category: "反馈通知", capability: "同心圆扁平空状态", status: "ready", lines: 68 },
  { id: "SculptedColorSwatch", name: "SculptedColorSwatch", category: "实用控件", capability: "令牌色板一键复制", status: "ready", lines: 102 },
  { id: "FlatSelect", name: "FlatSelect", category: "表单控件", capability: "可搜索选项列表", status: "ready", lines: 245 },
  { id: "FlatSlider", name: "FlatSlider", category: "表单控件", capability: "双端原生 range", status: "ready", lines: 102 },
  { id: "FlatRangeSlider", name: "FlatRangeSlider", category: "表单控件", capability: "双滑块区间选择", status: "ready", lines: 145 },
  { id: "SculptedNumberInput", name: "SculptedNumberInput", category: "表单控件", capability: "同心圆步进数值框", status: "ready", lines: 180 },
  { id: "CapsuleToggleGroup", name: "CapsuleToggleGroup", category: "表单控件", capability: "多选胶囊切换组", status: "ready", lines: 147 },
  { id: "FlatRating", name: "FlatRating", category: "表单控件", capability: "原生半星评分", status: "ready", lines: 128 },
  { id: "FlatOtpInput", name: "FlatOtpInput", category: "表单控件", capability: "单输入自动填充码", status: "ready", lines: 124 },
  { id: "FlatTagInput", name: "FlatTagInput", category: "表单控件", capability: "回车成签与建议词", status: "beta", lines: 144 },
  { id: "SculptedFileDropzone", name: "SculptedFileDropzone", category: "表单控件", capability: "拖拽上传与列表", status: "beta", lines: 178 },
  { id: "SculptedCalendarStrip", name: "SculptedCalendarStrip", category: "数据展示", capability: "周视图日程联动", status: "beta", lines: 215 },
  { id: "SculptedProgressRing", name: "SculptedProgressRing", category: "数据展示", capability: "径向圆头进度环", status: "ready", lines: 78 },
  { id: "FlatDataTable", name: "FlatDataTable", category: "数据展示", capability: "跨页排序与批量勾选", status: "ready", lines: 256 },
  { id: "SculptedBreadcrumb", name: "SculptedBreadcrumb", category: "导航控件", capability: "胶囊层级路径", status: "ready", lines: 66 },
  { id: "FlatPagination", name: "FlatPagination", category: "导航控件", capability: "智能省略号分页", status: "ready", lines: 102 },
  { id: "FlatCopyPill", name: "FlatCopyPill", category: "实用控件", capability: "一键复制状态切换", status: "ready", lines: 96 },
  { id: "SculptedTreeView", name: "SculptedTreeView", category: "导航控件", capability: "无障碍层级文件树", status: "ready", lines: 206 },
  { id: "FlatCodeBlock", name: "FlatCodeBlock", category: "实用控件", capability: "多标签高亮代码块", status: "ready", lines: 226 },
  { id: "SculptedGaugeBar", name: "SculptedGaugeBar", category: "数据展示", capability: "离散分段阈值仪表", status: "ready", lines: 136 },
  { id: "FlatDiffViewer", name: "FlatDiffViewer", category: "实用控件", capability: "双栏行号代码差异", status: "ready", lines: 119 },
  { id: "SculptedDateRange", name: "SculptedDateRange", category: "表单控件", capability: "连续高亮日期区间", status: "ready", lines: 232 },
  { id: "FlatMentionInput", name: "FlatMentionInput", category: "表单控件", capability: "提及与标签自动补全", status: "ready", lines: 278 },
  { id: "SculptedPricingCard", name: "SculptedPricingCard", category: "异形容器", capability: "动态高亮对齐定价卡", status: "ready", lines: 381 },
  { id: "SculptedCreditCard", name: "SculptedCreditCard", category: "异形容器", capability: "双面虚拟卡与冻结态", status: "ready", lines: 244 },
  { id: "SculptedMediaPlayer", name: "SculptedMediaPlayer", category: "实用控件", capability: "唱片动效与倍速播放", status: "ready", lines: 207 },
  { id: "FlatFilterBar", name: "FlatFilterBar", category: "数据展示", capability: "多维分面筛选与标签", status: "ready", lines: 268 },
  { id: "FlatTextarea", name: "FlatTextarea", category: "表单控件", capability: "自动增高多行文本域", status: "ready", lines: 84 },
  { id: "FlatPasswordInput", name: "FlatPasswordInput", category: "表单控件", capability: "密码显隐与四档强度", status: "ready", lines: 131 },
  { id: "FlatMultiSelect", name: "FlatMultiSelect", category: "表单控件", capability: "可搜索多选胶囊下拉", status: "ready", lines: 219 },
  { id: "FlatTimePicker", name: "FlatTimePicker", category: "表单控件", capability: "24h 步进与预设选时", status: "ready", lines: 127 },
  { id: "FlatColorPicker", name: "FlatColorPicker", category: "表单控件", capability: "HEX 编辑与预设色板", status: "ready", lines: 118 },
  { id: "FlatTransfer", name: "FlatTransfer", category: "表单控件", capability: "双栏批量穿梭分配框", status: "ready", lines: 151 },
  { id: "FlatModal", name: "FlatModal", category: "浮层交互", capability: "原生 dialog 通用弹窗", status: "ready", lines: 87 },
  { id: "FlatContextMenu", name: "FlatContextMenu", category: "浮层交互", capability: "防溢出右键上下文菜单", status: "ready", lines: 97 },
  { id: "FlatHoverCard", name: "FlatHoverCard", category: "浮层交互", capability: "防闪烁悬停名片预览", status: "ready", lines: 63 },
  { id: "FlatSidebarNav", name: "FlatSidebarNav", category: "导航控件", capability: "可折叠图标侧边栏", status: "ready", lines: 135 },
  { id: "FlatResizableSplit", name: "FlatResizableSplit", category: "异形容器", capability: "拖拽与键盘双栏分割", status: "ready", lines: 87 },
  { id: "FlatKbd", name: "FlatKbd", category: "实用控件", capability: "标准快捷键组合徽章", status: "ready", lines: 19 },
  { id: "FlatDivider", name: "FlatDivider", category: "实用控件", capability: "实虚线与标签分割线", status: "ready", lines: 34 },
  { id: "FlatBackToTop", name: "FlatBackToTop", category: "导航控件", capability: "带进度环悬浮回顶钮", status: "ready", lines: 92 },
  { id: "FlatDescriptionList", name: "FlatDescriptionList", category: "数据展示", capability: "结构化键值详情列表", status: "ready", lines: 73 },
  { id: "FlatProgressBar", name: "FlatProgressBar", category: "数据展示", capability: "确定与不定态进度条", status: "ready", lines: 74 },
  { id: "FlatImageLightbox", name: "FlatImageLightbox", category: "数据展示", capability: "原生 dialog 图片灯箱", status: "ready", lines: 201 },
  { id: "SculptedAvatarStack", name: "SculptedAvatarStack", category: "数据展示", capability: "在线状态与微提示", status: "ready", lines: 148 },
  { id: "SculptedTimeline", name: "SculptedTimeline", category: "数据展示", capability: "节点连接时间轴", status: "ready", lines: 84 },
];

export default function App({
  onOpenAdmin,
  onOpenDashboard,
  onOpenAuth,
}: {
  onOpenAdmin?: () => void;
  onOpenDashboard?: () => void;
  onOpenAuth?: () => void;
}) {
  const { theme, setTheme, toggleTheme, accent, setAccent } = useFormaTheme(
    "light",
    "glacier"
  );
  const { toasts, push, dismiss } = useFormaToast();

  const [category, setCategory] = useState<DemoCategory>("all");
  const [bannerOpen, setBannerOpen] = useState(true);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [taskName, setTaskName] = useState("");
  const [taskModule, setTaskModule] = useState("");
  const [taskError, setTaskError] = useState<string | undefined>();

  const [notifications, setNotifications] = useState<NotificationItem[]>(
    INITIAL_NOTIFICATIONS
  );
  const unreadCount = notifications.filter((n) => !n.read).length;

  const [searchQuery, setSearchQuery] = useState("");
  const [toastOnVerify, setToastOnVerify] = useState(true);
  const [unifiedBridge, setUnifiedBridge] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [stepIndex, setStepIndex] = useState(1);

  const [env, setEnv] = useState<EnvValue>("glacier-prod");
  const [targetPct, setTargetPct] = useState(72);
  const [checklist, setChecklist] = useState(INITIAL_CHECKLIST);
  const [loadingPreview, setLoadingPreview] = useState(false);

  const [preset, setPreset] = useState<PresetValue>("balanced");
  const [tags, setTags] = useState<string[]>(["Glacier", "Zero-Shadow", "A11y"]);
  const [tableQuery, setTableQuery] = useState("");
  const [tablePage, setTablePage] = useState(1);
  const [selectedRows, setSelectedRows] = useState<string[]>([]);

  const [otpCode, setOtpCode] = useState("");
  const [files, setFiles] = useState<AttachedFile[]>(INITIAL_FILES);
  const [rating, setRating] = useState(4.5);
  const [dialValue, setDialValue] = useState(65);
  const [triActiveId, setTriActiveId] = useState("tri-geometry");
  const [dockId, setDockId] = useState("shapes");
  const [pinnedA, setPinnedA] = useState(true);
  const [savedA, setSavedA] = useState(false);
  const [pinnedB, setPinnedB] = useState(false);
  const [savedB, setSavedB] = useState(true);
  const [rangeValue, setRangeValue] = useState<[number, number]>([24, 78]);
  const [concurrency, setConcurrency] = useState(12);
  const [timeoutMs, setTimeoutMs] = useState(800);
  const [buildTargets, setBuildTargets] = useState<string[]>([
    "tokens",
    "react",
    "types",
  ]);
  const [fabNavId, setFabNavId] = useState("home");
  const [kanbanCards, setKanbanCards] =
    useState<KanbanCardItem[]>(INITIAL_KANBAN_CARDS);
  const [selectedTreeId, setSelectedTreeId] = useState("fab-dock");
  const [gaugeLoad, setGaugeLoad] = useState(68);
  const [dateRange, setDateRange] = useState<[string, string]>([
    "2026-12-08",
    "2026-12-16",
  ]);
  const [filterSearch, setFilterSearch] = useState("");
  const [filterFacets, setFilterFacets] = useState<Record<string, string>>({
    region: "all",
    status: "all",
    tier: "all",
  });
  const [selectedPlanId, setSelectedPlanId] = useState("studio");
  const [bioText, setBioText] = useState(
    "Forma Glacier & Mono 坚持零投影纯色块层级与同心圆角推导。"
  );
  const [secretPwd, setSecretPwd] = useState("Forma2026!");
  const [multiRoles, setMultiRoles] = useState<string[]>(["design", "frontend"]);
  const [deployTime, setDeployTime] = useState("14:30");
  const [brandHex, setBrandHex] = useState("#2563EB");
  const [assignedIds, setAssignedIds] = useState<string[]>(["p1", "p2"]);
  const [modalOpen, setModalOpen] = useState(false);
  const [illusTone, setIllusTone] = useState<FormaIllustrationTone>("accent");
  const [sidebarId, setSidebarId] = useState("overview");

  const filteredEdgeNodes = useMemo(() => {
    const q = filterSearch.trim().toLowerCase();
    return EDGE_NODES.filter((node) => {
      if (filterFacets.region !== "all" && node.region !== filterFacets.region)
        return false;
      if (filterFacets.status !== "all" && node.status !== filterFacets.status)
        return false;
      if (filterFacets.tier !== "all" && node.tier !== filterFacets.tier)
        return false;
      if (
        q &&
        !node.name.toLowerCase().includes(q) &&
        !node.region.toLowerCase().includes(q) &&
        !node.tier.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [filterSearch, filterFacets]);

  const syncTimerRef = useRef<number | null>(null);
  useEffect(() => {
    return () => {
      if (syncTimerRef.current !== null) {
        window.clearTimeout(syncTimerRef.current);
      }
    };
  }, []);

  const palette = FORMA_PALETTE[accent][theme];
  const checkedCount = checklist.filter((i) => i.checked).length;
  const remainingPct = Math.max(0, 100 - targetPct);

  const swatchTokens: ColorSwatchToken[] = useMemo(() => {
    const isDark = theme === "dark";
    return [
      { name: "Canvas", cssVar: "--bg", hex: palette.bg, swatchClass: "bg-bg", bordered: true },
      { name: "Surface", cssVar: "--surface", hex: palette.surface, swatchClass: "bg-surface", bordered: true },
      { name: "Surface 2", cssVar: "--surface-2", hex: palette.surface2, swatchClass: "bg-surface-2" },
      { name: "Ink", cssVar: "--ink", hex: palette.ink, swatchClass: "bg-ink" },
      { name: "Accent", cssVar: "--accent", hex: palette.accent, swatchClass: "bg-accent" },
      { name: "Success", cssVar: "--ok", hex: isDark ? "#34D399" : "#059669", swatchClass: "bg-ok" },
      { name: "Warning", cssVar: "--warn", hex: isDark ? "#FBBF24" : "#B45309", swatchClass: "bg-warn" },
      { name: "Danger", cssVar: "--danger", hex: isDark ? "#F87171" : "#DC2626", swatchClass: "bg-danger" },
    ];
  }, [palette, theme]);

  const show = (cat: Exclude<DemoCategory, "all">) =>
    category === "all" || category === cat;

  const filteredTableRows = useMemo(() => {
    const q = tableQuery.trim().toLowerCase();
    if (!q) return COMPONENT_ROWS;
    return COMPONENT_ROWS.filter((row) =>
      [row.name, row.category, row.capability].join(" ").toLowerCase().includes(q)
    );
  }, [tableQuery]);

  const tableColumns: DataColumn<ComponentRow>[] = [
    {
      key: "name",
      label: "组件名",
      sortable: true,
      sortValue: (r) => r.name,
      render: (r) => (
        <span className="font-mono text-[12px] font-semibold text-ink">
          {r.name}
        </span>
      ),
    },
    {
      key: "category",
      label: "分类",
      sortable: true,
      sortValue: (r) => r.category,
      render: (r) => <StatusBadge tone="neutral">{r.category}</StatusBadge>,
    },
    {
      key: "capability",
      label: "核心能力",
      sortable: true,
      sortValue: (r) => r.capability,
      render: (r) => <span className="text-ink-2">{r.capability}</span>,
    },
    {
      key: "status",
      label: "状态",
      sortable: true,
      sortValue: (r) => r.status,
      render: (r) =>
        r.status === "ready" ? (
          <StatusBadge tone="ok" dot>
            稳定
          </StatusBadge>
        ) : (
          <StatusBadge tone="warn" dot>
            预览
          </StatusBadge>
        ),
    },
    {
      key: "lines",
      label: "代码行数",
      align: "right",
      sortable: true,
      sortValue: (r) => r.lines,
      render: (r) => (
        <span className="font-mono text-xs text-ink-3 tabular-nums">
          {r.lines}
        </span>
      ),
    },
  ];

  const handleOpenSheet = () => {
    setTaskError(undefined);
    setSheetOpen(true);
  };

  const executeResetDemo = () => {
    setCategory("all");
    setBannerOpen(true);
    setAccent("glacier");
    setTheme("light");
    setTargetPct(72);
    setUnifiedBridge(false);
    setToastOnVerify(true);
    setLoadingPreview(false);
    setPreset("balanced");
    setTags(["Glacier", "Zero-Shadow", "A11y"]);
    setTableQuery("");
    setTablePage(1);
    setSelectedRows([]);
    setChecklist(INITIAL_CHECKLIST);
    setStepIndex(1);
    setOtpCode("");
    setFiles(INITIAL_FILES);
    setRating(4.5);
    setNotifications(INITIAL_NOTIFICATIONS);
    setPinnedA(true);
    setSavedA(false);
    setPinnedB(false);
    setSavedB(true);
    setRangeValue([24, 78]);
    setConcurrency(12);
    setTimeoutMs(800);
    setBuildTargets(["tokens", "react", "types"]);
    setFabNavId("home");
    setKanbanCards(INITIAL_KANBAN_CARDS);
    setSelectedTreeId("fab-dock");
    setGaugeLoad(68);
    setDateRange(["2026-12-08", "2026-12-16"]);
    setFilterSearch("");
    setFilterFacets({ region: "all", status: "all", tier: "all" });
    setSelectedPlanId("studio");
    setBioText("Forma Glacier & Mono 坚持零投影纯色块层级与同心圆角推导。");
    setSecretPwd("Forma2026!");
    setMultiRoles(["design", "frontend"]);
    setDeployTime("14:30");
    setBrandHex("#2563EB");
    setAssignedIds(["p1", "p2"]);
    setModalOpen(false);
    setConfirmOpen(false);
    setSidebarId("overview");
    push({
      tone: "ok",
      title: "已重置演示状态",
      description: "配色与所有交互控件均已恢复默认值。",
    });
  };

  const handleAddSampleFile = () => {
    if (files.length >= 5) {
      push({
        tone: "warn",
        title: "已达附件数量上限",
        description: "最多支持 5 个文件。",
      });
      return;
    }
    const samples = [
      { name: "glacier-motion.css", size: 8620 },
      { name: "notch-geometry.svg", size: 2140 },
      { name: "forma-audit.pdf", size: 184320 },
    ];
    const pick = samples[files.length % samples.length];
    setFiles((prev) => [
      ...prev,
      { id: `demo-${Date.now()}`, name: pick.name, size: pick.size },
    ]);
  };

  const commandItems: CommandItem[] = [
    {
      id: "cmd-notifications",
      label: "打开右侧通知中心",
      group: "快捷操作",
      description: `当前有 ${unreadCount} 条未读动态`,
      shortcut: "Drawer",
      keywords: ["notification", "drawer", "通知"],
      onSelect: () => setDrawerOpen(true),
    },
    {
      id: "cmd-dark",
      label: theme === "light" ? "切换为深色画布" : "切换为浅色画布",
      group: "外观与主题",
      description: "同步更新 color-scheme 与所有反转圆角",
      keywords: ["dark", "light", "theme", "深色", "浅色"],
      onSelect: toggleTheme,
    },
    {
      id: "cmd-glacier",
      label: "应用冰川银蓝 (Glacier)",
      group: "外观与主题",
      description: "冷雾灰画布 + 电光钴蓝强调色",
      keywords: ["glacier", "blue", "冰川"],
      onSelect: () => setAccent("glacier"),
    },
    {
      id: "cmd-mono",
      label: "应用云石黑 (Mono)",
      group: "外观与主题",
      description: "极简中性灰白 + 石墨黑/象牙白强调色",
      keywords: ["mono", "black", "云石黑"],
      onSelect: () => setAccent("mono"),
    },
    {
      id: "cmd-task",
      label: "新建迭代任务",
      group: "快捷操作",
      description: "打开 FlatSheet 原生底部抽屉",
      shortcut: "Sheet",
      keywords: ["new", "task", "create", "新建"],
      onSelect: handleOpenSheet,
    },
    {
      id: "cmd-bridge",
      label: unifiedBridge ? "切换双卡为双色桥接" : "切换双卡为同色桥接",
      group: "快捷操作",
      description: "实时对比 LiquidBridgeCard 两种模式",
      keywords: ["bridge", "liquid", "双卡"],
      onSelect: () => setUnifiedBridge((prev) => !prev),
    },
    {
      id: "cmd-jump-table",
      label: "跳转至组件资产清单",
      group: "页面导航",
      description: "查看跨页排序、批量勾选与分页的数据表",
      keywords: ["table", "list", "清单"],
      onSelect: () => {
        setCategory("all");
        window.requestAnimationFrame(() =>
          document
            .getElementById("component-catalog")
            ?.scrollIntoView({ behavior: "smooth", block: "start" })
        );
      },
    },
    {
      id: "cmd-reset",
      label: "重置所有演示状态",
      group: "页面导航",
      description: "打开确认弹窗后恢复默认值",
      keywords: ["reset", "重置"],
      onSelect: () => setConfirmOpen(true),
    },
  ];

  const handleCreateTask = () => {
    const trimmed = taskName.trim();
    if (!trimmed) {
      setTaskError("请输入任务名称后再提交");
      return;
    }
    setSheetOpen(false);
    setTaskName("");
    setTaskModule("");
    setTaskError(undefined);
    push({
      tone: "ok",
      title: "任务已创建",
      description: `「${trimmed}」已加入当前迭代清单。`,
    });
  };

  const handleSimulateSync = () => {
    setSyncing(true);
    syncTimerRef.current = window.setTimeout(() => {
      setSyncing(false);
      push({
        tone: "accent",
        title: "设计令牌已同步",
        description: `${accent === "glacier" ? "冰川银蓝" : "云石黑"} · ${
          theme === "light" ? "浅色" : "深色"
        }模式全部变量已校验。`,
      });
    }, 900);
  };

  const handleNextStep = () => {
    if (stepIndex < RELEASE_STEPS.length - 1) {
      setStepIndex((prev) => prev + 1);
      return;
    }
    push({
      tone: "ok",
      title: "全部步骤已完成",
      description: "Forma 44 组件库已进入可交付状态。",
    });
  };

  const handleEnvChange = (nextEnv: EnvValue) => {
    setEnv(nextEnv);
    const label = ENV_OPTIONS.find((o) => o.value === nextEnv)?.label ?? nextEnv;
    push({
      tone: "neutral",
      title: "已切换部署环境",
      description: label,
    });
  };

  return (
    <div className="min-h-screen bg-bg px-4 pt-4 pb-24 text-ink transition-colors duration-350 ease-atelier sm:px-6">
      <div className="mx-auto flex max-w-6xl flex-col gap-5">
        <header className="sticky top-4 z-30 flex flex-wrap items-center justify-between gap-3 rounded-full border border-surface-3/65 bg-surface px-5 py-2.5 ring-[3px] ring-bg transition-colors duration-350 ease-atelier">
          <div className="flex items-center gap-2.5">
            <span className="h-2.5 w-2.5 rounded-full bg-accent transition-colors duration-350 ease-atelier" />
            <span className="text-sm font-semibold tracking-tight">
              Forma Console
            </span>
            <StatusBadge tone="neutral" className="hidden sm:inline-flex">
              109 Components
            </StatusBadge>
            {onOpenAdmin && (
              <button
                type="button"
                onClick={onOpenAdmin}
                className="cursor-pointer rounded-full bg-accent/12 px-3 py-1 text-xs font-semibold text-accent transition-colors hover:bg-accent hover:text-accent-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                通用后台
              </button>
            )}
            {onOpenDashboard && (
              <button
                type="button"
                onClick={onOpenDashboard}
                className="hidden cursor-pointer rounded-full bg-surface-2 px-3 py-1 text-xs font-semibold text-ink-2 transition-colors hover:bg-surface-3 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent md:inline-flex"
              >
                算力控制台
              </button>
            )}
            {onOpenAuth && (
              <button
                type="button"
                onClick={onOpenAuth}
                className="hidden cursor-pointer rounded-full bg-surface-2 px-3 py-1 text-xs font-semibold text-ink-2 transition-colors hover:bg-surface-3 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:inline-flex"
              >
                登录 / 注册
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              aria-label="打开全局命令面板"
              className="hidden cursor-pointer items-center gap-2 rounded-full bg-surface-2 px-3 py-1 text-xs font-medium text-ink-2 transition-colors hover:bg-surface-3 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent md:inline-flex"
            >
              <span>命令…</span>
              <kbd className="rounded-full bg-surface px-1.5 py-0.5 font-mono text-[10px] font-semibold text-ink-3">
                ⌘K
              </kbd>
            </button>

            <SegmentedControl<FormaAccent>
              ariaLabel="主题配色"
              value={accent}
              onChange={setAccent}
              options={[
                { value: "glacier", label: "冰川银蓝" },
                { value: "mono", label: "云石黑" },
              ]}
            />

            <FlatTooltip content="切换浅色 / 深色画布" placement="bottom">
              <PillButton variant="secondary" size="sm" onClick={toggleTheme}>
                {theme === "light" ? "深色" : "浅色"}
              </PillButton>
            </FlatTooltip>

            <FlatTooltip
              content={unreadCount > 0 ? `${unreadCount} 条未读通知` : "通知中心"}
              placement="bottom"
            >
              <button
                type="button"
                aria-label="打开通知中心"
                onClick={() => setDrawerOpen(true)}
                className="relative grid h-8 w-8 cursor-pointer place-items-center rounded-full bg-surface-2 text-ink transition-colors hover:bg-surface-3 motion-safe:active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
                  <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                </svg>
                {unreadCount > 0 && (
                  <span
                    aria-hidden="true"
                    className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-accent ring-2 ring-surface-2"
                  />
                )}
              </button>
            </FlatTooltip>

            <FlatPopoverMenu
              triggerLabel="更多操作"
              triggerClassName="grid h-8 w-8 place-items-center bg-surface-2 text-ink transition-colors hover:bg-surface-3"
              trigger={
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <circle cx="5" cy="12" r="2" />
                  <circle cx="12" cy="12" r="2" />
                  <circle cx="19" cy="12" r="2" />
                </svg>
              }
              items={[
                {
                  id: "m-cmd",
                  label: "命令面板",
                  shortcut: "⌘K",
                  onSelect: () => setCommandOpen(true),
                },
                {
                  id: "m-drawer",
                  label: "通知中心",
                  onSelect: () => setDrawerOpen(true),
                },
                {
                  id: "m-theme",
                  label: theme === "light" ? "切换深色模式" : "切换浅色模式",
                  onSelect: toggleTheme,
                },
                {
                  id: "m-bridge",
                  label: unifiedBridge ? "恢复双色桥接" : "启用同色桥接",
                  onSelect: () => setUnifiedBridge((prev) => !prev),
                },
                {
                  id: "m-reset",
                  label: "重置演示状态",
                  tone: "danger",
                  separatorBefore: true,
                  onSelect: () => setConfirmOpen(true),
                },
              ]}
            />

            <FlatTooltip content="打开原生底部抽屉" placement="bottom">
              <PillButton variant="primary" size="sm" onClick={handleOpenSheet}>
                新建任务
              </PillButton>
            </FlatTooltip>
          </div>
        </header>

        <section className="flex flex-wrap items-end justify-between gap-4 px-1 pt-6 pb-2">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              产品运行总览
            </h1>
            <p className="mt-2 max-w-xl text-[13px] leading-relaxed text-ink-2">
              全站采用 100% 扁平零阴影架构，严格遵循同心圆角（R_out = R_in + gap）；覆盖 123 个组件与完整动效转场体系。
            </p>
          </div>
          <div className="flex items-center gap-2">
            <StatusBadge tone="ok" dot pulse size="md">
              {theme === "light" ? "浅色画布" : "深色画布"}
            </StatusBadge>
            <StatusBadge tone="neutral" size="md">
              {accent === "glacier" ? "Glacier" : "Mono"}
            </StatusBadge>
          </div>
        </section>

        <div className="forma-no-scrollbar overflow-x-auto pb-0.5">
          <SegmentedControl<DemoCategory>
            ariaLabel="按分类筛选展示区块"
            size="sm"
            value={category}
            onChange={setCategory}
            options={CATEGORY_OPTIONS}
          />
        </div>

        <FlatAlertBanner
          open={bannerOpen}
          onDismiss={() => setBannerOpen(false)}
          dismissible
          tone="accent"
          emphasis="surface"
          badgeLabel="NEW"
          title="组件库已完备扩展至 123 个（含方向视图转场 / 阶梯入场 / 侧栏平移 / 3D 地球 / 无限环 / 流动波面 / 本地二维码）"
          description="已全面沉淀 UI 切换交互动效（FormaViewTransition · FormaStaggerItem · 零闪烁弹窗与抽屉 · 平滑侧栏伸缩 · 弹性下拉翻转）、3D 微点阵交互雕塑、动态角饰与本地离线真二维码。"
          action={
            <PillButton
              variant="secondary"
              size="sm"
              onClick={() => {
                setCategory("kinetic");
                window.requestAnimationFrame(() =>
                  document
                    .getElementById("kinetic-effects-showcase")
                    ?.scrollIntoView({ behavior: "smooth", block: "start" })
                );
              }}
            >
              查看动效特效
            </PillButton>
          }
        />

        {show("kinetic") && <KineticEffectsShowcase />}

        {show("foundations") && (
          <FoundationsShowcase
            onNotify={(title) => push({ tone: "ok", title })}
          />
        )}

        {show("rewards") && (
          <RewardsShowcase
            onNotify={(title, description) =>
              push({ tone: "ok", title, description })
            }
          />
        )}

        {show("sculpted") && (
          <section className="forma-panel-in grid grid-cols-1 gap-5 md:grid-cols-12">
            <div className="md:col-span-5">
              <NotchCard
                className="flex h-full min-h-[288px] flex-col justify-between"
                actionLabel="打开新建任务抽屉"
                onActionClick={handleOpenSheet}
              >
                <div>
                  <span className="font-mono text-[10px] tracking-widest text-ink-3 uppercase">
                    Active Sprint
                  </span>
                  <div className="mt-3 text-5xl font-semibold tracking-tight">
                    <RollingCounter value={142.8} decimals={1} />
                    <span className="text-xl font-medium text-ink-3">h</span>
                  </div>
                  <p className="mt-2 text-[13px] text-ink-2">
                    本周系统迭代与接口联调总工时，较上周提升 18%。
                  </p>
                </div>

                <div className="flex items-center justify-between border-t border-surface-2 pt-4">
                  <SculptedAvatarStack
                    items={TEAM_MEMBERS}
                    size="sm"
                    max={3}
                    showPresence={false}
                  />
                  <StatusBadge tone="accent" dot size="md">
                    进行中 · 86%
                  </StatusBadge>
                </div>
              </NotchCard>
            </div>

            <div className="md:col-span-7">
              <FolderTabsCard
                className="h-full min-h-[288px]"
                ariaLabel="设计系统信息切换"
                items={[
                  {
                    id: "tokens",
                    label: "设计令牌",
                    content: (
                      <div className="flex h-full flex-col justify-between">
                        <div>
                          <span className="font-mono text-[10px] tracking-widest text-ink-3 uppercase">
                            Color Tokens · {accent} / {theme}
                          </span>
                          <h2 className="mt-1 text-lg font-semibold tracking-tight">
                            当前主题色值
                          </h2>
                        </div>
                        <div className="mt-4 flex flex-col gap-2.5">
                          <div className="flex items-center justify-between rounded-2xl bg-bg px-4 py-2.5 text-[13px]">
                            <span className="font-medium">Canvas 背景画布</span>
                            <span className="flex items-center gap-2 font-mono text-xs text-ink-3 tabular-nums">
                              <i className="h-3 w-3 rounded-full bg-bg outline outline-1 outline-surface-3" />
                              {palette.bg}
                            </span>
                          </div>
                          <div className="flex items-center justify-between rounded-2xl bg-bg px-4 py-2.5 text-[13px]">
                            <span className="font-medium">Accent 主强调色</span>
                            <span className="flex items-center gap-2 font-mono text-xs text-ink-3 tabular-nums">
                              <i className="h-3 w-3 rounded-full bg-accent" />
                              {palette.accent}
                            </span>
                          </div>
                          <div className="flex items-center justify-between rounded-2xl bg-bg px-4 py-2.5 text-[13px]">
                            <span className="font-medium">Global Elevation</span>
                            <span className="font-mono text-xs text-ink-3">
                              0px (Flat)
                            </span>
                          </div>
                        </div>
                      </div>
                    ),
                  },
                  {
                    id: "nodes",
                    label: "节点状态",
                    content: (
                      <div className="flex h-full flex-col justify-between">
                        <div>
                          <span className="font-mono text-[10px] tracking-widest text-ink-3 uppercase">
                            Runtime Status
                          </span>
                          <h2 className="mt-1 text-lg font-semibold tracking-tight">
                            最近同步记录
                          </h2>
                        </div>
                        <div className="mt-4 flex flex-col gap-2.5">
                          <div className="flex items-center justify-between rounded-2xl bg-bg px-4 py-2.5 text-[13px]">
                            <span className="font-medium">API Gateway</span>
                            <StatusBadge tone="ok" dot pulse>
                              99.98%
                            </StatusBadge>
                          </div>
                          <div className="flex items-center justify-between rounded-2xl bg-bg px-4 py-2.5 text-[13px]">
                            <span className="font-medium">PostgreSQL Cluster</span>
                            <span className="font-mono text-xs text-ink-3 tabular-nums">
                              12ms avg
                            </span>
                          </div>
                          <div className="flex items-center justify-between rounded-2xl bg-bg px-4 py-2.5 text-[13px]">
                            <span className="font-medium">ETag Cache Hit</span>
                            <span className="font-mono text-xs text-ink-3 tabular-nums">
                              91.4%
                            </span>
                          </div>
                        </div>
                      </div>
                    ),
                  },
                  {
                    id: "spec",
                    label: "圆角规范",
                    content: (
                      <div className="flex h-full flex-col justify-between">
                        <div>
                          <span className="font-mono text-[10px] tracking-widest text-ink-3 uppercase">
                            Geometry
                          </span>
                          <h2 className="mt-1 text-lg font-semibold tracking-tight">
                            容器与轮廓参数
                          </h2>
                        </div>
                        <p className="text-[13px] leading-relaxed text-ink-2">
                          主容器统一使用 34px 圆角（rounded-card-xl），内凹缺口使用 28px 反转圆角过渡，所有按钮与状态标签统一使用 9999px 全胶囊轮廓。
                        </p>
                        <div className="flex flex-wrap gap-2">
                          <StatusBadge tone="neutral">card-xl: 34px</StatusBadge>
                          <StatusBadge tone="neutral">card-lg: 28px</StatusBadge>
                          <StatusBadge tone="neutral">pill: 9999px</StatusBadge>
                        </div>
                      </div>
                    ),
                  },
                ]}
              />
            </div>
          </section>
        )}

        {show("sculpted") && (
          <section className="forma-panel-in">
            <LiquidBridgeCard
              variant={unifiedBridge ? "unified" : "split"}
              className="min-h-[196px]"
              left={
                <>
                  <span className="font-mono text-[10px] tracking-widest text-ink-3 uppercase">
                    Retention
                  </span>
                  <div>
                    <div className="text-4xl font-semibold tracking-tight">
                      <RollingCounter value={94.2} decimals={1} />
                      <span className="text-lg font-medium text-ink-3">%</span>
                    </div>
                    <p className="mt-1.5 text-[13px] text-ink-2">
                      连续 30 天活跃用户留存率，保持稳步增长。
                    </p>
                  </div>
                </>
              }
              right={
                <>
                  <span className="font-mono text-[10px] tracking-widest uppercase opacity-75">
                    Quarterly Target
                  </span>
                  <div>
                    <div className="text-4xl font-semibold tracking-tight">
                      <RollingCounter value={targetPct} duration={360} />
                      <span className="text-lg font-medium opacity-70">%</span>
                    </div>
                    <div
                      className={`mt-2.5 h-2 overflow-hidden rounded-full ${
                        unifiedBridge ? "bg-surface-2" : "bg-accent-fg/20"
                      }`}
                    >
                      <div
                        style={{ width: `${targetPct}%` }}
                        className={`h-full rounded-full motion-safe:transition-[width] motion-safe:duration-300 motion-safe:ease-atelier ${
                          unifiedBridge ? "bg-accent" : "bg-accent-fg"
                        }`}
                      />
                    </div>
                    <p className="mt-2 text-xs opacity-75 tabular-nums">
                      {remainingPct === 0
                        ? "已达成 Q4 既定目标"
                        : `距离 Q4 既定目标还差 ${remainingPct} 个百分点（可用滑块实时调节）`}
                    </p>
                  </div>
                </>
              }
            />
          </section>
        )}

        {show("sculpted") && (
          <div id="sculptural-showcase" className="forma-panel-in scroll-mt-24 space-y-5">
            <TriBridgeCluster
              items={TRI_BRIDGE_ITEMS}
              activeId={triActiveId}
              onChange={setTriActiveId}
            />

            <section className="grid grid-cols-1 gap-5 md:grid-cols-12">
              <div className="md:col-span-7">
                <LShapeBentoCard
                  className="h-full"
                  onSatelliteClick={() =>
                    push({
                      tone: "accent",
                      title: "L 型咬合卫星卡已点击",
                      description: "主容器与子卡通过双反转圆角无边框互锁。",
                    })
                  }
                  main={
                    <>
                      <div>
                        <span className="font-mono text-[10px] tracking-widest text-ink-3 uppercase">
                          L-Shape Interlock
                        </span>
                        <h3 className="mt-2 text-2xl font-semibold tracking-tight text-ink">
                          单体互锁 L 型卡片
                        </h3>
                        <p className="mt-2 text-[13px] leading-relaxed text-ink-2">
                          右下角以 32px 内凹槽咬合独立强调色子卡，仅凭纯色块与双反转圆角形成建筑感轮廓，移动端自动降级为纵向双卡。
                        </p>
                      </div>
                      <div className="mt-6 flex flex-wrap gap-2">
                        <StatusBadge tone="neutral">cutout: 32px</StatusBadge>
                        <StatusBadge tone="neutral">0px Shadow</StatusBadge>
                      </div>
                    </>
                  }
                  satellite={
                    <>
                      <span className="font-mono text-[10px] tracking-widest uppercase opacity-75">
                        Live Pulse
                      </span>
                      <div>
                        <div className="text-3xl font-semibold tracking-tight tabular-nums">
                          +28%
                        </div>
                        <div className="mt-0.5 text-[11px] opacity-80">
                          点击查看详情 ↗
                        </div>
                      </div>
                    </>
                  }
                />
              </div>

              <div className="md:col-span-5">
                <ArchDockCard
                  className="h-full"
                  eyebrow="Concave Arch Bay"
                  title="底部拱门悬浮槽"
                  description="中央内凹圆弧卡槽精准托住胶囊主按钮，像展台基座一样突出唯一核心动作。"
                  actionLabel="立即体验抽屉"
                  onActionClick={handleOpenSheet}
                />
              </div>
            </section>

            <section className="grid grid-cols-1 gap-5 md:grid-cols-12">
              <div className="md:col-span-4">
                <CornerDockCard
                  className="h-full min-h-[296px]"
                  badgeLabel="BETA · 2.6"
                  badgeTone="surface"
                  actionLabel="查看对角凹槽说明"
                  onActionClick={() =>
                    push({
                      tone: "accent",
                      title: "对角双凹槽卡片",
                      description: "左上角与右下角均按 R_out = R_in + 12px 严格同心对齐。",
                    })
                  }
                >
                  <span className="font-mono text-[10px] tracking-widest text-ink-3 uppercase">
                    Diagonal Dual-Notch
                  </span>
                  <h3 className="mt-2 text-xl font-semibold tracking-tight text-ink">
                    对角双凹槽卡
                  </h3>
                  <p className="mt-2 text-[13px] leading-relaxed text-ink-2">
                    左上胶囊与卡体同材并严格保持 12px 等距同心弧度，与右下角圆钮形成对角平衡。
                  </p>
                </CornerDockCard>
              </div>

              <div className="md:col-span-4">
                <SquircleDialCard
                  className="h-full min-h-[296px]"
                  title="马蹄旋钮表盘"
                  subtitle="240° 开放圆弧刻度"
                  value={dialValue}
                  onChange={setDialValue}
                  unit="%"
                />
              </div>

              <div className="md:col-span-4">
                <StampEdgeCard
                  className="h-full min-h-[296px]"
                  code="STAMP · 050"
                  title="包豪斯邮票卡"
                  subtitle="两侧 7 枚等距半圆打孔锯齿，点击右上角圆形虚线印章切换核验态。"
                  meta="FORMA ARCHIVE · 2026"
                  onStampToggle={(stamped) =>
                    push({
                      tone: stamped ? "ok" : "neutral",
                      title: stamped ? "已完成邮票盖章" : "已取消盖章",
                      description: "STAMP · 050 · 包豪斯邮票卡",
                    })
                  }
                />
              </div>
            </section>

            <section className="grid grid-cols-1 gap-5 md:grid-cols-12">
              <div className="md:col-span-5">
                <RibbonNotchCard
                  className="h-full"
                  islandLabel="LIVE · 99.98%"
                  islandTone="ok"
                  eyebrow="Dynamic Island Bay"
                  title="顶部灵动岛凹槽卡"
                  description="中央内凹卡槽以 R=30 同心弧度托住状态胶囊，呼吸圆点柔和提示实时状态。"
                />
              </div>

              <div className="md:col-span-7">
                <SplitPillCard
                  className="h-full"
                  left={{
                    tag: "Primary Canvas",
                    value: palette.bg,
                    label: accent === "glacier" ? "冰川冷雾灰" : "云石中性灰",
                    hint: theme === "light" ? "浅色画布基底" : "深色画布基底",
                  }}
                  right={{
                    tag: "Accent Surface",
                    value: palette.accent,
                    label: accent === "glacier" ? "电光钴蓝" : "石墨 / 象牙",
                    hint: "点击中央圆钮交换对照",
                  }}
                  onSwap={(swapped) =>
                    push({
                      tone: "neutral",
                      title: swapped ? "已交换对照视图" : "已恢复默认视图",
                    })
                  }
                />
              </div>
            </section>

            <section className="grid grid-cols-1 gap-5 md:grid-cols-12">
              <div className="md:col-span-7">
                <SculptedMetricBar
                  className="h-full"
                  title="组件库结构分布"
                  subtitle="点击或悬停任意胶囊段即可锁定查看占比。"
                  unit=" 个"
                  segments={[
                    { id: "s-forms", label: "异形容器", value: 14, tone: "accent" },
                    { id: "s-inputs", label: "表单与控制", value: 15, tone: "ink" },
                    { id: "s-data", label: "数据与导航", value: 13, tone: "ok" },
                    { id: "s-feedback", label: "浮层与反馈", value: 12, tone: "surface-3" },
                  ]}
                />
              </div>

              <div className="flex flex-col justify-between gap-5 rounded-card-xl bg-surface p-7 transition-colors duration-350 ease-atelier md:col-span-5">
                <div>
                  <span className="font-mono text-[10px] tracking-widest text-ink-3 uppercase">
                    Capsule Navigation Dock
                  </span>
                  <h3 className="mt-1 text-lg font-semibold tracking-tight text-ink">
                    展开式胶囊导航坞
                  </h3>
                  <p className="mt-1 text-xs text-ink-2">
                    当前停靠：
                    <span className="ml-1 font-semibold text-ink">
                      {DOCK_ITEMS.find((d) => d.id === dockId)?.label}
                    </span>
                  </p>
                </div>

                <div>
                  <StepPillDock
                    items={DOCK_ITEMS}
                    activeId={dockId}
                    onChange={setDockId}
                  />
                </div>
              </div>
            </section>

            <section className="grid grid-cols-1 gap-5 md:grid-cols-12">
              <div className="md:col-span-6">
                <BookmarkTabCard
                  tone="surface"
                  eyebrow="SIDE BAY · SURFACE"
                  title="右侧内凹快捷坞"
                  subtitle="右侧悬浮操作坞与卡片边缘通过对称反转圆角无缝咬合，无阴影纯色块区分层级。"
                  badge={
                    <StatusBadge tone="ok" size="sm">
                      R_in 18 / R_out 26
                    </StatusBadge>
                  }
                  actions={[
                    {
                      id: "pin",
                      label: pinnedA ? "取消置顶" : "置顶卡片",
                      active: pinnedA,
                      icon: (
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M12 17v5M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z" />
                        </svg>
                      ),
                      onClick: () => {
                        setPinnedA((v) => !v);
                        push({
                          tone: pinnedA ? "neutral" : "accent",
                          title: pinnedA ? "已取消置顶" : "已置顶浅色坞卡",
                        });
                      },
                    },
                    {
                      id: "bookmark",
                      label: savedA ? "移除书签" : "收藏书签",
                      active: savedA,
                      icon: (
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
                        </svg>
                      ),
                      onClick: () => {
                        setSavedA((v) => !v);
                        push({
                          tone: savedA ? "neutral" : "ok",
                          title: savedA ? "已移出收藏" : "已加入收藏夹",
                        });
                      },
                    },
                    {
                      id: "share",
                      label: "复制组件链接",
                      icon: (
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <circle cx="18" cy="5" r="3" />
                          <circle cx="6" cy="12" r="3" />
                          <circle cx="18" cy="19" r="3" />
                          <path d="M8.59 13.51l6.83 3.98M15.41 6.51l-6.82 3.98" />
                        </svg>
                      ),
                      onClick: () =>
                        push({
                          tone: "ok",
                          title: "已复制 BookmarkTabCard 锚点",
                          description: "#sculptural-showcase",
                        }),
                    },
                  ]}
                  footer={
                    <div className="flex flex-wrap items-center gap-2 text-xs text-ink-3">
                      <span className="rounded-full bg-bg px-3 py-1 font-mono text-[11px] text-ink-2">
                        {pinnedA ? "已置顶" : "未置顶"}
                      </span>
                      <span className="rounded-full bg-bg px-3 py-1 font-mono text-[11px] text-ink-2">
                        {savedA ? "已收藏" : "未收藏"}
                      </span>
                    </div>
                  }
                />
              </div>

              <div className="md:col-span-6">
                <BookmarkTabCard
                  tone="accent"
                  eyebrow="SIDE BAY · ACCENT"
                  title="强调色书签坞"
                  subtitle="反白强调卡同样保持 var(--bg) 咬合，深浅双模式与冰川/云石黑切换零色差。"
                  actions={[
                    {
                      id: "pin",
                      label: pinnedB ? "取消置顶" : "置顶卡片",
                      active: pinnedB,
                      icon: (
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M12 17v5M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z" />
                        </svg>
                      ),
                      onClick: () => {
                        setPinnedB((v) => !v);
                        push({
                          tone: pinnedB ? "neutral" : "accent",
                          title: pinnedB ? "已取消置顶" : "已置顶强调色坞卡",
                        });
                      },
                    },
                    {
                      id: "bookmark",
                      label: savedB ? "移除书签" : "收藏书签",
                      active: savedB,
                      icon: (
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
                        </svg>
                      ),
                      onClick: () => {
                        setSavedB((v) => !v);
                        push({
                          tone: savedB ? "neutral" : "ok",
                          title: savedB ? "已移出收藏" : "已加入收藏夹",
                        });
                      },
                    },
                    {
                      id: "share",
                      label: "发送评审邀请",
                      icon: (
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />
                        </svg>
                      ),
                      onClick: () =>
                        push({
                          tone: "accent",
                          title: "已发送设计评审邀请",
                          description: "强调色侧边凹槽卡片已分享。",
                        }),
                    },
                  ]}
                  footer={
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="rounded-full bg-accent-fg/18 px-3 py-1 font-mono text-[11px] font-medium">
                        {savedB ? "已收藏模板" : "点击右侧收藏"}
                      </span>
                    </div>
                  }
                />
              </div>
            </section>

            <section className="grid grid-cols-1 gap-5 md:grid-cols-12">
              <div className="flex flex-col justify-between gap-5 rounded-card-xl bg-surface p-7 transition-colors duration-350 ease-atelier md:col-span-5">
                <div>
                  <span className="font-mono text-[10px] tracking-widest text-ink-3 uppercase">
                    U-Cradle FAB Dock
                  </span>
                  <h3 className="mt-1 text-lg font-semibold tracking-tight text-ink">
                    中置凹槽悬浮坞
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-ink-2">
                    中央圆钮以 R_in 24 / R_out 34 同心嵌合 U 型凹槽，点击「+」展开扁平快捷操作胶囊。
                  </p>
                </div>

                <NotchedFabDock
                  items={FAB_DOCK_ITEMS}
                  activeId={fabNavId}
                  onChange={setFabNavId}
                  quickActions={[
                    {
                      id: "qa-task",
                      label: "新建",
                      onClick: () =>
                        push({
                          tone: "accent",
                          title: "已触发快捷新建",
                          description: "来自 NotchedFabDock 中置按钮",
                        }),
                    },
                    {
                      id: "qa-scan",
                      label: "扫描",
                      onClick: () =>
                        push({
                          tone: "ok",
                          title: "已完成令牌扫描",
                          description: "4 套主题零色差",
                        }),
                    },
                    {
                      id: "qa-export",
                      label: "导出",
                      onClick: () =>
                        push({
                          tone: "neutral",
                          title: "已准备组件清单导出",
                        }),
                    },
                  ]}
                />
              </div>

              <div className="md:col-span-7">
                <FlatCompareCard
                  eyebrow="THEME SPLIT COMPARE"
                  title="滑杆对比视窗"
                  beforeLabel="浅色画布"
                  afterLabel="深墨画布"
                  defaultPosition={52}
                  beforeContent={
                    <div className="flex h-full w-full flex-col justify-between bg-[#f4f6f9] p-4 text-[#0f172a] sm:p-6">
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-full bg-white px-2.5 py-1 font-mono text-[10px] font-semibold text-[#2563eb] sm:px-3">
                          GLACIER LIGHT
                        </span>
                        <span className="hidden font-mono text-[10px] text-[#64748b] sm:inline">
                          #F4F6F9
                        </span>
                      </div>
                      <div className="max-w-[150px] sm:max-w-[230px]">
                        <div className="text-base font-semibold tracking-tight sm:text-2xl">
                          冰川银蓝 · 清透
                        </div>
                        <p className="mt-1 text-[11px] leading-snug text-[#475569] sm:text-xs">
                          纯白卡片配冷雾画布，零阴影纯色层级。
                        </p>
                      </div>
                    </div>
                  }
                  afterContent={
                    <div className="flex h-full w-full flex-col justify-between bg-[#0f172a] p-4 text-[#f8fafc] sm:p-6">
                      <div className="flex items-center justify-end gap-2">
                        <span className="hidden font-mono text-[10px] text-[#94a3b8] sm:inline">
                          #0F172A
                        </span>
                        <span className="rounded-full bg-[#1e293b] px-2.5 py-1 font-mono text-[10px] font-semibold text-[#60a5fa] sm:px-3">
                          GLACIER DARK
                        </span>
                      </div>
                      <div className="ml-auto max-w-[150px] text-right sm:max-w-[230px]">
                        <div className="text-base font-semibold tracking-tight sm:text-2xl">
                          深邃夜幕 · 护眼
                        </div>
                        <p className="mt-1 text-[11px] leading-snug text-[#94a3b8] sm:text-xs">
                          低对比度冷蓝层次，长时间浏览更舒适。
                        </p>
                      </div>
                    </div>
                  }
                />
              </div>
            </section>

            <section className="grid grid-cols-1 gap-5 md:grid-cols-12">
              <div className="md:col-span-6">
                <VaultFolderStack items={VAULT_FOLDERS} />
              </div>
              <div className="md:col-span-6">
                <PillCarousel
                  eyebrow="SNAP CAROUSEL"
                  title="核心原则画廊"
                  slides={CAROUSEL_SLIDES}
                />
              </div>
            </section>

            <SculptedPricingCard
              eyebrow="PRICING TIERS"
              title="订阅与授权方案"
              tiers={PRICING_TIERS}
              selectedTierId={selectedPlanId}
              onSelectTier={(tier, billing) => {
                setSelectedPlanId(tier.id);
                push({
                  tone: tier.featured ? "accent" : "ok",
                  title: `已选择 ${tier.name}（${billing === "annual" ? "按年" : "按月"}）`,
                  description: `¥${billing === "annual" ? tier.annualPrice : tier.monthlyPrice} / 月`,
                });
              }}
            />

            <section className="grid grid-cols-1 gap-5 md:grid-cols-12">
              <div className="md:col-span-6">
                <SculptedCreditCard
                  eyebrow="VIRTUAL CARD"
                  title="团队研发采购卡"
                  holder="LIN MO"
                  number="4532891044214829"
                  expiry="09/29"
                  cvv="742"
                  onCopy={() =>
                    push({
                      tone: "ok",
                      title: "已复制虚拟卡号",
                      description: "16 位数字已写入剪贴板。",
                    })
                  }
                  onFreezeChange={(isFrozen) =>
                    push({
                      tone: isFrozen ? "warn" : "ok",
                      title: isFrozen ? "已冻结虚拟卡" : "已解除卡片冻结",
                    })
                  }
                />
              </div>
              <div className="md:col-span-6">
                <SculptedMediaPlayer
                  eyebrow="AUDIO PODCAST"
                  title="零阴影设计系统解析"
                  artist="Forma Radio"
                  chapter="EP.14"
                  durationSec={264}
                  initialTimeSec={84}
                />
              </div>
            </section>
          </div>
        )}

        {show("overlays") && (
          <section
            id="tokens-and-actions"
            className="forma-panel-in grid scroll-mt-24 grid-cols-1 gap-5 md:grid-cols-12"
          >
            <div className="flex flex-col gap-5 rounded-card-xl bg-surface p-7 transition-colors duration-350 ease-atelier md:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-mono text-[10px] tracking-widest text-ink-3 uppercase">
                    Live Token Swatches
                  </span>
                  <h2 className="mt-1 text-lg font-semibold tracking-tight">
                    实时设计令牌色板
                  </h2>
                </div>
                <StatusBadge tone="neutral">
                  {accent} / {theme} · 点击复制
                </StatusBadge>
              </div>

              <SculptedColorSwatch
                tokens={swatchTokens}
                onCopy={(token) =>
                  push({
                    tone: "ok",
                    title: `已复制 ${token.name}`,
                    description: `${token.cssVar}: ${token.hex}`,
                  })
                }
              />
            </div>

            <div className="flex flex-col justify-between gap-5 rounded-card-xl bg-surface p-7 transition-colors duration-350 ease-atelier md:col-span-5">
              <div>
                <span className="font-mono text-[10px] tracking-widest text-ink-3 uppercase">
                  Split Action &amp; Empty State
                </span>
                <h2 className="mt-1 text-lg font-semibold tracking-tight">
                  分裂按钮与空状态
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <FlatSplitButton
                  label="发布构建"
                  onPrimaryClick={() =>
                    push({
                      tone: "ok",
                      title: "已触发默认发布",
                      description: "构建任务已进入执行队列。",
                    })
                  }
                  options={[
                    {
                      id: "prod",
                      label: "发布到生产环境",
                      description: "全量节点滚动更新",
                      onSelect: () =>
                        push({ tone: "accent", title: "已提交生产发布" }),
                    },
                    {
                      id: "canary",
                      label: "推送灰度节点",
                      description: "仅放量 10% 流量验证",
                      onSelect: () =>
                        push({ tone: "warn", title: "已推送至灰度节点" }),
                    },
                    {
                      id: "export",
                      label: "仅导出产物",
                      description: "打包 dist 与组件声明",
                      onSelect: () =>
                        push({ tone: "neutral", title: "已开始导出产物" }),
                    },
                  ]}
                />

                <PillButton
                  variant="danger"
                  size="md"
                  onClick={() => setConfirmOpen(true)}
                >
                  确认弹窗
                </PillButton>
              </div>

              <SculptedEmptyState
                compact
                title="暂无待处理异常"
                description="所有主题令牌、动效与键盘路径均运行正常。"
              />
            </div>
          </section>
        )}

        {show("overlays") && (
          <section
            id="alerts-and-gauges"
            className="forma-panel-in grid scroll-mt-24 grid-cols-1 gap-5 md:grid-cols-12"
          >
            <div className="flex flex-col gap-5 rounded-card-xl bg-surface p-7 transition-colors duration-350 ease-atelier md:col-span-6">
              <div>
                <span className="font-mono text-[10px] tracking-widest text-ink-3 uppercase">
                  Navigation, Copy &amp; Rating
                </span>
                <h2 className="mt-1 text-lg font-semibold tracking-tight">
                  导航、复制与评分
                </h2>
              </div>

              <SculptedBreadcrumb
                items={[
                  { id: "home", label: "Forma", onClick: () => window.scrollTo({ top: 0, behavior: "smooth" }) },
                  {
                    id: "lib",
                    label: "组件库",
                    onClick: () => {
                      setCategory("all");
                      window.requestAnimationFrame(() =>
                        document
                          .getElementById("component-catalog")
                          ?.scrollIntoView({ behavior: "smooth" })
                      );
                    },
                  },
                  { id: "curr", label: "Glacier & Mono" },
                ]}
              />

              <div className="space-y-2.5">
                <FlatCopyPill
                  label="CSS"
                  value='@import "tailwindcss";'
                  onCopied={() =>
                    push({
                      tone: "ok",
                      title: "已复制 Tailwind v4 引入",
                      description: '@import "tailwindcss";',
                    })
                  }
                />
                <FlatCopyPill
                  label="CLI"
                  value="npx tsc --noEmit && npm run build"
                  onCopied={() =>
                    push({
                      tone: "ok",
                      title: "已复制构建命令",
                      description: "npx tsc --noEmit && npm run build",
                    })
                  }
                />
              </div>

              <div className="border-t border-surface-2 pt-5">
                <FlatRating
                  label="为当前组件系统打分"
                  value={rating}
                  onChange={(val) => {
                    setRating(val);
                    push({
                      tone: "accent",
                      title: `已收到 ${val.toFixed(1)} 星评价`,
                      description: "感谢反馈，原生半星滑动已更新。",
                    });
                  }}
                />
              </div>
            </div>

            <div className="flex flex-col gap-5 rounded-card-xl bg-surface p-7 transition-colors duration-350 ease-atelier md:col-span-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="font-mono text-[10px] tracking-widest text-ink-3 uppercase">
                    Gauges &amp; Refined Alerts
                  </span>
                  <h2 className="mt-1 text-lg font-semibold tracking-tight">
                    环形进度与提醒样式
                  </h2>
                </div>
                <PillButton
                  variant="secondary"
                  size="sm"
                  onClick={() => setDrawerOpen(true)}
                >
                  通知中心{unreadCount > 0 ? ` (${unreadCount})` : ""}
                </PillButton>
              </div>

              <div className="flex flex-wrap items-center justify-around gap-4 rounded-2xl bg-bg py-5 px-4">
                <SculptedProgressRing value={98} label="无障碍评分" tone="ok" />
                <SculptedProgressRing value={targetPct} label="季度目标" tone="accent" />
                <SculptedProgressRing value={100} label="扁平纯粹度" tone="neutral" />
              </div>

              <div className="space-y-2.5">
                <FlatAlertBanner
                  emphasis="soft"
                  tone="ok"
                  title="构建与静态检查已通过"
                  description="0 错误 · 109 个零依赖组件"
                />
                <FlatAlertBanner
                  emphasis="soft"
                  tone="warn"
                  title="存在 1 项待复核项"
                  description="点击右上角「通知中心」查看详情"
                />
              </div>
            </div>
          </section>
        )}

        {show("overlays") && (
          <section className="forma-panel-in grid grid-cols-1 gap-5 md:grid-cols-12">
            <div className="md:col-span-5">
              <SculptedTreeView
                eyebrow="COMPONENT EXPLORER"
                title="组件与令牌目录树"
                nodes={FORMA_TREE_NODES}
                defaultExpandedIds={["src", "styles", "forma"]}
                selectedId={selectedTreeId}
                onSelect={(node) => {
                  setSelectedTreeId(node.id);
                  if (node.kind === "file") {
                    push({
                      tone: "neutral",
                      title: `已选中 ${node.label}`,
                      description: node.badge ? `标签：${node.badge}` : undefined,
                    });
                  }
                }}
              />
            </div>
            <div className="md:col-span-7">
              <FlatCodeBlock
                eyebrow="SNIPPET VIEWER"
                title="多标签代码预览"
                tabs={CODE_TABS}
                onCopy={(tab) =>
                  push({
                    tone: "ok",
                    title: `已复制 ${tab.label} 代码片段`,
                    description: `${tab.code.split("\n").length} 行`,
                  })
                }
              />
            </div>
          </section>
        )}

        {show("overlays") && (
          <section className="forma-panel-in grid grid-cols-1 gap-5 md:grid-cols-12">
            <div className="md:col-span-5">
              <SculptedGaugeBar
                eyebrow="DISCRETE METER"
                title="集群负载仪表"
                value={gaugeLoad}
                onChange={setGaugeLoad}
                segments={20}
                unit="%"
                warnAt={70}
                dangerAt={88}
              />
            </div>
            <div className="md:col-span-7">
              <FlatDiffViewer
                eyebrow="TOKEN DIFF"
                title="通知配色升级对比"
                filePath="src/styles/globals.css"
                lines={DIFF_LINES}
              />
            </div>
          </section>
        )}

        {show("overlays") && (
          <section className="forma-panel-in grid grid-cols-1 gap-5 md:grid-cols-12">
            <div className="flex flex-col justify-between gap-5 rounded-card-xl bg-surface p-7 transition-colors duration-350 ease-atelier md:col-span-6">
              <div>
                <span className="font-mono text-[10px] tracking-widest text-ink-3 uppercase">
                  Standard Overlays &amp; Primitives
                </span>
                <h2 className="mt-1 text-lg font-semibold tracking-tight">
                  通用弹窗、右键菜单与悬停名片
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <PillButton
                  variant="primary"
                  size="sm"
                  onClick={() => setModalOpen(true)}
                >
                  打开通用弹窗
                </PillButton>

                <FlatHoverCard
                  trigger={
                    <button
                      type="button"
                      className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-surface-2 px-3.5 py-2 text-xs font-semibold text-ink transition-colors hover:bg-surface-3"
                    >
                      <span className="h-2 w-2 rounded-full bg-ok" />
                      <span>悬停查看 Lin Mo 名片</span>
                    </button>
                  }
                  content={
                    <div className="space-y-2.5">
                      <div className="flex items-center gap-2.5">
                        <span className="grid h-9 w-9 place-items-center rounded-full bg-accent text-xs font-semibold text-accent-fg">
                          LM
                        </span>
                        <div>
                          <div className="text-xs font-semibold text-ink">Lin Mo</div>
                          <div className="text-[11px] text-ink-3">Design System Lead</div>
                        </div>
                      </div>
                      <p className="text-xs leading-relaxed text-ink-2">
                        负责 Forma Glacier &amp; Mono 109 个组件视觉规范与同心圆角体系。
                      </p>
                    </div>
                  }
                />
              </div>

              <FlatDivider label="Context Menu & Shortcuts" dashed />

              <FlatContextMenu
                items={[
                  {
                    id: "cm-copy",
                    label: "复制节点路径",
                    shortcut: "⌘C",
                    onSelect: () =>
                      push({ tone: "ok", title: "已复制节点路径" }),
                  },
                  {
                    id: "cm-pin",
                    label: "置顶到侧边栏",
                    shortcut: "⌘P",
                    onSelect: () =>
                      push({ tone: "accent", title: "已置顶到侧边栏" }),
                  },
                  {
                    id: "cm-del",
                    label: "移除示例缓存",
                    danger: true,
                    dividerBefore: true,
                    onSelect: () =>
                      push({ tone: "danger", title: "已清空示例缓存" }),
                  },
                ]}
              >
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-[22px] bg-bg px-4 py-4 text-xs text-ink-2">
                  <span>在此区域点击鼠标右键呼出上下文菜单</span>
                  <FlatKbd keys={["Right", "Click"]} />
                </div>
              </FlatContextMenu>
            </div>

            <div className="flex flex-col justify-between gap-5 rounded-card-xl bg-surface p-7 transition-colors duration-350 ease-atelier md:col-span-6">
              <div>
                <span className="font-mono text-[10px] tracking-widest text-ink-3 uppercase">
                  App Shell · Sidebar &amp; Split
                </span>
                <h2 className="mt-1 text-lg font-semibold tracking-tight">
                  可折叠侧边栏与拖拽分栏
                </h2>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-stretch">
                <FlatSidebarNav
                  brand="Forma"
                  items={SIDEBAR_ITEMS}
                  activeId={sidebarId}
                  onChange={setSidebarId}
                />

                <FlatResizableSplit
                  className="min-w-0 flex-1"
                  defaultRatio={48}
                  left={
                    <div className="space-y-1.5">
                      <span className="font-mono text-[10px] text-ink-3 uppercase">
                        Active View
                      </span>
                      <div className="text-sm font-semibold text-ink">
                        {SIDEBAR_ITEMS.find((i) => i.id === sidebarId)?.label}
                      </div>
                      <p className="text-xs text-ink-2">
                        拖拽中间竖条或聚焦后按 ←/→ 调整比例。
                      </p>
                    </div>
                  }
                  right={
                    <div className="space-y-2">
                      <span className="font-mono text-[10px] text-ink-3 uppercase">
                        Shortcut
                      </span>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-ink-2">
                        <span>命令面板</span>
                        <FlatKbd keys={["⌘", "K"]} />
                      </div>
                    </div>
                  }
                />
              </div>
            </div>
          </section>
        )}

        {show("data") && (
          <section className="forma-panel-in grid grid-cols-1 gap-5 md:grid-cols-12">
            <div className="md:col-span-7">
              <PillBarChart
                title="活跃走势对比"
                weekly={[
                  { label: "Mon", value: 42 },
                  { label: "Tue", value: 68 },
                  { label: "Wed", value: 55 },
                  { label: "Thu", value: 89 },
                  { label: "Fri", value: 74 },
                  { label: "Sat", value: 61 },
                  { label: "Sun", value: 48 },
                ]}
                monthly={[
                  { label: "W1", value: 210 },
                  { label: "W2", value: 265 },
                  { label: "W3", value: 240 },
                  { label: "W4", value: 312 },
                ]}
              />
            </div>

            <div className="md:col-span-5">
              <SegmentedRingCard
                title="模块工时分布"
                segments={[
                  {
                    id: "ui",
                    label: "异形组件",
                    value: 46,
                    colorClass: "stroke-accent",
                  },
                  {
                    id: "token",
                    label: "配色令牌",
                    value: 28,
                    colorClass: "stroke-ink",
                  },
                  {
                    id: "motion",
                    label: "动效调试",
                    value: 26,
                    colorClass: "stroke-surface-3",
                  },
                ]}
              />
            </div>
          </section>
        )}

        {show("data") && (
          <section className="forma-panel-in grid grid-cols-1 gap-5 md:grid-cols-12">
            <div className="md:col-span-5">
              <SculptedSparklineCard
                eyebrow="API LATENCY · P95"
                title="响应耗时走势"
                unit="ms"
                delta="-18.4%"
                deltaTone="ok"
                series={SPARKLINE_SERIES}
                defaultSeriesId="7d"
              />
            </div>
            <div className="md:col-span-7">
              <SculptedHeatmap
                eyebrow="CONTRIBUTION MATRIX"
                title="研发活跃热力图"
                cells={HEATMAP_CELLS}
                weeks={12}
                unit="次提交"
              />
            </div>
          </section>
        )}

        {show("data") && (
          <section className="forma-panel-in grid grid-cols-1 gap-5 md:grid-cols-12">
            <div className="md:col-span-4">
              <SculptedRadialBar
                eyebrow="QUALITY METRICS"
                title="同心圆环达标率"
                items={RADIAL_BAR_ITEMS}
                centerLabel="综合得分"
              />
            </div>
            <div className="md:col-span-8">
              <SculptedKanbanLane
                eyebrow="WORKFLOW BOARD"
                title="迭代流转看板"
                lanes={KANBAN_LANES}
                cards={kanbanCards}
                onMoveCard={(cardId, targetLaneId) => {
                  const targetLane = KANBAN_LANES.find(
                    (l) => l.id === targetLaneId,
                  );
                  const movedCard = kanbanCards.find((c) => c.id === cardId);
                  if (!movedCard || movedCard.laneId === targetLaneId) return;
                  setKanbanCards((prev) =>
                    prev.map((c) =>
                      c.id === cardId ? { ...c, laneId: targetLaneId } : c,
                    ),
                  );
                  push({
                    tone: targetLane?.tone ?? "accent",
                    title: `已移至「${targetLane?.title ?? targetLaneId}」`,
                    description: movedCard.title,
                  });
                }}
              />
            </div>
          </section>
        )}

        {show("forms") && (
          <section className="forma-panel-in grid grid-cols-1 gap-5 md:grid-cols-12">
            <div className="flex flex-col justify-between gap-6 rounded-card-xl bg-surface p-7 transition-colors duration-350 ease-atelier md:col-span-7">
              <div>
                <span className="font-mono text-[10px] tracking-widest text-ink-3 uppercase">
                  Form Primitives &amp; Live Motion
                </span>
                <h2 className="mt-1 text-lg font-semibold tracking-tight">
                  表单与动态滑块
                </h2>
              </div>

              <div className="space-y-5">
                <FlatSelect<EnvValue>
                  label="目标部署环境"
                  value={env}
                  onChange={handleEnvChange}
                  options={[...ENV_OPTIONS]}
                />

                <FlatSlider
                  label="目标完成度（实时联动上方双卡与进度环）"
                  value={targetPct}
                  onChange={setTargetPct}
                  min={0}
                  max={100}
                  step={1}
                  unit="%"
                />
              </div>

              <div className="space-y-3 border-t border-surface-2 pt-5">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-medium text-ink-2">
                    发布前核对清单
                  </span>
                  <StatusBadge
                    tone={checkedCount === checklist.length ? "ok" : "neutral"}
                    dot
                  >
                    已完成 {checkedCount} / {checklist.length}
                  </StatusBadge>
                </div>

                <div className="space-y-2.5">
                  {checklist.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-2xl bg-bg px-4 py-3 transition-colors duration-250 ease-atelier"
                    >
                      <SculptedCheckbox
                        checked={item.checked}
                        onChange={(next) =>
                          setChecklist((prev) =>
                            prev.map((row) =>
                              row.id === item.id ? { ...row, checked: next } : row
                            )
                          )
                        }
                        label={item.label}
                        description={item.desc}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex flex-col justify-between gap-6 rounded-card-xl bg-surface p-7 transition-colors duration-350 ease-atelier md:col-span-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="font-mono text-[10px] tracking-widest text-ink-3 uppercase">
                    Skeleton &amp; Tooltips
                  </span>
                  <h2 className="mt-1 text-lg font-semibold tracking-tight">
                    状态加载与微提示
                  </h2>
                </div>
                <PillButton
                  variant="secondary"
                  size="sm"
                  onClick={() => setLoadingPreview((prev) => !prev)}
                >
                  {loadingPreview ? "恢复内容" : "预览加载态"}
                </PillButton>
              </div>

              <div className="rounded-2xl bg-bg p-5">
                {loadingPreview ? (
                  <div className="space-y-3.5" aria-busy="true">
                    <div className="flex items-center gap-3">
                      <FlatSkeleton variant="circle" />
                      <div className="flex-1 space-y-2">
                        <FlatSkeleton width="58%" height={12} />
                        <FlatSkeleton width="38%" height={10} />
                      </div>
                    </div>
                    <FlatSkeleton variant="card" height={72} />
                    <div className="flex gap-2">
                      <FlatSkeleton variant="pill" width={76} height={24} />
                      <FlatSkeleton variant="pill" width={64} height={24} />
                    </div>
                  </div>
                ) : (
                  <div className="forma-panel-in space-y-4">
                    <div className="flex items-center gap-3">
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-accent text-xs font-semibold text-accent-fg">
                        FM
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-[13px] font-semibold text-ink">
                          组件交互吞吐
                        </div>
                        <div className="text-xs text-ink-3">
                          当前环境 · {env}
                        </div>
                      </div>
                      <StatusBadge tone="ok" dot>
                        稳定
                      </StatusBadge>
                    </div>

                    <div className="flex h-[72px] items-center justify-between rounded-2xl bg-surface px-4">
                      <div>
                        <div className="text-2xl font-semibold tracking-tight">
                          <RollingCounter value={targetPct * 12} />
                        </div>
                        <div className="text-[11px] text-ink-3">每秒采样帧数</div>
                      </div>
                      <StatusBadge tone="accent" size="md">
                        60 fps
                      </StatusBadge>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <StatusBadge tone="neutral">零渐变骨架</StatusBadge>
                      <StatusBadge tone="neutral">纯透明度呼吸</StatusBadge>
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-3 border-t border-surface-2 pt-5">
                <div className="text-xs font-medium text-ink-2">
                  悬停或聚焦体验四向微提示
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <FlatTooltip content="顶部提示 · 默认方向" placement="top">
                    <PillButton variant="secondary" size="sm">
                      上方
                    </PillButton>
                  </FlatTooltip>
                  <FlatTooltip content="底部提示 · 自动留白" placement="bottom">
                    <PillButton variant="secondary" size="sm">
                      下方
                    </PillButton>
                  </FlatTooltip>
                  <FlatTooltip content="左侧提示" placement="left">
                    <PillButton variant="secondary" size="sm">
                      左侧
                    </PillButton>
                  </FlatTooltip>
                  <FlatTooltip content="右侧提示" placement="right">
                    <PillButton variant="secondary" size="sm">
                      右侧
                    </PillButton>
                  </FlatTooltip>
                </div>
              </div>
            </div>
          </section>
        )}

        {show("forms") && (
          <section className="forma-panel-in grid grid-cols-1 gap-5 md:grid-cols-12">
            <div className="flex flex-col justify-between gap-6 rounded-card-xl bg-surface p-7 transition-colors duration-350 ease-atelier md:col-span-6">
              <div>
                <span className="font-mono text-[10px] tracking-widest text-ink-3 uppercase">
                  Selection &amp; Tags
                </span>
                <h2 className="mt-1 text-lg font-semibold tracking-tight">
                  方案单选与标签输入
                </h2>
              </div>

              <SculptedRadioGroup<PresetValue>
                label="界面气质预设"
                value={preset}
                onChange={(next) => {
                  setPreset(next);
                  const item = PRESET_OPTIONS.find((o) => o.value === next);
                  if (item) {
                    push({
                      tone: "neutral",
                      title: `已切换至「${item.label}」`,
                      description: item.description,
                    });
                  }
                }}
                options={[...PRESET_OPTIONS]}
              />

              <div className="border-t border-surface-2 pt-5">
                <FlatTagInput
                  label="主题特征标签"
                  tags={tags}
                  onChange={setTags}
                  suggestions={["Flat", "Motion", "Tailwind-v4", "React-19", "RTL"]}
                />
              </div>
            </div>

            <div className="flex flex-col justify-between gap-6 rounded-card-xl bg-surface p-7 transition-colors duration-350 ease-atelier md:col-span-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <span className="font-mono text-[10px] tracking-widest text-ink-3 uppercase">
                    OTP &amp; File Dropzone
                  </span>
                  <h2 className="mt-1 text-lg font-semibold tracking-tight">
                    验证码与文件上传
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  <PillButton
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setOtpCode("241226");
                      push({
                        tone: "ok",
                        title: "验证码校验通过",
                        description: "已通过单输入框填入 241226。",
                      });
                    }}
                  >
                    填入演示码
                  </PillButton>
                  {otpCode && (
                    <PillButton
                      variant="ghost"
                      size="sm"
                      onClick={() => setOtpCode("")}
                    >
                      清空
                    </PillButton>
                  )}
                </div>
              </div>

              <FlatOtpInput
                label="安全确认验证码"
                hint="单原生 input 实现，兼容 iOS / Android 短信自动填充与整段粘贴。"
                value={otpCode}
                onChange={setOtpCode}
                onComplete={(val) =>
                  push({
                    tone: "ok",
                    title: "验证码校验通过",
                    description: `已接收 6 位确认码 ${val}。`,
                  })
                }
              />

              <div className="space-y-3 border-t border-surface-2 pt-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-ink-2">
                    设计资源附件
                  </span>
                  <PillButton
                    variant="secondary"
                    size="sm"
                    onClick={handleAddSampleFile}
                  >
                    添加示例附件
                  </PillButton>
                </div>
                <SculptedFileDropzone
                  files={files}
                  onChange={setFiles}
                  maxFiles={5}
                />
              </div>
            </div>
          </section>
        )}

        {show("forms") && (
          <section className="forma-panel-in grid grid-cols-1 gap-5 md:grid-cols-12">
            <div className="flex flex-col justify-between gap-6 rounded-card-xl bg-surface p-7 transition-colors duration-350 ease-atelier md:col-span-6">
              <div>
                <span className="font-mono text-[10px] tracking-widest text-ink-3 uppercase">
                  Dual Range &amp; Numeric Stepper
                </span>
                <h2 className="mt-1 text-lg font-semibold tracking-tight">
                  区间滑块与数值步进
                </h2>
              </div>

              <FlatRangeSlider
                label="吞吐量阈值区间"
                min={0}
                max={100}
                step={1}
                minGap={5}
                value={rangeValue}
                onChange={setRangeValue}
                formatValue={(n) => `${n}%`}
                presets={RANGE_PRESETS}
              />

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <SculptedNumberInput
                  label="并发上限"
                  value={concurrency}
                  onChange={setConcurrency}
                  min={1}
                  max={64}
                  step={1}
                  unit="req"
                  hint="支持 ↑/↓ 与 Shift×10"
                />
                <SculptedNumberInput
                  label="超时阈值"
                  value={timeoutMs}
                  onChange={setTimeoutMs}
                  min={100}
                  max={5000}
                  step={50}
                  unit="ms"
                  hint="范围 100 – 5000 ms"
                />
              </div>
            </div>

            <div className="flex flex-col justify-between gap-6 rounded-card-xl bg-surface p-7 transition-colors duration-350 ease-atelier md:col-span-6">
              <div>
                <span className="font-mono text-[10px] tracking-widest text-ink-3 uppercase">
                  Multi-Select Capsules
                </span>
                <h2 className="mt-1 text-lg font-semibold tracking-tight">
                  多选胶囊构建目标
                </h2>
                <p className="mt-1 text-xs text-ink-2">
                  勾选产物后实时更新下方发布摘要，勾选图标带描边绘制动效。
                </p>
              </div>

              <CapsuleToggleGroup
                label="构建产物"
                options={BUILD_TARGET_OPTIONS}
                values={buildTargets}
                onChange={setBuildTargets}
                showSelectAll
              />

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-bg px-4 py-3 text-xs">
                <span className="text-ink-2">
                  已启用{" "}
                  <strong className="font-semibold text-ink tabular-nums">
                    {buildTargets.length}
                  </strong>{" "}
                  / {BUILD_TARGET_OPTIONS.length} 项输出
                </span>
                <PillButton
                  variant="secondary"
                  size="sm"
                  disabled={buildTargets.length === 0}
                  onClick={() =>
                    push({
                      tone: "ok",
                      title: `已提交 ${buildTargets.length} 项构建产物`,
                      description: buildTargets.join(" · "),
                    })
                  }
                >
                  生成产物清单
                </PillButton>
              </div>
            </div>
          </section>
        )}

        {show("forms") && (
          <section className="forma-panel-in grid grid-cols-1 gap-5 md:grid-cols-12">
            <div className="md:col-span-6">
              <SculptedDateRange
                eyebrow="DATE RANGE PICKER"
                title="迭代周期选择"
                value={dateRange}
                onChange={setDateRange}
                initialMonth="2026-12"
              />
            </div>
            <div className="md:col-span-6">
              <FlatMentionInput
                eyebrow="COMPOSER · @ / #"
                title="协作动态输入框"
                mentions={MENTION_CANDIDATES}
                tags={MENTION_TAGS}
                onSubmit={(content) =>
                  push({
                    tone: "ok",
                    title: "已发布协作动态",
                    description:
                      content.length > 44
                        ? `${content.slice(0, 44)}…`
                        : content,
                  })
                }
              />
            </div>
          </section>
        )}

        {show("forms") && (
          <section className="forma-panel-in grid grid-cols-1 gap-5 md:grid-cols-12">
            <div className="flex flex-col justify-between gap-5 rounded-card-xl bg-surface p-7 transition-colors duration-350 ease-atelier md:col-span-6">
              <div>
                <span className="font-mono text-[10px] tracking-widest text-ink-3 uppercase">
                  Standard Form Inputs
                </span>
                <h2 className="mt-1 text-lg font-semibold tracking-tight">
                  多行文本域与密码强度输入
                </h2>
              </div>

              <FlatTextarea
                label="项目说明"
                value={bioText}
                onChange={setBioText}
                maxLength={140}
                hint="输入多行内容将自动增高"
              />

              <FlatPasswordInput
                label="发布密钥"
                value={secretPwd}
                onChange={setSecretPwd}
                hint="建议包含大小写字母、数字与符号"
              />
            </div>

            <div className="flex flex-col justify-between gap-5 rounded-card-xl bg-surface p-7 transition-colors duration-350 ease-atelier md:col-span-6">
              <div>
                <span className="font-mono text-[10px] tracking-widest text-ink-3 uppercase">
                  Multi-Select · Time · Color
                </span>
                <h2 className="mt-1 text-lg font-semibold tracking-tight">
                  多选下拉、选时与取色器
                </h2>
              </div>

              <FlatMultiSelect
                label="参与模块"
                options={MULTI_ROLE_OPTIONS}
                values={multiRoles}
                onChange={setMultiRoles}
                maxSelected={4}
              />

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FlatTimePicker
                  label="定时发布"
                  value={deployTime}
                  onChange={setDeployTime}
                />
                <FlatColorPicker
                  label="品牌强调色"
                  value={brandHex}
                  onChange={setBrandHex}
                />
              </div>
            </div>
          </section>
        )}

        {show("forms") && (
          <FlatTransfer
            eyebrow="PERMISSION TRANSFER"
            title="双栏权限穿梭分配"
            items={TRANSFER_ITEMS}
            targetIds={assignedIds}
            onChange={(next) => {
              setAssignedIds(next);
              push({
                tone: "accent",
                title: `已分配 ${next.length} 项权限`,
              });
            }}
          />
        )}

        {show("data") && (
          <section className="forma-panel-in grid grid-cols-1 gap-5 md:grid-cols-12">
            <div className="rounded-card-xl bg-surface p-7 transition-colors duration-350 ease-atelier md:col-span-6">
              <SculptedCalendarStrip
                defaultDate={CALENDAR_BASE_DATE}
                events={CALENDAR_EVENTS}
              />
            </div>

            <div className="flex flex-col gap-6 rounded-card-xl bg-surface p-7 transition-colors duration-350 ease-atelier md:col-span-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="font-mono text-[10px] tracking-widest text-ink-3 uppercase">
                    Presence &amp; Timeline
                  </span>
                  <h2 className="mt-1 text-lg font-semibold tracking-tight">
                    在线协作者与迭代时间轴
                  </h2>
                </div>

                <SculptedAvatarStack items={TEAM_MEMBERS} size="md" max={4} />
              </div>

              <div className="flex-1 border-t border-surface-2 pt-5">
                <SculptedTimeline entries={TIMELINE_ENTRIES} />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-surface-2 pt-4">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge tone="ok" dot>
                    在线 3
                  </StatusBadge>
                  <StatusBadge tone="warn" dot>
                    离开 1
                  </StatusBadge>
                  <StatusBadge tone="danger" dot>
                    忙碌 1
                  </StatusBadge>
                </div>
                <span className="font-mono text-[11px] text-ink-3 tabular-nums">
                  共 6 位成员
                </span>
              </div>
            </div>
          </section>
        )}

        {show("data") && (
          <FlatFilterBar
            eyebrow="FACETED FILTER BAR"
            title="边缘节点多维筛选"
            searchValue={filterSearch}
            onSearchChange={setFilterSearch}
            facets={FILTER_FACETS}
            selected={filterFacets}
            onSelectFacet={(facetId, val) =>
              setFilterFacets((prev) => ({ ...prev, [facetId]: val }))
            }
            onReset={() => {
              setFilterSearch("");
              setFilterFacets({ region: "all", status: "all", tier: "all" });
            }}
            resultCount={filteredEdgeNodes.length}
            totalCount={EDGE_NODES.length}
          >
            {filteredEdgeNodes.length === 0 ? (
              <div className="rounded-2xl bg-bg py-8 text-center text-xs text-ink-3">
                没有匹配的节点，请尝试清空搜索词或重置筛选条件。
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {filteredEdgeNodes.map((node) => (
                  <div
                    key={node.id}
                    className="flex items-center justify-between gap-2 rounded-2xl bg-bg px-4 py-3 text-xs transition-colors duration-350 ease-atelier"
                  >
                    <div className="min-w-0">
                      <div className="truncate font-mono font-semibold text-ink">
                        {node.name}
                      </div>
                      <div className="mt-0.5 text-[11px] text-ink-3 uppercase">
                        {node.region} · {node.tier}
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <span className="font-mono text-[11px] text-ink-2 tabular-nums">
                        {node.latency}
                      </span>
                      <StatusBadge
                        tone={
                          node.status === "ok"
                            ? "ok"
                            : node.status === "warn"
                              ? "warn"
                              : "neutral"
                        }
                        dot
                        size="sm"
                      >
                        {node.status === "ok"
                          ? "正常"
                          : node.status === "warn"
                            ? "偏高"
                            : "待机"}
                      </StatusBadge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </FlatFilterBar>
        )}

        {show("data") && (
          <section className="forma-panel-in grid grid-cols-1 gap-5 md:grid-cols-12">
            <div className="flex flex-col justify-between gap-5 md:col-span-5">
              <FlatDescriptionList
                eyebrow="RELEASE METADATA"
                title="发行规格详情"
                columns={2}
                items={[
                  { label: "版本号", value: "v2.8.0", mono: true },
                  { label: "组件总数", value: "109 个", mono: true },
                  { label: "样式引擎", value: "Tailwind v4" },
                  { label: "阴影层级", value: "0px Flat", mono: true },
                  { label: "授权协议", value: "MIT · 零第三方依赖", span: 2 },
                ]}
              />

              <div className="space-y-4 rounded-card-xl bg-surface p-7 transition-colors duration-350 ease-atelier">
                <div>
                  <span className="font-mono text-[10px] tracking-widest text-ink-3 uppercase">
                    Linear Progress
                  </span>
                  <h3 className="mt-1 text-lg font-semibold tracking-tight text-ink">
                    标准线性进度条
                  </h3>
                </div>
                <FlatProgressBar label="资源构建" value={targetPct} tone="accent" />
                <FlatProgressBar label="无障碍通过率" value={98} tone="ok" />
                <FlatProgressBar label="后台同步中…" indeterminate tone="neutral" />
              </div>
            </div>

            <div className="md:col-span-7">
              <FlatImageLightbox
                eyebrow="MEDIA LIGHTBOX"
                title="原生 Dialog 画廊灯箱"
                items={LIGHTBOX_ITEMS}
              />
            </div>
          </section>
        )}

        {show("data") && (
          <section
            id="component-catalog"
            className="forma-panel-in scroll-mt-24 space-y-5 rounded-card-xl bg-surface p-7 transition-colors duration-350 ease-atelier"
          >
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="font-mono text-[10px] tracking-widest text-ink-3 uppercase">
                  Cross-Page Sortable Data Table
                </span>
                <h2 className="mt-1 text-lg font-semibold tracking-tight">
                  组件资产清单
                </h2>
              </div>

              <div className="w-full sm:w-64">
                <FlatInput
                  shape="pill"
                  clearable
                  value={tableQuery}
                  onChange={(e) => {
                    setTableQuery(e.target.value);
                    setTablePage(1);
                  }}
                  onClear={() => {
                    setTableQuery("");
                    setTablePage(1);
                  }}
                  placeholder="筛选组件名或分类…"
                />
              </div>
            </div>

            {selectedRows.length > 0 && (
              <div className="forma-pop-in flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-bg px-4 py-2.5">
                <span className="text-[13px] font-semibold text-ink tabular-nums">
                  已选中 {selectedRows.length} 个组件
                </span>
                <div className="flex items-center gap-2">
                  <PillButton
                    variant="primary"
                    size="sm"
                    onClick={() =>
                      push({
                        tone: "ok",
                        title: `已导出 ${selectedRows.length} 项配置`,
                        description: selectedRows.slice(0, 3).join(", "),
                      })
                    }
                  >
                    导出选中
                  </PillButton>
                  <PillButton
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelectedRows([])}
                  >
                    清空
                  </PillButton>
                </div>
              </div>
            )}

            <FlatDataTable<ComponentRow>
              ariaLabel="Forma 组件资产清单"
              columns={tableColumns}
              rows={filteredTableRows}
              defaultSortKey="lines"
              defaultSortDir="desc"
              pageSize={5}
              page={tablePage}
              onPageChange={setTablePage}
              selectable
              selectedIds={selectedRows}
              onSelectedIdsChange={setSelectedRows}
              emptyText="没有找到匹配的组件，试试清空筛选条件。"
            />
          </section>
        )}

        {(show("forms") || show("overlays")) && (
          <section className="forma-panel-in grid grid-cols-1 gap-5 md:grid-cols-12">
            <div className="flex flex-col justify-between gap-6 rounded-card-xl bg-surface p-7 transition-colors duration-350 ease-atelier md:col-span-7">
              <div>
                <span className="font-mono text-[10px] tracking-widest text-ink-3 uppercase">
                  Controls &amp; Feedback
                </span>
                <h2 className="mt-1 text-lg font-semibold tracking-tight">
                  基础交互控件
                </h2>
              </div>

              <div className="space-y-4">
                <FlatInput
                  shape="pill"
                  clearable
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onClear={() => setSearchQuery("")}
                  placeholder="搜索组件或设计令牌，例如 LiquidBridge"
                  hint={
                    searchQuery
                      ? `当前筛选关键词：「${searchQuery}」`
                      : "支持一键清空、错误提示与无边框聚焦环"
                  }
                  leadingIcon={
                    <svg
                      width="15"
                      height="15"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <circle cx="11" cy="11" r="7" />
                      <path d="M20 20l-3.5-3.5" />
                    </svg>
                  }
                />

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl bg-bg px-4 py-3">
                    <SculptedSwitch
                      checked={toastOnVerify}
                      onChange={setToastOnVerify}
                      label="核销时弹出提示"
                      description="联动下方票据卡"
                    />
                  </div>
                  <div className="rounded-2xl bg-bg px-4 py-3">
                    <SculptedSwitch
                      checked={unifiedBridge}
                      onChange={setUnifiedBridge}
                      label="液态双卡同色"
                      description="切换双色/同色桥接"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-3 border-t border-surface-2 pt-5">
                <div className="flex flex-wrap items-center gap-2">
                  <PillButton
                    variant="primary"
                    size="sm"
                    loading={syncing}
                    onClick={handleSimulateSync}
                  >
                    {syncing ? "同步中" : "同步令牌"}
                  </PillButton>
                  <PillButton
                    variant="secondary"
                    size="sm"
                    onClick={() =>
                      push({
                        tone: "neutral",
                        title: "已复制当前主题变量",
                        description: `${palette.bg} / ${palette.accent}`,
                      })
                    }
                  >
                    复制色值
                  </PillButton>
                  <PillButton
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      push({
                        tone: "warn",
                        title: "存在未保存的草稿",
                        description: "点击右侧按钮可模拟忽略或保存。",
                      })
                    }
                  >
                    警告提示
                  </PillButton>
                  <PillButton
                    variant="danger"
                    size="sm"
                    onClick={() => setConfirmOpen(true)}
                  >
                    危险操作
                  </PillButton>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge tone="ok" dot>
                    运行正常
                  </StatusBadge>
                  <StatusBadge tone="warn" dot>
                    待校验
                  </StatusBadge>
                  <StatusBadge tone="danger" dot>
                    异常
                  </StatusBadge>
                  <StatusBadge tone="accent" dot>
                    主状态
                  </StatusBadge>
                  <StatusBadge tone="neutral">草稿</StatusBadge>
                </div>
              </div>
            </div>

            <div className="flex flex-col justify-between gap-6 rounded-card-xl bg-surface p-7 transition-colors duration-350 ease-atelier md:col-span-5">
              <div>
                <span className="font-mono text-[10px] tracking-widest text-ink-3 uppercase">
                  Sculpted Stepper
                </span>
                <h2 className="mt-1 text-lg font-semibold tracking-tight">
                  发布流水线
                </h2>
                <p className="mt-1 text-xs text-ink-2">
                  点击任意节点可快速跳转当前阶段。
                </p>
              </div>

              <SculptedStepper
                orientation="vertical"
                steps={RELEASE_STEPS}
                activeIndex={stepIndex}
                onStepClick={setStepIndex}
              />

              <div className="flex items-center justify-between gap-2 border-t border-surface-2 pt-4">
                <PillButton
                  variant="secondary"
                  size="sm"
                  disabled={stepIndex === 0}
                  onClick={() => setStepIndex((prev) => Math.max(prev - 1, 0))}
                >
                  上一步
                </PillButton>
                <PillButton variant="primary" size="sm" onClick={handleNextStep}>
                  {stepIndex === RELEASE_STEPS.length - 1 ? "完成发布" : "下一步"}
                </PillButton>
              </div>
            </div>
          </section>
        )}

        {show("forms") && (
          <section className="forma-panel-in">
            <WaveformBar
              title="系统提示音预览 · Glacier Pulse"
              subtitle="Flat Ambient Loop"
              durationLabel="01:24"
            />
          </section>
        )}

        {show("sculpted") && (
          <section className="forma-panel-in">
            <TicketPassCard
              tag="Event Pass"
              badge="Hall B · Seat 14A"
              title="极简与异形：数字界面雕塑展"
              subtitle="2026.12.28 · 19:30 – 21:30 · 点击卡片或按钮核销"
              code="NO. 0419"
              onToggle={(checked) => {
                if (!toastOnVerify) return;
                push({
                  tone: checked ? "ok" : "neutral",
                  title: checked ? "票据已核销" : "已取消核销",
                  description: "NO. 0419 · 极简与异形：数字界面雕塑展",
                });
              }}
            />
          </section>
        )}

        {show("sculpted") && (
          <section
            id="illustration-pack"
            className="forma-panel-in rounded-card-xl bg-surface p-6 transition-colors duration-350 ease-atelier sm:p-8"
          >
            <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="font-mono text-[10px] tracking-widest text-ink-3 uppercase">
                  FormaIllustration · 12 Isometric Scenes
                </span>
                <h2 className="mt-1 text-xl font-semibold tracking-tight text-ink">
                  等轴测纯扁平插画库
                </h2>
                <p className="mt-1 text-xs text-ink-2">
                  30° 统一等轴测投影、零渐变纯色矢量，自动跟随 Glacier / Mono 浅深 4 套配色与语义色切换。
                </p>
              </div>
              <SegmentedControl<FormaIllustrationTone>
                ariaLabel="插画语义色"
                size="sm"
                value={illusTone}
                onChange={setIllusTone}
                options={[
                  { value: "accent", label: "主色" },
                  { value: "ok", label: "成功" },
                  { value: "warn", label: "警示" },
                  { value: "danger", label: "危险" },
                  { value: "ink", label: "墨色" },
                ]}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {FORMA_ILLUSTRATION_CATALOG.map((item) => (
                <button
                  key={item.name}
                  type="button"
                  onClick={() => {
                    const snippet = `<FormaIllustration name="${item.name}" tone="${illusTone}" />`;
                    navigator.clipboard?.writeText(snippet).catch(() => {});
                    push({
                      tone: "accent",
                      title: `已复制 ${item.title}`,
                      description: snippet,
                    });
                  }}
                  className="group flex cursor-pointer flex-col justify-between rounded-[24px] bg-bg p-5 text-left transition-colors duration-300 ease-atelier hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <div className="mb-4 flex h-32 items-center justify-center rounded-[18px] bg-surface p-3">
                    <FormaIllustration
                      name={item.name}
                      tone={illusTone}
                      size="md"
                      className="max-h-24 w-auto"
                    />
                  </div>
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-ink">
                        {item.title}
                      </span>
                      <span className="rounded-full bg-surface px-2 py-0.5 font-mono text-[10px] text-ink-3">
                        {item.category}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-ink-2">
                      {item.description}
                    </p>
                    <p className="mt-2 font-mono text-[10px] text-ink-3 group-hover:text-accent">
                      {item.name} · 点击复制 JSX
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}

        {show("sculpted") && (
          <section className="forma-panel-in">
            <SculptedAccordion
              defaultOpenId="faq-1"
              items={[
                {
                  id: "faq-1",
                  title: "为什么顶部通知胶囊在 4 套主题下都保持清晰分离？",
                  meta: "Tokens",
                  content:
                    "新增独立的 --toast-bg / --toast-fg / --toast-border 语义令牌：浅色模式下采用纯白底面配冰川/中性细描边与 3px 画布色隔离环（ring-bg），深色模式下采用更明亮的抬升石板/石墨表层，零阴影零模糊即可与顶部粘性导航栏清晰分层。",
                },
                {
                  id: "faq-2",
                  title: "FlatDataTable 的跨页排序是如何实现的？",
                  meta: "Data",
                  content:
                    "直接向 FlatDataTable 传入 pageSize 后，组件内部会先基于全量 rows 执行 Intl.Collator 自然排序，再按当前页切片展示，并在切换排序方向时自动回到第 1 页。",
                },
                {
                  id: "faq-3",
                  title: "FlatConfirmDialog 为什么将默认焦点放在取消按钮？",
                  meta: "Accessibility",
                  content:
                    "对于 danger 类破坏性操作，将初始焦点置于安全的「取消」按钮并设为 closedby=\"closerequest\"，可避免用户误按 Enter 或误点遮罩导致数据丢失。",
                },
                {
                  id: "faq-4",
                  title: "LiquidBridgeCard 与 TriBridgeCluster 的同心嵌套如何做到齐整？",
                  meta: "Geometry",
                  content:
                    "外层统一采用 rounded-card-xl（34px）纯白壳体与 8px 均等内边距，内嵌双舱/三舱严格遵循 R_in = 34 - 8 = 26px 同心圆角推导，彻底消除拼接中缝且移动端自然折叠。",
                },
              ]}
            />
          </section>
        )}
      </div>

      <FlatConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={executeResetDemo}
        tone="danger"
        title="确认重置所有演示状态？"
        description="这将恢复默认主题（冰川银蓝 / 浅色）、滑块、通知已读状态及已上传的示例附件。"
        confirmLabel="确认执行"
        cancelLabel="保留现状"
      />

      <FlatDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="通知中心"
        subtitle={
          unreadCount > 0
            ? `你有 ${unreadCount} 条未读更新`
            : "所有动态均已处理"
        }
        footer={
          <PillButton variant="secondary" size="sm" onClick={() => setDrawerOpen(false)}>
            关闭
          </PillButton>
        }
      >
        <SculptedNotificationCenter
          items={notifications}
          onToggleRead={(id) =>
            setNotifications((prev) =>
              prev.map((item) =>
                item.id === id ? { ...item, read: !item.read } : item
              )
            )
          }
          onRemove={(id) =>
            setNotifications((prev) => prev.filter((item) => item.id !== id))
          }
          onMarkAllRead={() =>
            setNotifications((prev) => prev.map((item) => ({ ...item, read: true })))
          }
        />
      </FlatDrawer>

      <FlatCommandPalette
        open={commandOpen}
        onOpen={() => setCommandOpen(true)}
        onClose={() => setCommandOpen(false)}
        commands={commandItems}
      />

      <FlatSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title="新建迭代任务"
        description="基于原生 dialog 的无边框扁平底部抽屉，支持 Escape 或点击遮罩关闭。"
        footer={
          <>
            <PillButton variant="secondary" onClick={() => setSheetOpen(false)}>
              取消
            </PillButton>
            <PillButton variant="primary" onClick={handleCreateTask}>
              确认创建
            </PillButton>
          </>
        }
      >
        <FlatInput
          label="任务名称"
          placeholder="例如：优化移动端凹槽圆角比例"
          value={taskName}
          onChange={(e) => {
            setTaskName(e.target.value);
            if (taskError) setTaskError(undefined);
          }}
          error={taskError}
          autoFocus
        />
        <FlatInput
          label="所属模块"
          placeholder="Design System / Components"
          value={taskModule}
          onChange={(e) => setTaskModule(e.target.value)}
          hint="留空则默认归入设计系统核心模块"
        />
      </FlatSheet>

      <FlatModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="通用居中弹窗（FlatModal）"
        description="基于原生 dialog 顶层渲染，适合承载配置表单与复杂交互。"
        footer={
          <>
            <PillButton
              variant="secondary"
              size="sm"
              onClick={() => setModalOpen(false)}
            >
              取消
            </PillButton>
            <PillButton
              variant="primary"
              size="sm"
              onClick={() => {
                setModalOpen(false);
                push({
                  tone: "ok",
                  title: "弹窗配置已保存",
                  description: `品牌色 ${brandHex} · 定时 ${deployTime}`,
                });
              }}
            >
              保存配置
            </PillButton>
          </>
        }
      >
        <div className="space-y-3 text-xs leading-relaxed text-ink-2">
          <p>
            当前已选定时发布 <strong className="font-mono text-ink">{deployTime}</strong>，品牌色{" "}
            <strong className="font-mono text-ink">{brandHex}</strong>，已分配权限{" "}
            <strong className="font-mono text-ink">{assignedIds.length}</strong> 项。
          </p>
          <FlatProgressBar label="配置完整度" value={92} tone="ok" size="sm" />
        </div>
      </FlatModal>

      <FlatBackToTop />
      <FlatToastViewport toasts={toasts} onDismiss={dismiss} />
    </div>
  );
}
