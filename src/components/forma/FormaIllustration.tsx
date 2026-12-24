import type { CSSProperties } from "react";

export type FormaIllustrationName =
  | "server-stack"
  | "analytics-tower"
  | "identity-shield"
  | "document-stack"
  | "ledger-vault"
  | "control-cubes"
  | "pipeline-rocket"
  | "cloud-cluster"
  | "auth-vault"
  | "recovery-beacon"
  | "empty-box"
  | "status-radar";

export type FormaIllustrationTone = "accent" | "ok" | "warn" | "danger" | "ink";

export interface FormaIllustrationMeta {
  name: FormaIllustrationName;
  title: string;
  category: string;
  description: string;
}

export const FORMA_ILLUSTRATION_CATALOG: FormaIllustrationMeta[] = [
  {
    name: "server-stack",
    title: "算力集群堆叠",
    category: "Compute",
    description: "三层等轴测 GPU 机架，适用于算力总览与基础设施卡片。",
  },
  {
    name: "analytics-tower",
    title: "数据增长塔",
    category: "Analytics",
    description: "三阶等轴测柱塔与上升趋势箭头，适用于工作台与经营看板。",
  },
  {
    name: "identity-shield",
    title: "身份权限盾牌",
    category: "Security",
    description: "成员名片叠层与核验盾牌，适用于用户管理、注册与 RBAC。",
  },
  {
    name: "document-stack",
    title: "内容资产叠层",
    category: "Content",
    description: "等轴测文件夹、文档与媒体缩略图，适用于 CMS 与素材库。",
  },
  {
    name: "ledger-vault",
    title: "账本财务金库",
    category: "Billing",
    description: "保险库与账目方砖，适用于订单流水、结算与账单订阅。",
  },
  {
    name: "control-cubes",
    title: "系统控制方块",
    category: "Settings",
    description: "四模块开关控制矩阵，适用于系统设置与策略中心。",
  },
  {
    name: "pipeline-rocket",
    title: "发布流水线",
    category: "DevOps",
    description: "多阶段发版轨道与上线推进块，适用于灰度发布与 CI/CD。",
  },
  {
    name: "cloud-cluster",
    title: "分布式多节点",
    category: "Network",
    description: "中心调度器与三向互联节点，适用于集群拓扑与边缘网关。",
  },
  {
    name: "auth-vault",
    title: "安全通行锁芯",
    category: "Auth",
    description: "等轴测通行卡与密钥核心，适用于登录与身份验证页。",
  },
  {
    name: "recovery-beacon",
    title: "安全重置信标",
    category: "Auth",
    description: "加密信封与定向重置脉冲，适用于找回密码与邮箱验证。",
  },
  {
    name: "empty-box",
    title: "等轴测空盒",
    category: "Feedback",
    description: "敞口纯扁平收纳盒，适用于空状态、无搜索结果与归档。",
  },
  {
    name: "status-radar",
    title: "状态探测雷达",
    category: "Feedback",
    description: "等轴测监测基座与扫描弧线，适用于 404 / 403 / 503 状态页。",
  },
];

export interface FormaIllustrationProps {
  name: FormaIllustrationName;
  tone?: FormaIllustrationTone;
  size?: "sm" | "md" | "lg" | "full";
  animated?: boolean;
  label?: string;
  className?: string;
  style?: CSSProperties;
}

const TONE_CLASS: Record<FormaIllustrationTone, string> = {
  accent: "text-accent",
  ok: "text-ok",
  warn: "text-warn",
  danger: "text-danger",
  ink: "text-ink",
};

const SIZE_CLASS: Record<NonNullable<FormaIllustrationProps["size"]>, string> = {
  sm: "w-24",
  md: "w-36",
  lg: "w-48",
  full: "w-full",
};

