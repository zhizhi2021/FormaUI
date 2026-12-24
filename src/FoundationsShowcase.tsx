import { useState } from "react";
import {
  FlatCard,
  FlatDrawer,
  FlatInput,
  FlatModal,
  FlatSelect,
  FlatSheet,
  FlatTextarea,
  FormaGrid,
  FormaHeading,
  FormaLoader,
  FormaLoadingOverlay,
  FormaSection,
  FormaSplit,
  FormaStack,
  FormaText,
  PillButton,
  SegmentedControl,
  StatusBadge,
  type FormaLoaderTone,
  type FormaSplitRatio,
} from "./components/forma";

export interface FoundationsShowcaseProps {
  onNotify?: (title: string) => void;
}

const COLOR_TOKENS = [
  { name: "Canvas", token: "--bg", bgClass: "bg-bg border border-surface-3" },
  { name: "Surface", token: "--surface", bgClass: "bg-surface border border-surface-3" },
  { name: "Surface 2", token: "--surface-2", bgClass: "bg-surface-2" },
  { name: "Surface 3", token: "--surface-3", bgClass: "bg-surface-3" },
  { name: "Accent", token: "--accent", bgClass: "bg-accent" },
  { name: "Success", token: "--ok", bgClass: "bg-ok" },
  { name: "Warning", token: "--warn", bgClass: "bg-warn" },
  { name: "Danger", token: "--danger", bgClass: "bg-danger" },
];

const ROLE_OPTIONS = [
  { value: "design", label: "设计系统规范", description: "Tokens · 字体 · 布局" },
  { value: "frontend", label: "前端组件库", description: "React 19 · Tailwind v4" },
  { value: "product", label: "产品交互原型", description: "0px 扁平 · 同心圆角" },
];

