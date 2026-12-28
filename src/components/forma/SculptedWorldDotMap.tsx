import { useEffect, useMemo, useRef } from "react";
import { isLandCoordinate } from "./worldLandData";

const VIEW_W = 1200;
const VIEW_H = 500;
const LON_MIN = -168;
const LON_MAX = 180;
const LAT_MAX = 72;
const LAT_MIN = -55;
const BREATHE_ZONES = 5;
const BASE_DOT_R = 1.55;

export interface WorldDotMapHub {
  id: string;
  label: string;
  metric?: string;
  lon: number;
  lat: number;
  labelAlign?: "left" | "right";
  labelDy?: number;
  showLabel?: boolean;
  primary?: boolean;
}

export interface SculptedWorldDotMapProps {
  hubs?: WorldDotMapHub[];
  showHubs?: boolean;
  className?: string;
}

const DEFAULT_HUBS: WorldDotMapHub[] = [
  { id: "sjc", label: "San Jose", metric: "118ms", lon: -122.1, lat: 37.4, labelAlign: "left", labelDy: -12, showLabel: true, primary: true },
  { id: "nyc", label: "New York", metric: "145ms", lon: -74.0, lat: 40.7, showLabel: false },
  { id: "lon", label: "London", metric: "136ms", lon: -0.1, lat: 51.5, showLabel: false },
  { id: "fra", label: "Frankfurt", metric: "142ms", lon: 8.7, lat: 50.1, showLabel: false },
  { id: "sin", label: "Singapore", metric: "32ms", lon: 103.8, lat: 1.3, labelAlign: "left", labelDy: 10, showLabel: true },
  { id: "hkg", label: "Hong Kong", metric: "18ms", lon: 114.2, lat: 22.3, labelAlign: "left", labelDy: -14, showLabel: true, primary: true },
  { id: "tyo", label: "Tokyo", metric: "28ms", lon: 139.7, lat: 35.7, labelAlign: "right", labelDy: -14, showLabel: true, primary: true },
];

function project(lon: number, lat: number): { x: number; y: number } {
  const x = ((lon - LON_MIN) / (LON_MAX - LON_MIN)) * VIEW_W;
  const y = ((LAT_MAX - lat) / (LAT_MAX - LAT_MIN)) * VIEW_H;
  return { x, y };
}

function resolveCssColorRgb(
  varName: string,
  fallback: [number, number, number]
): [number, number, number] {
  if (typeof document === "undefined") return fallback;
  const raw = getComputedStyle(document.documentElement)
    .getPropertyValue(varName)
    .trim();
  if (!raw) return fallback;
  const probe = document.createElement("canvas");
  probe.width = 1;
  probe.height = 1;
  const ctx = probe.getContext("2d");
  if (!ctx) return fallback;
  ctx.fillStyle = raw;
  ctx.fillRect(0, 0, 1, 1);
  const data = ctx.getImageData(0, 0, 1, 1).data;
  return [data[0], data[1], data[2]];
}

interface DotPoint {
  bx: number;
  by: number;
}

/**
 * High-density equirectangular dot-matrix world map with 5 organic regional breathing zones
 * and real underdamped spring-physics elastic cursor bounce & glow.
 */
