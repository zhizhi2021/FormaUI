import { useEffect, useRef } from "react";

interface WaveGridPoint {
  col: number;
  row: number;
  u: number;
  v: number;
}

const COLS = 30;
const ROWS = 16;

const WAVE_POINTS: WaveGridPoint[] = (() => {
  const pts: WaveGridPoint[] = [];
  for (let r = 0; r < ROWS; r++) {
    const v = (r / (ROWS - 1)) * 2 - 1;
    for (let c = 0; c < COLS; c++) {
      const u = (c / (COLS - 1)) * 2 - 1;
      pts.push({ col: c, row: r, u, v });
    }
  }
  return pts;
})();

function resolveCssColor(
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
  const d = ctx.getImageData(0, 0, 1, 1).data;
  return [d[0], d[1], d[2]];
}

function mixRgb(
  a: [number, number, number],
  b: [number, number, number],
  ratio: number
): [number, number, number] {
  return [
    Math.round(a[0] * (1 - ratio) + b[0] * ratio),
    Math.round(a[1] * (1 - ratio) + b[1] * ratio),
    Math.round(a[2] * (1 - ratio) + b[2] * ratio),
  ];
}

function rgba(rgb: [number, number, number], alpha: number): string {
  return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha.toFixed(3)})`;
}

export interface SculptedWaveFieldCardProps {
  speed?: number;
  className?: string;
}

/**
 * Pure sculptural 3D kinetic micro-dot wave field canvas with contour splines,
 * gliding optical signal beads, and elastic hover ripple lift.
 */
export function SculptedWaveFieldCard({
  speed = 1,
  className = "",
}: SculptedWaveFieldCardProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 305;
    let height = 288;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const readPalette = () => {
      const isDark =
        document.documentElement.getAttribute("data-theme") === "dark";
      const accent = resolveCssColor("--accent", [37, 99, 235]);
      const ink2 = resolveCssColor(
        "--ink-2",
        isDark ? [196, 204, 218] : [72, 84, 104]
      );
      const waveTint = mixRgb(ink2, accent, isDark ? 0.4 : 0.5);
      return { isDark, accent, waveTint };
    };

    let palette = readPalette();

    const resize = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(180, Math.round(rect.width));
      height = Math.max(200, Math.round(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    const mo = new MutationObserver(() => {
      palette = readPalette();
    });
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme", "data-accent"],
    });

    let pointerX = -9999;
    let pointerY = -9999;
    let hovering = false;
    let tiltX = 0.62;
    let targetTiltX = 0.62;
    let tiltY = -0.18;
    let targetTiltY = -0.18;

    const onPointerEnter = () => {
      hovering = true;
    };
    const onPointerLeave = () => {
      hovering = false;
      pointerX = -9999;
      pointerY = -9999;
      targetTiltX = 0.62;
      targetTiltY = -0.18;
    };
    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointerX = e.clientX - rect.left;
      pointerY = e.clientY - rect.top;
      const nx = (pointerX / Math.max(rect.width, 1)) * 2 - 1;
      const ny = (pointerY / Math.max(rect.height, 1)) * 2 - 1;
      targetTiltY = -0.18 + nx * 0.24;
      targetTiltX = 0.62 + ny * 0.16;
    };

    canvas.addEventListener("pointerenter", onPointerEnter);
    canvas.addEventListener("pointerleave", onPointerLeave);
    canvas.addEventListener("pointermove", onPointerMove);

    let rafId = 0;

    const render = (now: number) => {
      rafId = window.requestAnimationFrame(render);
      if (document.hidden) return;

      const t = now * 0.001 * speed;
      tiltX += (targetTiltX - tiltX) * 0.07;
      tiltY += (targetTiltY - tiltY) * 0.07;

      const cosX = Math.cos(tiltX);
      const sinX = Math.sin(tiltX);
      const cosY = Math.cos(tiltY);
      const sinY = Math.sin(tiltY);

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      const cx = width * 0.5;
      const cy = height * 0.52;
      const spreadX = width * 0.44;
      const spreadZ = height * 0.42;

      const evalHeight = (u: number, v: number) => {
        const w1 = Math.sin(u * 3.1 - t * 1.45 + v * 1.1) * 0.22;
        const w2 = Math.cos(v * 2.6 - t * 1.05 - u * 1.6) * 0.13;
        const envelope = Math.max(0.2, 1 - 0.35 * (u * u + v * v));
        return (w1 + w2) * envelope;
      };

      const project = (u: number, v: number, h: number) => {
        const px = u * 1.15;
        const py = -h * 1.1;
        const pz = v * 0.95;

        const x1 = px * cosY - pz * sinY;
        const z1 = px * sinY + pz * cosY;
        const y2 = py * cosX - z1 * sinX;
        const z2 = py * sinX + z1 * cosX;

        const persp = 1 / (1 - z2 * 0.24);
        return {
          sx: cx + x1 * spreadX * persp,
          sy: cy + y2 * spreadZ * persp,
          z: z2,
        };
      };

      for (const rowIdx of [3, 7, 11, 14]) {
        const v = (rowIdx / (ROWS - 1)) * 2 - 1;
        ctx.beginPath();
        for (let c = 0; c < COLS; c++) {
          const u = (c / (COLS - 1)) * 2 - 1;
          const p = project(u, v, evalHeight(u, v));
          if (c === 0) ctx.moveTo(p.sx, p.sy);
          else ctx.lineTo(p.sx, p.sy);
        }
        ctx.strokeStyle = rgba(
          palette.accent,
          rowIdx === 7
            ? palette.isDark
              ? 0.28
              : 0.22
            : palette.isDark
              ? 0.14
              : 0.1
        );
        ctx.lineWidth = rowIdx === 7 ? 1.15 : 0.8;
        ctx.stroke();
      }

      for (let i = 0; i < WAVE_POINTS.length; i++) {
        const wp = WAVE_POINTS[i];
        const h = evalHeight(wp.u, wp.v);
        const p = project(wp.u, wp.v, h);

        const radialFade = Math.max(
          0,
          1 - (wp.u * wp.u * 0.72 + wp.v * wp.v * 0.82)
        );
        if (radialFade <= 0.04) continue;

        let hoverBoost = 0;
        if (hovering) {
          const dist = Math.hypot(p.sx - pointerX, p.sy - pointerY);
          if (dist < 52) {
            hoverBoost = Math.pow(1 - dist / 52, 2);
          }
        }

        const crest = Math.max(0, Math.min(1, (h + 0.3) / 0.6));
        const depth = Math.max(0, Math.min(1, (p.z + 1) * 0.5));
        const dotR = 0.52 + crest * 0.65 + depth * 0.35 + hoverBoost * 0.9;
        const isCrestAccent = crest > 0.72 || hoverBoost > 0.2;
        const alpha =
          radialFade *
          (isCrestAccent
            ? Math.min(0.95, 0.35 + crest * 0.45 + hoverBoost * 0.42)
            : (palette.isDark ? 0.16 : 0.14) + crest * 0.34 + depth * 0.16);

        ctx.beginPath();
        ctx.arc(p.sx, p.sy - hoverBoost * 5, dotR, 0, Math.PI * 2);
        ctx.fillStyle = isCrestAccent
          ? rgba(palette.accent, alpha)
          : rgba(palette.waveTint, alpha);
        ctx.fill();
      }

      const streamRows = [-0.46, 0.0, 0.42];
      for (let s = 0; s < streamRows.length; s++) {
        const v = streamRows[s];
        const progress = (t * (0.28 + s * 0.05) + s * 0.33) % 1;
        const u = progress * 1.84 - 0.92;
        const h = evalHeight(u, v);
        const p = project(u, v, h);
        const edgeFade = Math.sin(progress * Math.PI);
        const pulse = 0.5 + 0.5 * Math.sin(t * 2.8 + s * 1.9);

        ctx.beginPath();
        ctx.arc(p.sx, p.sy, 4.2 + pulse * 2.8, 0, Math.PI * 2);
        ctx.strokeStyle = rgba(palette.accent, (0.16 + pulse * 0.24) * edgeFade);
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(p.sx, p.sy, 2.2, 0, Math.PI * 2);
        ctx.fillStyle = rgba(palette.accent, 0.92 * edgeFade);
        ctx.fill();
      }

      ctx.restore();
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      mo.disconnect();
      canvas.removeEventListener("pointerenter", onPointerEnter);
      canvas.removeEventListener("pointerleave", onPointerLeave);
      canvas.removeEventListener("pointermove", onPointerMove);
    };
  }, [speed]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`relative flex h-full min-h-[240px] w-full items-center justify-center overflow-hidden rounded-card-xl bg-surface select-none transition-colors duration-350 ease-atelier ${className}`}
    >
      <canvas ref={canvasRef} className="block h-full w-full cursor-pointer" />
    </div>
  );
}
