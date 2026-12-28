// Forma Glacier & Mono kinetic architectural SVG components
// Flat zero-shadow geometry, crisp semantic strokes, smooth GPU-friendly ambient motion.

export type CornerMotifVariant = "arcs" | "dot-orbit" | "lattice";

export interface SculptedCornerMotifProps {
  variant?: CornerMotifVariant;
  featured?: boolean;
  className?: string;
}

/**
 * Edge-bleeding top-right architectural SVG corner motif for pricing & feature cards.
 */
export function SculptedCornerMotif({
  variant = "arcs",
  featured = false,
  className = "",
}: SculptedCornerMotifProps) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute top-0 right-0 h-36 w-44 overflow-hidden select-none ${className}`}
    >
      {variant === "arcs" && (
        <svg viewBox="0 0 180 144" className="h-full w-full" fill="none">
          <path
            d="M 122 -4 A 58 58 0 0 0 184 58"
            className="stroke-accent/22"
            strokeWidth="1.1"
          />
          <path
            d="M 94 -4 A 86 86 0 0 0 184 86"
            className="stroke-accent/18"
            strokeWidth="1"
            strokeDasharray="3 5"
          />
          <path
            d="M 68 -4 A 112 112 0 0 0 184 112"
            className="stroke-surface-3/85"
            strokeWidth="0.95"
          />
          <path
            d="M 94 -4 A 86 86 0 0 0 184 86"
            className="forma-svg-stream stroke-accent/60"
            strokeWidth="1.35"
            strokeDasharray="12 52"
          />
          <circle cx="131" cy="39" r="2.2" className="forma-svg-twinkle fill-accent/75" />
          <circle
            cx="109"
            cy="67"
            r="1.7"
            style={{ animationDelay: "1.1s" }}
            className="forma-svg-twinkle fill-accent/55"
          />
        </svg>
      )}
      {variant === "dot-orbit" && (
        <svg viewBox="0 0 180 144" className="h-full w-full" fill="none">
          {[50, 68, 86, 104].map((rad, ri) =>
            Array.from({ length: 7 + ri * 2 }).map((_, di, arr) => {
              const ang = Math.PI * 0.56 + (di / (arr.length - 1)) * (Math.PI * 0.42);
              const x = 178 + Math.cos(ang) * rad;
              const y = 2 + Math.sin(ang) * rad;
              return (
                <circle
                  key={`${ri}-${di}`}
                  cx={x}
                  cy={y}
                  r={ri === 1 ? 1.35 : 1}
                  className={featured ? "fill-accent/35" : "fill-ink-3/30"}
                />
              );
            })
          )}
          <path
            d="M 64 -4 A 114 114 0 0 0 184 116"
            className="stroke-accent/28"
            strokeWidth="1.15"
          />
          <circle r="2.8" className="fill-accent">
            <animateMotion
              dur="4.6s"
              repeatCount="indefinite"
              path="M 64 -4 A 114 114 0 0 0 184 116"
            />
          </circle>
          <circle r="6.5" className="stroke-accent/35" strokeWidth="1">
            <animateMotion
              dur="4.6s"
              repeatCount="indefinite"
              path="M 64 -4 A 114 114 0 0 0 184 116"
            />
          </circle>
        </svg>
      )}
      {variant === "lattice" && (
        <svg viewBox="0 0 180 144" className="h-full w-full" fill="none">
          <path
            d="M 114 -4 L 184 66 M 136 -4 L 184 44 M 158 -4 L 184 22"
            className="stroke-accent/18"
            strokeWidth="1"
          />
          <path
            d="M 184 18 L 116 86 M 184 42 L 138 88 M 184 66 L 160 90"
            className="stroke-surface-3/85"
            strokeWidth="0.9"
          />
          <path
            d="M 114 -4 L 184 66"
            className="forma-svg-stream stroke-accent/55"
            strokeWidth="1.35"
            strokeDasharray="12 44"
          />
          {[
            { cx: 147, cy: 29, delay: "0s", accent: true },
            { cx: 169, cy: 51, delay: "0.4s", accent: false },
            { cx: 158, cy: 18, delay: "0.8s", accent: false },
            { cx: 136, cy: 40, delay: "1.2s", accent: true },
            { cx: 158, cy: 62, delay: "1.6s", accent: true },
          ].map((pt, i) => (
            <circle
              key={i}
              cx={pt.cx}
              cy={pt.cy}
              r={pt.accent ? 2.1 : 1.5}
              style={{ animationDelay: pt.delay }}
              className={
                pt.accent
                  ? "forma-svg-twinkle fill-accent/80"
                  : "fill-accent/30"
              }
            />
          ))}
        </svg>
      )}
    </div>
  );
}

export interface SculptedVoucherPassProps {
  active?: boolean;
  className?: string;
}

/**
 * Kinetic perforated voucher pass with shimmer sweep, counter-oscillating back card & isometric prism.
 */
export function SculptedVoucherPass({
  active = false,
  className = "",
}: SculptedVoucherPassProps) {
  return (
    <div
      aria-hidden="true"
      className={`relative flex h-full min-h-[176px] w-full items-center justify-center overflow-hidden rounded-[22px] bg-bg/90 p-4 select-none ${className}`}
    >
      <svg
        viewBox="0 0 272 164"
        className="forma-svg-float h-auto w-full max-w-[264px]"
        fill="none"
      >
        <defs>
          <clipPath id="formaVoucherPassClip">
            <path d="M 40 30 H 232 A 16 16 0 0 1 248 46 V 72 A 10 10 0 0 0 248 92 V 118 A 16 16 0 0 1 232 134 H 40 A 16 16 0 0 1 24 118 V 92 A 10 10 0 0 0 24 72 V 46 A 16 16 0 0 1 40 30 Z" />
          </clipPath>
        </defs>

        <g className="forma-svg-float-rev">
          <rect
            x="28"
            y="18"
            width="216"
            height="114"
            rx="20"
            className={
              active
                ? "fill-accent/14 stroke-accent/40 transition-colors duration-300"
                : "fill-accent/8 stroke-accent/22 transition-colors duration-300"
            }
            strokeWidth="1.2"
            transform="rotate(-3.6 136 75)"
          />
        </g>

        <path
          d="M 40 30 H 232 A 16 16 0 0 1 248 46 V 72 A 10 10 0 0 0 248 92 V 118 A 16 16 0 0 1 232 134 H 40 A 16 16 0 0 1 24 118 V 92 A 10 10 0 0 0 24 72 V 46 A 16 16 0 0 1 40 30 Z"
          className={
            active
              ? "fill-surface stroke-accent transition-colors duration-300"
              : "fill-surface stroke-surface-3 transition-colors duration-300"
          }
          strokeWidth="1.4"
        />

        <g clipPath="url(#formaVoucherPassClip)">
          <rect
            x="0"
            y="20"
            width="44"
            height="126"
            className="forma-svg-shimmer fill-accent/12"
          />
        </g>

        <line
          x1="174"
          y1="40"
          x2="174"
          y2="124"
          className={active ? "stroke-accent/55" : "stroke-surface-3"}
          strokeWidth="1.3"
          strokeDasharray="3.5 4.5"
        />

        <rect
          x="44"
          y="48"
          width="52"
          height="52"
          rx="15"
          className={active ? "fill-accent/16" : "fill-accent/10"}
        />
        <g className="forma-svg-float" style={{ animationDuration: "3.2s" }}>
          <path
            d="M70 58L83 65V79.5L70 86.5L57 79.5V65L70 58Z"
            className="fill-accent/18 stroke-accent"
            strokeWidth="1.45"
            strokeLinejoin="round"
          />
          <path
            d="M70 72.2L83 65M70 72.2V86.5M70 72.2L57 65"
            className="stroke-accent"
            strokeWidth="1.25"
            strokeLinecap="round"
          />
          <circle cx="70" cy="72.2" r="2.2" className="fill-accent" />
        </g>

        <rect x="108" y="56" width="48" height="8" rx="4" className="fill-accent/35" />
        <rect x="108" y="71" width="34" height="5.5" rx="2.75" className="fill-surface-3" />
        <rect x="108" y="83" width="42" height="5.5" rx="2.75" className="fill-surface-2" />

        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <circle
            key={i}
            cx={48 + i * 16.5}
            cy="115"
            r={i < 3 ? "2" : "1.5"}
            style={{ animationDelay: `${i * 0.16}s` }}
            className={i < 3 ? "forma-svg-twinkle fill-accent" : "fill-surface-3"}
          />
        ))}

        {[
          { x: 190, w: 3.5, h: 62, delay: "0s" },
          { x: 197.5, w: 5.5, h: 62, delay: "0.2s" },
          { x: 207, w: 2.5, h: 62, delay: "0.4s" },
          { x: 213.5, w: 5, h: 62, delay: "0.6s" },
          { x: 222.5, w: 3, h: 62, delay: "0.8s" },
        ].map((b) => (
          <rect
            key={b.x}
            x={b.x}
            y="51"
            width={b.w}
            height={b.h}
            rx="1.75"
            style={active ? { animationDelay: b.delay } : undefined}
            className={active ? "forma-svg-wave fill-accent/75" : "fill-ink-3/35"}
          />
        ))}

        <path
          d="M248 18L250.5 24L256.5 26.5L250.5 29L248 35L245.5 29L239.5 26.5L245.5 24L248 18Z"
          className="forma-svg-twinkle fill-accent"
        />
        <path
          d="M20 128L21.8 132.5L26.3 134.3L21.8 136.1L20 140.6L18.2 136.1L13.7 134.3L18.2 132.5L20 128Z"
          style={{ animationDelay: "1.1s" }}
          className="forma-svg-twinkle fill-accent/65"
        />
      </svg>
    </div>
  );
}

export interface SculptedRadarBeaconProps {
  online?: boolean;
  size?: number;
  className?: string;
}

/**
 * Crisp circular edge-node radar beacon glyph with expanding pulse wave when online.
 */
export function SculptedRadarBeacon({
  online = true,
  size = 18,
  className = "",
}: SculptedRadarBeaconProps) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      className={`shrink-0 ${className}`}
    >
      {online ? (
        <>
          <circle
            cx="10"
            cy="10"
            r="6.5"
            className="forma-node-pulse stroke-ok/50"
            strokeWidth="1.2"
            style={{ transformBox: "fill-box", transformOrigin: "center" }}
          />
          <path
            d="M5.4 6.2a6.2 6.2 0 0 0 0 7.6M14.6 6.2a6.2 6.2 0 0 1 0 7.6"
            className="stroke-ok/65"
            strokeWidth="1.35"
            strokeLinecap="round"
          />
          <circle cx="10" cy="10" r="2.4" className="fill-ok" />
        </>
      ) : (
        <>
          <circle
            cx="10"
            cy="10"
            r="6.5"
            className="stroke-surface-3"
            strokeWidth="1.25"
            strokeDasharray="2.5 2.5"
          />
          <circle cx="10" cy="10" r="2" className="fill-ink-3/45" />
        </>
      )}
    </svg>
  );
}

export interface SculptedIdentityShieldProps {
  size?: number;
  className?: string;
}

/**
 * Kinetic biometric vault shield with counter-rotating dashed orbital rings & pulse.
 */
export function SculptedIdentityShield({
  size = 56,
  className = "",
}: SculptedIdentityShieldProps) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 56 56"
      fill="none"
      className={`shrink-0 ${className}`}
    >
      <rect width="56" height="56" rx="18" className="fill-accent/10" />
      <circle
        cx="28"
        cy="28"
        r="21"
        className="forma-svg-spin stroke-accent/32"
        strokeWidth="1.2"
        strokeDasharray="6 6"
      />
      <circle
        cx="28"
        cy="28"
        r="16.5"
        className="forma-svg-spin-rev stroke-accent/20"
        strokeWidth="1"
        strokeDasharray="3 5"
      />
      <circle
        cx="28"
        cy="28"
        r="12"
        className="forma-node-pulse stroke-accent/40"
        strokeWidth="1.1"
        style={{ transformBox: "fill-box", transformOrigin: "center" }}
      />
      <g className="forma-svg-float" style={{ animationDuration: "3.8s" }}>
        <path
          d="M28 14.5L39 19.5V27.8C39 34.4 34.3 39.6 28 41.5C21.7 39.6 17 34.4 17 27.8V19.5L28 14.5Z"
          className="fill-surface stroke-accent"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <circle cx="28" cy="25.5" r="3" className="fill-accent" />
        <path
          d="M23.5 33.2C24.7 31.3 26.2 30.4 28 30.4C29.8 30.4 31.3 31.3 32.5 33.2"
          className="stroke-accent"
          strokeWidth="1.55"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}

export interface SculptedScanReceiptProps {
  size?: number;
  className?: string;
}

/**
 * Floating ledger receipt emblem with live horizontal scan beam animation.
 */
export function SculptedScanReceipt({
  size = 48,
  className = "",
}: SculptedScanReceiptProps) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 52 52"
      fill="none"
      className={`shrink-0 ${className}`}
    >
      <rect width="52" height="52" rx="16" className="fill-accent/10" />
      <g className="forma-svg-float" style={{ animationDuration: "4s" }}>
        <path
          d="M17 13H35A2 2 0 0 1 37 15V38L33 35.2L29 38L26 35.2L23 38L19 35.2L15 38V15A2 2 0 0 1 17 13Z"
          className="fill-surface stroke-accent"
          strokeWidth="1.45"
          strokeLinejoin="round"
        />
        <line x1="20" y1="20" x2="32" y2="20" className="stroke-accent/45" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="20" y1="25" x2="29" y2="25" className="stroke-surface-3" strokeWidth="1.4" strokeLinecap="round" />
        <line x1="20" y1="30" x2="27" y2="30" className="stroke-surface-3" strokeWidth="1.4" strokeLinecap="round" />
        <line
          x1="18"
          y1="19"
          x2="34"
          y2="19"
          className="forma-svg-scan stroke-accent"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}

export interface SculptedActivityBubbleProps {
  active?: boolean;
  className?: string;
}

/**
 * Kinetic support/chat beacon with staggered bouncing dots when active.
 */
export function SculptedActivityBubble({
  active = true,
  className = "",
}: SculptedActivityBubbleProps) {
  return (
    <span
      aria-hidden="true"
      className={`relative grid h-11 w-11 shrink-0 place-items-center rounded-[15px] ${
        active ? "bg-accent/12 text-accent" : "bg-surface-2 text-ink-3"
      } ${className}`}
    >
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path
          d="M21 12a8.5 8.5 0 0 1-12.4 7.5L4 21l1.5-4.3A8.5 8.5 0 1 1 21 12Z"
          className={active ? "fill-accent/10" : ""}
        />
        <circle
          cx="9"
          cy="12"
          r="1.15"
          fill="currentColor"
          stroke="none"
          className={active ? "forma-svg-dot-bounce" : ""}
          style={active ? { animationDelay: "0s" } : undefined}
        />
        <circle
          cx="12"
          cy="12"
          r="1.15"
          fill="currentColor"
          stroke="none"
          className={active ? "forma-svg-dot-bounce" : ""}
          style={active ? { animationDelay: "0.18s" } : undefined}
        />
        <circle
          cx="15"
          cy="12"
          r="1.15"
          fill="currentColor"
          stroke="none"
          className={active ? "forma-svg-dot-bounce" : ""}
          style={active ? { animationDelay: "0.36s" } : undefined}
        />
      </svg>
    </span>
  );
}
