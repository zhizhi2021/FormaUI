import type { ReactNode } from "react";

export type FormaLoaderVariant =
  | "spinner"
  | "dots"
  | "bars"
  | "orbit"
  | "iso-pulse";
export type FormaLoaderSize = "sm" | "md" | "lg";
export type FormaLoaderTone = "accent" | "ink" | "ok" | "warn" | "danger";

export interface FormaLoaderProps {
  variant?: FormaLoaderVariant;
  size?: FormaLoaderSize;
  tone?: FormaLoaderTone;
  label?: string;
  className?: string;
}

const TONE_CLASS: Record<FormaLoaderTone, string> = {
  accent: "text-accent",
  ink: "text-ink",
  ok: "text-ok",
  warn: "text-warn",
  danger: "text-danger",
};

const SPINNER_DIM: Record<FormaLoaderSize, number> = {
  sm: 20,
  md: 28,
  lg: 40,
};

const DOT_DIM: Record<FormaLoaderSize, string> = {
  sm: "h-1.5 w-1.5",
  md: "h-2.5 w-2.5",
  lg: "h-3.5 w-3.5",
};

const BAR_DIM: Record<FormaLoaderSize, { w: string; h: string }> = {
  sm: { w: "w-1", h: "h-4" },
  md: { w: "w-1.5", h: "h-6" },
  lg: { w: "w-2", h: "h-8" },
};

export function FormaLoader({
  variant = "spinner",
  size = "md",
  tone = "accent",
  label,
  className = "",
}: FormaLoaderProps) {
  const dim = SPINNER_DIM[size];

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={label ?? "加载中"}
      className={`inline-flex flex-col items-center justify-center gap-2.5 ${TONE_CLASS[tone]} ${className}`}
    >
      {variant === "spinner" && (
        <svg
          width={dim}
          height={dim}
          viewBox="0 0 36 36"
          fill="none"
          aria-hidden="true"
          className="forma-spinner"
        >
          <circle
            cx="18"
            cy="18"
            r="14"
            stroke="currentColor"
            strokeOpacity="0.18"
            strokeWidth="3.5"
          />
          <path
            d="M18 4a14 14 0 0 1 14 14"
            stroke="currentColor"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        </svg>
      )}

      {variant === "dots" && (
        <span aria-hidden="true" className="inline-flex items-center gap-1.5">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              style={{ animationDelay: `${i * 140}ms` }}
              className={`forma-loader-dot block rounded-full bg-current ${DOT_DIM[size]}`}
            />
          ))}
        </span>
      )}

      {variant === "bars" && (
        <span
          aria-hidden="true"
          className={`inline-flex items-center gap-1 ${BAR_DIM[size].h}`}
        >
          {[0, 1, 2, 3].map((i) => (
            <span
              key={i}
              style={{ animationDelay: `${i * 110}ms` }}
              className={`forma-loader-bar block h-full rounded-full bg-current ${BAR_DIM[size].w}`}
            />
          ))}
        </span>
      )}

      {variant === "orbit" && (
        <svg
          width={dim + 6}
          height={dim + 6}
          viewBox="0 0 40 40"
          fill="none"
          aria-hidden="true"
        >
          <circle
            cx="20"
            cy="20"
            r="15"
            stroke="currentColor"
            strokeOpacity="0.18"
            strokeWidth="2.5"
          />
          <circle
            cx="20"
            cy="20"
            r="7"
            fill="currentColor"
            fillOpacity="0.16"
          />
          <g className="forma-loader-orbit" style={{ transformOrigin: "20px 20px" }}>
            <circle cx="20" cy="5" r="3.5" fill="currentColor" />
            <circle cx="20" cy="35" r="2.2" fill="currentColor" fillOpacity="0.45" />
          </g>
        </svg>
      )}

      {variant === "iso-pulse" && (
        <svg
          width={dim + 12}
          height={dim + 12}
          viewBox="0 0 48 48"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          {[2, 1, 0].map((layer) => (
            <g
              key={layer}
              style={{ animationDelay: `${(2 - layer) * 180}ms` }}
              className="forma-loader-iso"
            >
              <path
                d={`M6 ${16 + layer * 8} L24 ${7 + layer * 8} L42 ${16 + layer * 8} L24 ${25 + layer * 8} Z`}
                fill="currentColor"
                fillOpacity={layer === 0 ? 1 : layer === 1 ? 0.35 : 0.14}
              />
            </g>
          ))}
        </svg>
      )}

      {label && (
        <span className="font-mono text-[11px] font-medium text-ink-2">
          {label}
        </span>
      )}
    </div>
  );
}

export interface FormaLoadingOverlayProps {
  loading: boolean;
  variant?: FormaLoaderVariant;
  tone?: FormaLoaderTone;
  label?: string;
  children: ReactNode;
  className?: string;
}

export function FormaLoadingOverlay({
  loading,
  variant = "iso-pulse",
  tone = "accent",
  label = "正在同步数据…",
  children,
  className = "",
}: FormaLoadingOverlayProps) {
  return (
    <div className={`relative ${className}`}>
      <div
        aria-busy={loading || undefined}
        className={`motion-safe:transition-opacity motion-safe:duration-300 ${
          loading ? "pointer-events-none opacity-35 select-none" : "opacity-100"
        }`}
      >
        {children}
      </div>

      {loading && (
        <div className="forma-pop-in absolute inset-0 z-10 grid place-items-center rounded-[inherit] bg-surface/80">
          <FormaLoader variant={variant} tone={tone} size="md" label={label} />
        </div>
      )}
    </div>
  );
}