/** 30-degree isometric prism projected from its top center (x, y). */
function IsoBlock({
  x,
  y,
  r,
  h,
  solid = false,
}: {
  x: number;
  y: number;
  r: number;
  h: number;
  solid?: boolean;
}) {
  const s = +(r * 0.57735).toFixed(2);
  return (
    <g transform={`translate(${x} ${y})`}>
      <path
        className="fill-surface"
        d={`M0 ${-s}L${r} 0v${h}L0 ${h + s} ${-r} ${h}V0Z`}
      />
      <path
        fill="currentColor"
        opacity=".32"
        d={`M0 ${s}L${r} 0v${h}L0 ${h + s}Z`}
      />
      <path
        fill="currentColor"
        fillOpacity={solid ? 1 : 0.12}
        d={`M0 ${-s}L${r} 0 0 ${s} ${-r} 0Z`}
      />
    </g>
  );
}

export function FormaIllustration({
  name,
  tone = "accent",
  size = "full",
  animated = true,
  label,
  className = "",
  style,
}: FormaIllustrationProps) {
  const hoverLift = animated
    ? "motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-atelier hover:motion-safe:-translate-y-1"
    : "";

  return (
    <svg
      aria-hidden={label ? undefined : true}
      aria-label={label}
      role={label ? "img" : undefined}
      viewBox="0 0 140 128"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinejoin="round"
      strokeLinecap="round"
      style={style}
      className={`block h-auto shrink-0 ${SIZE_CLASS[size]} ${TONE_CLASS[tone]} ${hoverLift} ${className}`}
    >
      {name === "server-stack" && (
        <>
          {[52, 26, 0].map((y, i) => (
            <g key={y} transform={`translate(0 ${y})`}>
              <path
                d="M8 32 70 3l62 29v14L70 75 8 46Z"
                className="fill-surface"
              />
              <path
                d="M70 61v14l62-29V32Z"
                fill="currentColor"
                opacity=".35"
              />
              <path
                d="M8 32 70 3l62 29-62 29Z"
                fill="currentColor"
                fillOpacity={i === 2 ? 1 : 0.12}
              />
              <path d="M16 42l5 2m5 2 5 2" />
            </g>
          ))}
          <path
            d="m46 32 24-11 24 11-24 11Z"
            stroke="none"
            className="fill-accent-fg"
          />
        </>
      )}

      {name === "analytics-tower" && (
        <>
          <IsoBlock x={70} y={83} r={62} h={8} />
          <IsoBlock x={70} y={72} r={62} h={7} />
          <path d="m16 89 5 3m5 3 5 3m-15-20 5 3" />
          {[0, 1, 2].map((i) => (
            <g key={i}>
              <IsoBlock
                x={44 + i * 26}
                y={64 - i * 25}
                r={19}
                h={24 + i * 10}
                solid={i === 2}
              />
              <path d={`M${31 + i * 26} ${76 - i * 25}l7 4`} />
            </g>
          ))}
          <path
            d="m88 14 8-5 8 5-8 5Z"
            stroke="none"
            className="fill-accent-fg"
          />
          <path d="M14 49 59 23m-13-1 13 1-4 12" />
        </>
      )}

      {name === "identity-shield" && (
        <>
          {[0, 1, 2].map((i) => (
            <g key={i} transform={`translate(${i * 10} ${i * 8}) skewY(-30)`}>
              <rect
                x="8"
                y="56"
                width="80"
                height="57"
                rx="6"
                className="fill-surface"
              />
              <rect
                x="8"
                y="56"
                width="80"
                height="13"
                rx="4"
                fill="currentColor"
                fillOpacity={i === 2 ? 1 : 0.12}
              />
              <circle cx="29" cy="84" r="6" fill="currentColor" opacity=".32" />
              <path d="M18 101q11-19 22 0ZM48 83h26m-26 9h13" />
            </g>
          ))}
          <g transform="translate(100 69) skewY(-24)">
            <path
              d="M-28-12 0-22l28 10v21Q28 32 0 49-28 32-28 9Z"
              fill="currentColor"
            />
            <path
              d="M-13 9-4 19 15-2v9L-4 28-13 18Z"
              stroke="none"
              className="fill-accent-fg"
            />
          </g>
        </>
      )}

      {name === "document-stack" && (
        <>
          <IsoBlock x={70} y={84} r={59} h={7} />
          <IsoBlock x={70} y={73} r={59} h={7} />
          <g transform="translate(11 56) skewY(-30)">
            <path d="M0 0h30l8 8h41v47H0Z" className="fill-surface" />
            <path
              d="M0 0h30l8 8h41v47H0Z"
              fill="currentColor"
              opacity=".32"
            />
            <path d="M14 65V-9h51l13 13v61Z" className="fill-surface" />
            <path d="M65-9V4h13M24 5h27m-27 8h18" />
            <rect
              x="35"
              y="20"
              width="57"
              height="45"
              rx="4"
              className="fill-surface"
            />
            <circle cx="76" cy="31" r="5" fill="currentColor" />
            <path
              d="m39 49 15-17 10 12 5-4 13 13"
              fill="currentColor"
              fillOpacity=".12"
            />
            <path d="M20 36h22l9 9h56l-6 34H20Z" fill="currentColor" />
            <path
              d="M32 55h21v5H32Z"
              stroke="none"
              className="fill-accent-fg"
            />
          </g>
        </>
      )}

      {name === "ledger-vault" && (
        <>
          <IsoBlock x={63} y={34} r={49} h={61} />
          <g transform="translate(63 62) skewY(-30)">
            <rect
              x="5"
              y="6"
              width="39"
              height="49"
              rx="5"
              fill="currentColor"
            />
            <circle cx="24" cy="30" r="13" className="fill-accent-fg" />
            <path d="M24 18v24m-11-12h22" />
            <circle cx="24" cy="30" r="4" fill="currentColor" />
          </g>
          <path d="m23 51 28 16m-28-9 28 16m-28-9 14 8" />
          <IsoBlock x={32} y={86} r={26} h={25} />
          <IsoBlock x={110} y={81} r={24} h={24} solid />
          <path d="m19 79 26 15v10m-32-6 7 4" />
          <path
            d="m95 76 24 14 6-4-24-14Z"
            stroke="none"
            className="fill-accent-fg"
          />
        </>
      )}

      {name === "control-cubes" && (
        <>
          <IsoBlock x={70} y={45} r={30} h={32} />
          <IsoBlock x={37} y={65} r={30} h={33} />
          <IsoBlock x={103} y={65} r={30} h={33} />
          <IsoBlock x={70} y={23} r={30} h={32} solid />
          <path
            d="m57 23 13-8 13 8-13 8Z"
            stroke="none"
            className="fill-accent-fg"
          />
          {[0, 1, 2].map((i) => (
            <g
              key={i}
              transform={`translate(${[7, 73, 40][i]} ${[65, 82, 23][i]}) skewY(${i === 1 ? -30 : 30})`}
            >
              <path d="M5 11h20M5 22h20" />
              <circle
                cx={i === 1 ? 19 : 11}
                cy="11"
                r="3"
                fill="currentColor"
              />
              <circle
                cx={i === 1 ? 9 : 20}
                cy="22"
                r="3"
                className="fill-surface"
              />
            </g>
          ))}
        </>
      )}

      {name === "pipeline-rocket" && (
        <>
          <IsoBlock x={70} y={84} r={60} h={10} />
          <path d="M36 86 70 67l34 19" strokeDasharray="3 4" />
          <IsoBlock x={38} y={66} r={18} h={16} />
          <IsoBlock x={102} y={66} r={18} h={16} />
          <IsoBlock x={70} y={32} r={24} h={34} solid />
          <path
            d="m70 10 12 10h-7v12h-10V20h-7Z"
            fill="currentColor"
            stroke="currentColor"
          />
          <path
            d="m60 32 10-6 10 6-10 6Z"
            stroke="none"
            className="fill-accent-fg"
          />
          <path d="m27 72 6 3m64-3 6 3m-41-21 8 5" />
        </>
      )}

      {name === "cloud-cluster" && (
        <>
          <path d="M70 46 34 74m36-28 36 28m-72 0 36 22 36-22" strokeDasharray="3 4" />
          <IsoBlock x={34} y={70} r={22} h={18} />
          <IsoBlock x={106} y={70} r={22} h={18} />
          <IsoBlock x={70} y={90} r={22} h={16} />
          <IsoBlock x={70} y={28} r={28} h={22} solid />
          <path
            d="m58 28 12-7 12 7-12 7Z"
            stroke="none"
            className="fill-accent-fg"
          />
          <circle cx="34" cy="70" r="3.5" fill="currentColor" />
          <circle cx="106" cy="70" r="3.5" fill="currentColor" />
          <circle cx="70" cy="90" r="3.5" fill="currentColor" />
        </>
      )}

      {name === "auth-vault" && (
        <>
          <IsoBlock x={70} y={84} r={58} h={9} />
          <IsoBlock x={70} y={40} r={34} h={42} />
          <path
            d="M52 38V26a18 18 0 0 1 36 0v12"
            strokeWidth="4"
            fill="none"
          />
          <g transform="translate(70 59) skewY(-30)">
            <rect
              x="4"
              y="2"
              width="26"
              height="34"
              rx="4"
              fill="currentColor"
            />
            <circle cx="17" cy="15" r="4.5" className="fill-accent-fg" />
            <path d="M17 19v9" className="stroke-accent-fg" strokeWidth="2.5" />
          </g>
          <path d="m46 58 14 8m-14 8 10 6" />
        </>
      )}

      {name === "recovery-beacon" && (
        <>
          <IsoBlock x={70} y={84} r={58} h={9} />
          <IsoBlock x={70} y={64} r={44} h={14} solid />
          <path
            d="m36 64 34 19 34-19"
            className="stroke-accent-fg"
            strokeWidth="2"
          />
          <path
            d="M70 48V18m-10 10 10-10 10 10"
            strokeWidth="2.5"
          />
          <path d="M46 36a26 14 0 0 1 48 0" strokeDasharray="3 4" />
          <circle cx="70" cy="54" r="5" className="fill-accent-fg" stroke="none" />
        </>
      )}

      {name === "empty-box" && (
        <>
          <IsoBlock x={70} y={60} r={44} h={38} />
          <path
            d="M26 60 12 48l34-18 24 12Z"
            className="fill-surface"
          />
          <path
            d="M114 60 128 48 94 30 70 42Z"
            fill="currentColor"
            fillOpacity=".2"
          />
          <path
            d="M26 60 70 35l44 25-44 25Z"
            fill="currentColor"
            fillOpacity=".12"
          />
          <path d="M70 16v12m-14-4 5 6m23-6-5 6" strokeDasharray="2 3" />
        </>
      )}

      {name === "status-radar" && (
        <>
          <IsoBlock x={70} y={84} r={58} h={10} />
          <IsoBlock x={70} y={68} r={40} h={10} />
          <ellipse
            cx="70"
            cy="68"
            rx="28"
            ry="16"
            fill="currentColor"
            fillOpacity=".14"
          />
          <ellipse
            cx="70"
            cy="68"
            rx="15"
            ry="8.5"
            strokeDasharray="3 3"
          />
          <path d="M70 68V26" strokeWidth="2.5" />
          <circle cx="70" cy="24" r="6" fill="currentColor" />
          <path d="M52 24a20 20 0 0 1 36 0" strokeDasharray="3 4" />
          <path d="m70 68 20-9" strokeWidth="2.5" />
          <circle cx="90" cy="59" r="3.5" fill="currentColor" />
        </>
      )}
    </svg>
  );
}