export function FoundationsShowcase({ onNotify }: FoundationsShowcaseProps) {
  const [inputVal, setInputVal] = useState("Forma Glacier & Mono");
  const [selectVal, setSelectVal] = useState("design");
  const [notesVal, setNotesVal] = useState("");
  const [splitRatio, setSplitRatio] = useState<FormaSplitRatio>("2:1");
  const [gridCols, setGridCols] = useState<"2" | "3" | "4">("3");
  const [loadingBtn, setLoadingBtn] = useState(false);
  const [loaderTone, setLoaderTone] = useState<FormaLoaderTone>("accent");
  const [cardLoading, setCardLoading] = useState(false);
  const [demoOverlay, setDemoOverlay] = useState<
    "right" | "left" | "sheet" | "modal" | null
  >(null);

  const handleTestLoading = () => {
    setLoadingBtn(true);
    window.setTimeout(() => {
      setLoadingBtn(false);
      onNotify?.("按钮提交演示完成");
    }, 900);
  };

  return (
    <div id="foundations-spec" className="forma-panel-in space-y-6">
      <FormaSection
        eyebrow="Foundations & Base Primitives"
        title="设计系统基础规范与原子组件"
        description="覆盖色彩与同心圆角令牌、标题与文字层级（FormaHeading / FormaText）、按钮矩阵（PillButton）、基础表单（FlatInput / FlatSelect / FlatTextarea）、基础卡片（FlatCard）与响应式分栏布局（FormaStack / FormaGrid / FormaSplit / FormaSection）。"
        action={
          <StatusBadge tone="accent" size="md">
            109 Components · 0px Flat
          </StatusBadge>
        }
      >
        {/* 1. Color Tokens & Concentric Radius */}
        <FormaSplit
          ratio="2:1"
          left={
            <FlatCard
              eyebrow="01 / Color Tokens"
              title="语义色板（自动适配 4 套主题）"
              description="全站禁止硬编码十六进制色值，所有层级仅通过纯色块对比区分。"
            >
              <FormaGrid cols={4} gap="sm">
                {COLOR_TOKENS.map((item) => (
                  <div
                    key={item.token}
                    className="rounded-[18px] bg-bg p-3 transition-colors duration-300 ease-atelier"
                  >
                    <div className={`h-10 w-full rounded-[12px] ${item.bgClass}`} />
                    <div className="mt-2.5 flex items-baseline justify-between gap-1">
                      <FormaText as="span" variant="caption" tone="ink" className="font-semibold">
                        {item.name}
                      </FormaText>
                      <FormaText as="span" variant="eyebrow" tone="ink-3">
                        {item.token}
                      </FormaText>
                    </div>
                  </div>
                ))}
              </FormaGrid>
            </FlatCard>
          }
          right={
            <FlatCard
              eyebrow="02 / Concentric Geometry"
              title="同心圆角推导"
              description="R_out = R_in + gap，杜绝嵌套厚薄不一。"
              className="h-full"
            >
              <div className="rounded-card-xl bg-bg p-2">
                <div className="rounded-[26px] bg-surface-2 p-2">
                  <div className="rounded-[18px] bg-surface p-4">
                    <FormaStack gap="xs">
                      <FormaText variant="eyebrow">Outer · 34px (rounded-card-xl)</FormaText>
                      <FormaText variant="mono" tone="ink">
                        Inner · 26px (gap 8px) → 18px (gap 8px)
                      </FormaText>
                      <div className="pt-1">
                        <span className="inline-flex rounded-full bg-accent px-3 py-1 font-mono text-[10px] font-semibold text-accent-fg">
                          Pill · 9999px
                        </span>
                      </div>
                    </FormaStack>
                  </div>
                </div>
              </div>
            </FlatCard>
          }
        />

        {/* 2. Typography Scale */}
        <FlatCard
          eyebrow="03 / Typography · FormaHeading & FormaText"
          title="标题与文字层级规范"
          description="统一字重、字距与等宽数字（tabular-nums），确保后台与数据看板对齐工整。"
        >
          <FormaSplit
            ratio="1:1"
            left={
              <FormaStack gap="sm" className="rounded-[22px] bg-bg p-5">
                <div className="flex items-baseline justify-between gap-3 border-b border-surface-2 pb-3">
                  <FormaHeading level="display" as="h2">
                    Display 展示大标
                  </FormaHeading>
                  <FormaText variant="mono" tone="ink-3">
                    30 / 48px
                  </FormaText>
                </div>
                <div className="flex items-baseline justify-between gap-3 border-b border-surface-2 pb-3">
                  <FormaHeading level="h1" as="h2">
                    H1 页面主标题
                  </FormaHeading>
                  <FormaText variant="mono" tone="ink-3">
                    24 / 30px
                  </FormaText>
                </div>
                <div className="flex items-baseline justify-between gap-3 border-b border-surface-2 pb-3">
                  <FormaHeading level="h2" as="h3">
                    H2 区块标题
                  </FormaHeading>
                  <FormaText variant="mono" tone="ink-3">
                    20 / 24px
                  </FormaText>
                </div>
                <div className="flex items-baseline justify-between gap-3 border-b border-surface-2 pb-3">
                  <FormaHeading level="h3" as="h4">
                    H3 卡片标题
                  </FormaHeading>
                  <FormaText variant="mono" tone="ink-3">
                    18px
                  </FormaText>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <FormaHeading level="h4" as="h5">
                    H4 子项标题
                  </FormaHeading>
                  <FormaText variant="mono" tone="ink-3">
                    16px
                  </FormaText>
                </div>
              </FormaStack>
            }
            right={
              <FormaStack gap="sm" className="rounded-[22px] bg-bg p-5">
                <div>
                  <FormaText variant="eyebrow">EYEBROW · 10PX MONO UPPERCASE</FormaText>
                  <FormaText variant="lead" tone="ink" className="mt-1.5">
                    Lead 导语正文（16px）：用于首屏概览或关键引导说明。
                  </FormaText>
                </div>
                <FormaText variant="body">
                  Body 标准正文（14px）：用于大多数段落、说明文案与对话框内容，行高 1.625 保持透气感。
                </FormaText>
                <FormaText variant="sm">
                  Small 辅助文案（12px）：用于表单提示、表格次要列与卡片描述。
                </FormaText>
                <FormaStack direction="horizontal" gap="sm" wrap align="center" className="pt-1">
                  <FormaText variant="caption">Caption 注解 11px</FormaText>
                  <FormaText variant="mono" tabular tone="accent">
                    ¥ 1,286,420.00
                  </FormaText>
                  <FormaText variant="code">rounded-card-xl</FormaText>
                  <FormaText as="span" variant="sm" tone="ok">
                    成功语义色
                  </FormaText>
                  <FormaText as="span" variant="sm" tone="warn">
                    警示语义色
                  </FormaText>
                  <FormaText as="span" variant="sm" tone="danger">
                    危险语义色
                  </FormaText>
                </FormaStack>
              </FormaStack>
            }
          />
        </FlatCard>

        {/* 3. Button Matrix & Form Primitives */}
        <FormaSplit
          ratio="1:1"
          left={
            <FlatCard
              eyebrow="04 / Buttons · PillButton"
              title="按钮变体、尺寸与交互态"
              description="全胶囊圆角（9999px），4 种语义变体 × 3 种尺寸 × 加载/禁用态。"
              className="h-full"
            >
              <FormaStack gap="md">
                <div className="space-y-2">
                  <FormaText variant="eyebrow">Variants</FormaText>
                  <FormaStack direction="horizontal" gap="xs" wrap align="center">
                    <PillButton variant="primary" onClick={() => onNotify?.("Primary 主按钮点击")}>
                      主按钮 Primary
                    </PillButton>
                    <PillButton variant="secondary" onClick={() => onNotify?.("Secondary 次按钮点击")}>
                      次按钮 Secondary
                    </PillButton>
                    <PillButton variant="ghost" onClick={() => onNotify?.("Ghost 幽灵按钮点击")}>
                      幽灵 Ghost
                    </PillButton>
                    <PillButton variant="danger" onClick={() => onNotify?.("Danger 危险按钮点击")}>
                      危险 Danger
                    </PillButton>
                  </FormaStack>
                </div>

                <div className="space-y-2">
                  <FormaText variant="eyebrow">Sizes &amp; States</FormaText>
                  <FormaStack direction="horizontal" gap="xs" wrap align="center">
                    <PillButton size="sm" variant="primary">
                      Small · 32px
                    </PillButton>
                    <PillButton size="md" variant="secondary">
                      Medium · 40px
                    </PillButton>
                    <PillButton size="lg" variant="primary">
                      Large · 48px
                    </PillButton>
                  </FormaStack>
                  <FormaStack direction="horizontal" gap="xs" wrap align="center" className="pt-1">
                    <PillButton
                      size="sm"
                      variant="primary"
                      loading={loadingBtn}
                      onClick={handleTestLoading}
                    >
                      {loadingBtn ? "提交中…" : "点击测试 Loading"}
                    </PillButton>
                    <PillButton size="sm" variant="secondary" disabled>
                      禁用状态 Disabled
                    </PillButton>
                  </FormaStack>
                </div>
              </FormaStack>
            </FlatCard>
          }
          right={
            <FlatCard
              eyebrow="05 / Inputs & Select · FlatInput / FlatSelect / FlatTextarea"
              title="基础表单原子规范"
              description="统一胶囊/大圆角容器、清晰聚焦环与内联错误反馈。"
              className="h-full"
            >
              <FormaStack gap="sm">
                <FormaGrid cols={2} gap="sm">
                  <FlatInput
                    label="标准输入框"
                    value={inputVal}
                    onChange={(e) => setInputVal(e.target.value)}
                    hint="支持受控值与实时校验"
                  />
                  <FlatSelect
                    label="标准下拉选择器"
                    value={selectVal}
                    onChange={setSelectVal}
                    options={ROLE_OPTIONS}
                  />
                </FormaGrid>
                <FormaGrid cols={2} gap="sm">
                  <FlatInput
                    label="错误校验态"
                    value="invalid@"
                    readOnly
                    error="请输入完整的企业邮箱地址"
                  />
                  <FlatInput
                    label="禁用只读态"
                    value="FORMA-PROD-01"
                    disabled
                  />
                </FormaGrid>
                <FlatTextarea
                  label="多行文本域"
                  rows={2}
                  maxLength={120}
                  showCount
                  placeholder="输入设计规范备注…"
                  value={notesVal}
                  onChange={setNotesVal}
                />
              </FormaStack>
            </FlatCard>
          }
        />

        {/* 4. Base Card Variants */}
        <FlatCard
          eyebrow="06 / Base Cards · FlatCard"
          title="基础卡片 4 种纯扁平变体"
          description="零阴影，通过画布与表层明度对比区分层级，内置 eyebrow / title / action / footer 插槽。"
        >
          <FormaGrid cols={4} gap="sm">
            <FlatCard
              variant="surface"
              radius="lg"
              padding="sm"
              className="border border-surface-2"
              eyebrow="Surface"
              title="默认卡片"
              description="最常用的内容承载容器，搭配画布 bg-bg 形成清晰分层。"
              footer={<FormaText variant="caption">bg-surface · 28px</FormaText>}
            />
            <FlatCard
              variant="muted"
              radius="lg"
              padding="sm"
              eyebrow="Muted"
              title="次级底托"
              description="用于卡片内部嵌套分组、弱化次要信息区或统计托盘。"
              footer={<FormaText variant="caption">bg-surface-2 · 28px</FormaText>}
            />
            <FlatCard
              variant="accent"
              radius="lg"
              padding="sm"
              eyebrow="Accent"
              title="强调焦点卡"
              description="用于核心 KPI、选中套餐或关键行动召唤模块。"
              footer={<span className="font-mono text-[11px] opacity-80">bg-accent · 28px</span>}
            />
            <FlatCard
              variant="outlined"
              radius="lg"
              padding="sm"
              eyebrow="Outlined"
              title="细框辅助卡"
              description="适用于说明文档、空状态外框或低权重对比区。"
              footer={<FormaText variant="caption">border-surface-3</FormaText>}
            />
          </FormaGrid>
        </FlatCard>

        {/* 5. Layout & Split Primitives */}
        <FlatCard
          eyebrow="07 / Layout · FormaStack / FormaGrid / FormaSplit / FormaSection"
          title="分栏与响应式网格布局规范"
          description="所有布局原语默认内置 min-w-0 防溢出保护，移动端自动降级为单列堆叠。"
          action={
            <FormaStack direction="horizontal" gap="xs" wrap align="center">
              <SegmentedControl<FormaSplitRatio>
                ariaLabel="切换分栏比例"
                size="sm"
                value={splitRatio}
                onChange={setSplitRatio}
                options={[
                  { value: "1:1", label: "1:1" },
                  { value: "1:2", label: "1:2" },
                  { value: "2:1", label: "2:1" },
                  { value: "sidebar", label: "侧栏" },
                ]}
              />
              <SegmentedControl<"2" | "3" | "4">
                ariaLabel="切换网格列数"
                size="sm"
                value={gridCols}
                onChange={setGridCols}
                options={[
                  { value: "2", label: "2列" },
                  { value: "3", label: "3列" },
                  { value: "4", label: "4列" },
                ]}
              />
            </FormaStack>
          }
        >
          <FormaStack gap="md">
            <div>
              <FormaText variant="eyebrow" className="mb-2">
                FormaSplit · ratio=&quot;{splitRatio}&quot;
              </FormaText>
              <FormaSplit
                ratio={splitRatio}
                gap="sm"
                left={
                  <div className="rounded-[20px] bg-bg p-4">
                    <FormaText variant="mono" tone="accent">
                      Left Pane ({splitRatio === "sidebar" ? "248px" : splitRatio.split(":")[0]}fr)
                    </FormaText>
                    <FormaText variant="sm" className="mt-1">
                      主导航、筛选面板或核心摘要区
                    </FormaText>
                  </div>
                }
                right={
                  <div className="rounded-[20px] bg-surface-2 p-4">
                    <FormaText variant="mono" tone="ink">
                      Right Pane ({splitRatio === "sidebar" ? "1fr" : splitRatio.split(":")[1]}fr)
                    </FormaText>
                    <FormaText variant="sm" className="mt-1">
                      详情工作区、图表矩阵或数据流水主内容区
                    </FormaText>
                  </div>
                }
              />
            </div>

            <div>
              <FormaText variant="eyebrow" className="mb-2">
                FormaGrid · cols=&#123;{gridCols}&#125;
              </FormaText>
              <FormaGrid cols={Number(gridCols) as 2 | 3 | 4} gap="sm">
                {Array.from({ length: Number(gridCols) }, (_, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between rounded-[18px] bg-bg px-4 py-3"
                  >
                    <FormaText variant="mono" tone="ink">
                      Col 0{idx + 1}
                    </FormaText>
                    <FormaText variant="caption">min-w-0</FormaText>
                  </div>
                ))}
              </FormaGrid>
            </div>
          </FormaStack>
        </FlatCard>

        {/* 6. Loading Animations & Drawer/Sheet Transitions */}
        <FormaSplit
          ratio="1:1"
          left={
            <FlatCard
              eyebrow="08 / Loading · FormaLoader & FormaLoadingOverlay"
              title="纯扁平加载动画套件"
              description="5 种几何加载动效（零渐变零阴影），支持语义色切换与卡片局部加载遮罩。"
              action={
                <SegmentedControl<FormaLoaderTone>
                  ariaLabel="加载动画语义色"
                  size="sm"
                  value={loaderTone}
                  onChange={setLoaderTone}
                  options={[
                    { value: "accent", label: "主色" },
                    { value: "ok", label: "成功" },
                    { value: "warn", label: "警示" },
                    { value: "ink", label: "墨色" },
                  ]}
                />
              }
              className="h-full"
            >
              <FormaStack gap="md">
                <FormaGrid cols={3} gap="sm">
                  {(
                    [
                      ["spinner", "Spinner 旋环"],
                      ["dots", "Dots 律动"],
                      ["bars", "Bars 柱波"],
                      ["orbit", "Orbit 轨道"],
                      ["iso-pulse", "Iso 等轴测"],
                    ] as const
                  ).map(([variant, label]) => (
                    <div
                      key={variant}
                      className="flex flex-col items-center justify-center rounded-[20px] bg-bg px-3 py-5"
                    >
                      <FormaLoader variant={variant} tone={loaderTone} size="md" />
                      <FormaText variant="caption" className="mt-3">
                        {label}
                      </FormaText>
                    </div>
                  ))}
                  <div className="flex flex-col items-center justify-center rounded-[20px] bg-bg px-3 py-5">
                    <PillButton
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        setCardLoading(true);
                        window.setTimeout(() => {
                          setCardLoading(false);
                          onNotify?.("卡片数据刷新完成");
                        }, 1400);
                      }}
                    >
                      测试局部遮罩
                    </PillButton>
                    <FormaText variant="caption" className="mt-2.5">
                      LoadingOverlay
                    </FormaText>
                  </div>
                </FormaGrid>

                <FormaLoadingOverlay
                  loading={cardLoading}
                  tone={loaderTone}
                  variant="iso-pulse"
                  label="正在拉取最新指标…"
                  className="rounded-[22px]"
                >
                  <div className="flex items-center justify-between rounded-[22px] bg-bg px-5 py-4">
                    <div>
                      <FormaText variant="eyebrow">Live Sync Card</FormaText>
                      <FormaText variant="lead" tone="ink" tabular className="mt-0.5 font-semibold">
                        ¥ 1,286,420
                      </FormaText>
                    </div>
                    <StatusBadge tone="ok">实时同步</StatusBadge>
                  </div>
                </FormaLoadingOverlay>
              </FormaStack>
            </FlatCard>
          }
          right={
            <FlatCard
              eyebrow="09 / Transitions · Drawer, Sheet & Modal"
              title="抽屉与浮层完整滑入 / 滑出动效"
              description="基于原生 dialog + @starting-style + allow-discrete，实现从屏幕边缘完整滑入与收起的纯扁平进出场过渡。"
              className="h-full"
            >
              <FormaStack gap="md">
                <div className="rounded-[22px] bg-bg p-5">
                  <FormaText variant="eyebrow" className="mb-3">
                    点击实时体验进出场动画
                  </FormaText>
                  <FormaStack direction="horizontal" gap="xs" wrap>
                    <PillButton
                      variant="primary"
                      size="sm"
                      onClick={() => setDemoOverlay("right")}
                    >
                      右侧抽屉 →
                    </PillButton>
                    <PillButton
                      variant="secondary"
                      size="sm"
                      onClick={() => setDemoOverlay("left")}
                    >
                      ← 左侧抽屉
                    </PillButton>
                    <PillButton
                      variant="secondary"
                      size="sm"
                      onClick={() => setDemoOverlay("sheet")}
                    >
                      底部抽屉 ↑
                    </PillButton>
                    <PillButton
                      variant="ghost"
                      size="sm"
                      onClick={() => setDemoOverlay("modal")}
                    >
                      居中弹窗
                    </PillButton>
                  </FormaStack>
                </div>

                <FormaStack gap="xs" className="rounded-[22px] bg-bg p-5">
                  <FormaText variant="eyebrow">Motion Specs</FormaText>
                  <FormaText variant="sm">
                    • 侧边抽屉：边缘完整滑入 `calc(100% + 24px)` · `380ms ease-out-expo`
                  </FormaText>
                  <FormaText variant="sm">
                    • 底部抽屉：底部完整上浮 `calc(100% + 24px)` · `380ms ease-out-expo`
                  </FormaText>
                  <FormaText variant="sm">
                    • 页面路由切换：`View Transitions API` + 顶部 `2.5px` 进度条 + `.forma-page-in`
                  </FormaText>
                </FormaStack>
              </FormaStack>
            </FlatCard>
          }
        />
      </FormaSection>

      <FlatDrawer
        open={demoOverlay === "right" || demoOverlay === "left"}
        side={demoOverlay === "left" ? "left" : "right"}
        onClose={() => setDemoOverlay(null)}
        title={demoOverlay === "left" ? "左侧滑入抽屉" : "右侧滑入抽屉"}
        subtitle="完整边缘滑入/滑出过渡 · 380ms ease-out-expo · 按 Esc 或点击遮罩流畅收起"
        footer={
          <PillButton size="sm" onClick={() => setDemoOverlay(null)}>
            关闭抽屉
          </PillButton>
        }
      >
        <FormaStack gap="md">
          <FormaLoadingOverlay loading={false} className="rounded-[22px]">
            <div className="rounded-[22px] bg-bg p-5">
              <FormaText variant="eyebrow">Drawer Motion</FormaText>
              <FormaText variant="body" className="mt-2">
                采用悬浮岛形态（12px 留白 + 34px 大圆角），打开时从屏幕外缘丝滑滑入，关闭时沿原路径完整滑出。
              </FormaText>
            </div>
          </FormaLoadingOverlay>
          <div className="flex justify-center rounded-[22px] bg-bg py-6">
            <FormaLoader variant="iso-pulse" tone="accent" label="等轴测纯扁平加载动画" />
          </div>
        </FormaStack>
      </FlatDrawer>

      <FlatSheet
        open={demoOverlay === "sheet"}
        onClose={() => setDemoOverlay(null)}
        title="底部上浮抽屉（FlatSheet）"
        description="从屏幕底缘完整上浮并收起，适合移动端单手操作与轻量新建面板。"
        footer={
          <PillButton size="sm" onClick={() => setDemoOverlay(null)}>
            完成收起
          </PillButton>
        }
      >
        <div className="flex justify-center rounded-[22px] bg-bg py-6">
          <FormaLoader variant="bars" tone="accent" label="底部抽屉内容区" />
        </div>
      </FlatSheet>

      <FlatModal
        open={demoOverlay === "modal"}
        onClose={() => setDemoOverlay(null)}
        title="居中弹窗过渡（FlatModal）"
        description="scale(0.92) + 16px 纵移弹性入场与收起，原生 Top-Layer 零遮挡。"
        footer={
          <PillButton size="sm" onClick={() => setDemoOverlay(null)}>
            我知道了
          </PillButton>
        }
      >
        <div className="flex justify-center rounded-[22px] bg-bg py-6">
          <FormaLoader variant="orbit" tone="accent" label="居中弹窗内容区" />
        </div>
      </FlatModal>
    </div>
  );
}