export function SculptedWorldDotMap({
  hubs = DEFAULT_HUBS,
  showHubs = true,
  className = "",
}: SculptedWorldDotMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const { dots, samplePoints } = useMemo(() => {
    const all: DotPoint[] = [];
    const samples: DotPoint[] = [];
    const cols = 176;
    const rows = 74;

    for (let r = 0; r < rows; r++) {
      const lat = LAT_MAX - (r / (rows - 1)) * (LAT_MAX - LAT_MIN);
      for (let c = 0; c < cols; c++) {
        const lon = LON_MIN + (c / (cols - 1)) * (LON_MAX - LON_MIN);
        if (!isLandCoordinate(lon, lat)) continue;
        const p = project(lon, lat);
        const pt = { bx: p.x, by: p.y };
        all.push(pt);
        if (r % 3 === 0 && c % 4 === 0) {
          samples.push(pt);
        }
      }
    }

    return { dots: all, samplePoints: samples };
  }, []);

  const hubCoords = useMemo(
    () => hubs.map((h) => ({ ...h, ...project(h.lon, h.lat) })),
    [hubs]
  );

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas || dots.length === 0) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const host =
      container.closest("section") ?? container.parentElement ?? container;

    let baseRgb = resolveCssColorRgb("--surface-3", [210, 218, 232]);
    let accentRgb = resolveCssColorRgb("--accent", [37, 99, 235]);

    const refreshColors = () => {
      baseRgb = resolveCssColorRgb("--surface-3", [210, 218, 232]);
      accentRgb = resolveCssColorRgb("--accent", [37, 99, 235]);
    };

    const themeObserver = new MutationObserver(refreshColors);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme", "data-accent", "class", "style"],
    });

    const count = dots.length;
    const ox = new Float32Array(count);
    const oy = new Float32Array(count);
    const vx = new Float32Array(count);
    const vy = new Float32Array(count);
    const sc = new Float32Array(count);
    const vsc = new Float32Array(count);

    interface ZoneState {
      x: number;
      y: number;
      baseR: number;
      durationMs: number;
      elapsedMs: number;
      peakOpacity: number;
      curR: number;
      curOpacity: number;
    }

    const pickRandomPoint = (avoid: ZoneState[], selfIdx: number) => {
      const pool = samplePoints.length > 0 ? samplePoints : dots;
      for (let attempt = 0; attempt < 12; attempt++) {
        const candidate = pool[Math.floor(Math.random() * pool.length)];
        const tooClose = avoid.some(
          (z, idx) =>
            idx !== selfIdx &&
            Math.hypot(z.x - candidate.bx, z.y - candidate.by) < 165
        );
        if (!tooClose) return candidate;
      }
      return pool[Math.floor(Math.random() * pool.length)];
    };

    const zones: ZoneState[] = [];
    for (let i = 0; i < BREATHE_ZONES; i++) {
      const pt = pickRandomPoint(zones, i);
      const durationMs = 3400 + Math.random() * 2000;
      zones.push({
        x: pt.bx,
        y: pt.by,
        baseR: 115 + Math.random() * 65,
        durationMs,
        elapsedMs: (i / BREATHE_ZONES) * durationMs,
        peakOpacity: 0.58 + Math.random() * 0.24,
        curR: 130,
        curOpacity: 0,
      });
    }

    let cssW = container.clientWidth || VIEW_W;
    let cssH = container.clientHeight || VIEW_H;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let viewScale = 1;
    let offsetX = 0;
    let offsetY = 0;

    const resizeCanvas = () => {
      cssW = container.clientWidth || VIEW_W;
      cssH = container.clientHeight || VIEW_H;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(cssW * dpr));
      canvas.height = Math.max(1, Math.round(cssH * dpr));
      viewScale = Math.max(cssW / VIEW_W, cssH / VIEW_H);
      offsetX = (cssW - VIEW_W * viewScale) / 2;
      offsetY = (cssH - VIEW_H * viewScale) / 2;
    };

    resizeCanvas();
    const ro = new ResizeObserver(resizeCanvas);
    ro.observe(container);

    let pointerActive = false;
    let pointerStrength = 0;
    let targetPx = VIEW_W * 0.5;
    let targetPy = VIEW_H * 0.5;
    let px = targetPx;
    let py = targetPy;
    let prevPx = px;
    let prevPy = py;

    const toViewCoords = (clientX: number, clientY: number) => {
      const rect = container.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return null;
      const s = Math.max(rect.width / VIEW_W, rect.height / VIEW_H);
      const oxOff = (rect.width - VIEW_W * s) / 2;
      const oyOff = (rect.height - VIEW_H * s) / 2;
      return {
        x: (clientX - rect.left - oxOff) / s,
        y: (clientY - rect.top - oyOff) / s,
      };
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const pt = toViewCoords(e.clientX, e.clientY);
      if (!pt) return;
      if (!pointerActive) {
        px = pt.x;
        py = pt.y;
        prevPx = pt.x;
        prevPy = pt.y;
      }
      targetPx = pt.x;
      targetPy = pt.y;
      pointerActive = true;
    };

    const onPointerLeave = () => {
      pointerActive = false;
    };

    host.addEventListener("pointermove", onPointerMove, { passive: true });
    host.addEventListener("pointerleave", onPointerLeave, { passive: true });

    const CURSOR_R = 132;
    const CURSOR_R2 = CURSOR_R * CURSOR_R;
    const STIFFNESS = 0.14;
    const DAMPING = 0.74;
    const TWO_PI = Math.PI * 2;

    let lastTime = performance.now();
    let rafId = 0;

    const render = (now: number) => {
      rafId = window.requestAnimationFrame(render);
      if (document.hidden) {
        lastTime = now;
        return;
      }

      const rawDt = Math.min(50, Math.max(4, now - lastTime));
      lastTime = now;
      const step = rawDt / 16.667;

      const lerpFactor = 1 - Math.pow(1 - 0.24, step);
      prevPx = px;
      prevPy = py;
      px += (targetPx - px) * lerpFactor;
      py += (targetPy - py) * lerpFactor;
      const swipeDx = px - prevPx;
      const swipeDy = py - prevPy;
      const targetStr = pointerActive ? 1 : 0;
      pointerStrength +=
        (targetStr - pointerStrength) * (1 - Math.pow(1 - 0.16, step));

      for (let i = 0; i < zones.length; i++) {
        const z = zones[i];
        z.elapsedMs += rawDt;
        if (z.elapsedMs >= z.durationMs) {
          const nextPt = pickRandomPoint(zones, i);
          z.x = nextPt.bx;
          z.y = nextPt.by;
          z.baseR = 115 + Math.random() * 65;
          z.durationMs = 3400 + Math.random() * 2000;
          z.peakOpacity = 0.58 + Math.random() * 0.24;
          z.elapsedMs = 0;
        }
        const t = z.elapsedMs / z.durationMs;
        const wave = Math.sin(Math.PI * t);
        z.curOpacity = wave * wave * z.peakOpacity;
        z.curR = z.baseR * (0.82 + 0.26 * wave);
      }

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(
        dpr * viewScale,
        0,
        0,
        dpr * viewScale,
        dpr * offsetX,
        dpr * offsetY
      );

      const springDamp = Math.pow(DAMPING, step);
      const springK = STIFFNESS * step;
      const baseFill = `rgba(${baseRgb[0]},${baseRgb[1]},${baseRgb[2]},0.72)`;
      const accentBuckets: Array<Array<{ x: number; y: number; r: number }>> = [
        [], [], [], [], [], [],
      ];

      ctx.fillStyle = baseFill;
      ctx.beginPath();

      for (let i = 0; i < count; i++) {
        const d = dots[i];
        let targetOx = 0;
        let targetOy = 0;
        let targetSc = 0;
        let cursorGlow = 0;

        if (pointerStrength > 0.01) {
          const dx = d.bx - px;
          const dy = d.by - py;
          const dist2 = dx * dx + dy * dy;
          if (dist2 < CURSOR_R2) {
            const dist = Math.sqrt(dist2);
            const p = 1 - dist / CURSOR_R;
            const smooth = p * p * (3 - 2 * p) * pointerStrength;
            cursorGlow = smooth;
            const invDist = dist > 0.5 ? 1 / dist : 0;
            targetOy = -smooth * 5.8 + swipeDy * smooth * 0.18;
            targetOx = dx * invDist * smooth * 2.6 + swipeDx * smooth * 0.18;
            targetSc = smooth * 0.44;
          }
        }

        let curOx = ox[i];
        let curOy = oy[i];
        let curSc = sc[i];
        if (
          targetOx !== 0 ||
          targetOy !== 0 ||
          targetSc !== 0 ||
          Math.abs(curOx) > 0.02 ||
          Math.abs(curOy) > 0.02 ||
          Math.abs(curSc) > 0.005 ||
          Math.abs(vx[i]) > 0.02 ||
          Math.abs(vy[i]) > 0.02 ||
          Math.abs(vsc[i]) > 0.005
        ) {
          vx[i] = (vx[i] + (targetOx - curOx) * springK) * springDamp;
          vy[i] = (vy[i] + (targetOy - curOy) * springK) * springDamp;
          vsc[i] = (vsc[i] + (targetSc - curSc) * springK) * springDamp;
          curOx += vx[i] * step;
          curOy += vy[i] * step;
          curSc += vsc[i] * step;
          ox[i] = curOx;
          oy[i] = curOy;
          sc[i] = curSc;
        } else {
          ox[i] = 0;
          oy[i] = 0;
          vx[i] = 0;
          vy[i] = 0;
          sc[i] = 0;
          vsc[i] = 0;
        }

        const x = d.bx + curOx;
        const y = d.by + curOy;
        const r = Math.max(1.1, BASE_DOT_R * (1 + curSc));

        ctx.moveTo(x + r, y);
        ctx.arc(x, y, r, 0, TWO_PI);

        let zoneGlow = 0;
        for (let zi = 0; zi < zones.length; zi++) {
          const z = zones[zi];
          if (z.curOpacity <= 0.01) continue;
          const zdx = d.bx - z.x;
          const zdy = d.by - z.y;
          const zr = z.curR;
          const zd2 = zdx * zdx + zdy * zdy;
          if (zd2 < zr * zr) {
            const zp = 1 - Math.sqrt(zd2) / zr;
            const g = zp * zp * (3 - 2 * zp) * z.curOpacity;
            if (g > zoneGlow) zoneGlow = g;
          }
        }

        const springGlow = Math.min(0.65, Math.abs(curSc) * 1.4);
        const totalGlow = Math.min(1, Math.max(cursorGlow, zoneGlow, springGlow));
        if (totalGlow > 0.05) {
          const bucketIdx = Math.min(5, Math.floor(totalGlow * 5.99));
          accentBuckets[bucketIdx].push({ x, y, r });
        }
      }

      ctx.fill();

      const bucketAlphas = [0.16, 0.3, 0.46, 0.64, 0.82, 0.98];
      for (let b = 0; b < accentBuckets.length; b++) {
        const list = accentBuckets[b];
        if (list.length === 0) continue;
        ctx.fillStyle = `rgba(${accentRgb[0]},${accentRgb[1]},${accentRgb[2]},${bucketAlphas[b]})`;
        ctx.beginPath();
        for (let k = 0; k < list.length; k++) {
          const pt = list[k];
          ctx.moveTo(pt.x + pt.r, pt.y);
          ctx.arc(pt.x, pt.y, pt.r, 0, TWO_PI);
        }
        ctx.fill();
      }
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      themeObserver.disconnect();
      host.removeEventListener("pointermove", onPointerMove);
      host.removeEventListener("pointerleave", onPointerLeave);
    };
  }, [dots, samplePoints]);

  return (
    <div
      ref={containerRef}
      className={`pointer-events-none relative aspect-[12/5] select-none ${className}`}
      aria-hidden="true"
    >
      <canvas
        ref={canvasRef}
        className="absolute inset-0 block h-full w-full"
      />

      {showHubs && hubCoords.length > 0 && (
        <svg
          viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 block h-full w-full"
        >
          {hubCoords.map((hub, hubIdx) => {
            const pillW = Math.max(
              92,
              Math.min(168, hub.label.length * 7.2 + (hub.metric ? 64 : 32))
            );
            const pillH = 24;
            const px =
              hub.labelAlign === "left" ? hub.x - pillW - 10 : hub.x + 10;
            const py = hub.y + (hub.labelDy ?? -12);

            return (
              <g key={hub.id}>
                {hub.primary && (
                  <circle
                    cx={hub.x}
                    cy={hub.y}
                    r="14"
                    fill="none"
                    stroke="var(--accent)"
                    strokeWidth="1.5"
                    className="forma-node-pulse"
                    style={{
                      transformOrigin: `${hub.x}px ${hub.y}px`,
                      animationDelay: `${(hubIdx * 0.65).toFixed(2)}s`,
                    }}
                  />
                )}
                <circle
                  cx={hub.x}
                  cy={hub.y}
                  r={hub.primary ? 5.2 : 4.2}
                  fill={hub.primary ? "var(--accent)" : "var(--ok)"}
                  stroke="var(--bg)"
                  strokeWidth="2.2"
                />

                {hub.showLabel && (
                  <g
                    transform={`translate(${px}, ${py})`}
                    className="hidden lg:block"
                  >
                    <rect
                      x="0"
                      y="0"
                      width={pillW}
                      height={pillH}
                      rx="12"
                      fill="var(--surface)"
                      stroke="var(--surface-2)"
                      strokeWidth="1"
                    />
                    <circle
                      cx="11"
                      cy="12"
                      r="2.8"
                      fill={hub.primary ? "var(--ok)" : "var(--accent)"}
                    />
                    <text
                      x="19"
                      y="15.5"
                      fill="var(--ink)"
                      fontSize="10.5"
                      fontWeight="600"
                      fontFamily="var(--font-sans)"
                    >
                      {hub.label}
                    </text>
                    {hub.metric && (
                      <text
                        x={pillW - 8}
                        y="15.5"
                        textAnchor="end"
                        fill="var(--ink-3)"
                        fontSize="10"
                        fontWeight="600"
                        fontFamily="var(--font-mono)"
                      >
                        {hub.metric}
                      </text>
                    )}
                  </g>
                )}
              </g>
            );
          })}
        </svg>
      )}
    </div>
  );
}
