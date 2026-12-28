import { useEffect, useRef } from "react";

interface RibbonPoint {
  u: number;
  v: number;
  phase: number;
}

function buildInfinityRibbon(): RibbonPoint[] {
  const pts: RibbonPoint[] = [];
  const uSteps = 96;
  const vSteps = 7;
  for (let ui = 0; ui < uSteps; ui++) {
    const u = (ui / uSteps) * Math.PI * 2;
    for (let vi = 0; vi < vSteps; vi++) {
      const v = (vi / (vSteps - 1)) * 2 - 1;
      pts.push({
        u,
        v,
        phase: (ui * 0.19 + vi * 0.43) % (Math.PI * 2),
      });
    }
  }
  return pts;
}

const RIBBON_POINTS = buildInfinityRibbon();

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

function sampleInfinity3D(u: number, v: number, t: number) {
  const sinU = Math.sin(u);
  const cosU = Math.cos(u);
  const denom = 1 + sinU * sinU;

  const cx = (1.18 * cosU) / denom;
  const cy = (0.98 * sinU * cosU) / denom;
  const cz = 0.34 * sinU;

  const twist = u * 0.5 + t * 0.35;
  const halfWidth = 0.19;
  const ox = Math.sin(twist) * v * halfWidth * 0.45;
  const oy = Math.cos(twist) * v * halfWidth;
  const oz = Math.sin(twist) * v * halfWidth;

  return { x: cx + ox, y: cy + oy, z: cz + oz };
}

export interface SculptedInfinityCardProps {
  beadCount?: number;
  speed?: number;
  className?: string;
}

/**
 * Pure sculptural 3D micro-dot Infinity / Möbius Ribbon canvas with orbiting signal beads & cursor parallax.
 */
export function SculptedInfinityCard({
  beadCount = 3,
  speed = 1,
  className = "",
}: SculptedInfinityCardProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 305;
    let height = 245;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const readPalette = () => {
      const isDark =
        document.documentElement.getAttribute("data-theme") === "dark";
      const accent = resolveCssColor("--accent", [37, 99, 235]);
      const ink2 = resolveCssColor(
        "--ink-2",
        isDark ? [196, 204, 218] : [72, 84, 104]
      );
      const ribbonTint = mixRgb(ink2, accent, isDark ? 0.42 : 0.52);
      return { isDark, accent, ribbonTint };
    };

    let palette = readPalette();

    const resize = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(180, Math.round(rect.width));
      height = Math.max(190, Math.round(rect.height));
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

    let tiltX = 0.24;
    let tiltY = 0;
    let targetTiltX = 0.24;
    let targetTiltY = 0;
    let pointerX = -9999;
    let pointerY = -9999;
    let hovering = false;

    const onPointerEnter = () => {
      hovering = true;
    };
    const onPointerLeave = () => {
      hovering = false;
      pointerX = -9999;
      pointerY = -9999;
      targetTiltX = 0.24;
      targetTiltY = 0;
    };
    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointerX = e.clientX - rect.left;
      pointerY = e.clientY - rect.top;
      const nx = (pointerX / Math.max(rect.width, 1)) * 2 - 1;
      const ny = (pointerY / Math.max(rect.height, 1)) * 2 - 1;
      targetTiltY = nx * 0.42;
      targetTiltX = 0.24 + ny * 0.28;
    };

    canvas.addEventListener("pointerenter", onPointerEnter);
    canvas.addEventListener("pointerleave", onPointerLeave);
    canvas.addEventListener("pointermove", onPointerMove);

    let rafId = 0;
    const safeBeads = Math.max(0, Math.min(8, Math.round(beadCount)));

    const render = (now: number) => {
      rafId = window.requestAnimationFrame(render);
      if (document.hidden) return;

      const t = now * 0.001 * speed;
      tiltX += (targetTiltX - tiltX) * 0.08;
      tiltY += (targetTiltY - tiltY) * 0.08;

      const rotY = Math.sin(t * 0.42) * 0.28 + tiltY;
      const rotX = Math.cos(t * 0.31) * 0.12 + tiltX;
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      const cx = width * 0.5;
      const cy = height * 0.5;
      const scaleUnit = Math.min(width * 0.36, height * 0.56);

      const project3D = (pt: { x: number; y: number; z: number }) => {
        const x1 = pt.x * cosY - pt.z * sinY;
        const z1 = pt.x * sinY + pt.z * cosY;
        const y2 = pt.y * cosX - z1 * sinX;
        const z2 = pt.y * sinX + z1 * cosX;
        const persp = 1 / (1 - z2 * 0.24);
        return {
          sx: cx + x1 * scaleUnit * persp,
          sy: cy + y2 * scaleUnit * persp,
          z: z2,
        };
      };

      ctx.beginPath();
      const spineSteps = 120;
      for (let i = 0; i <= spineSteps; i++) {
        const u = (i / spineSteps) * Math.PI * 2;
        const p = project3D(sampleInfinity3D(u, 0, t));
        if (i === 0) ctx.moveTo(p.sx, p.sy);
        else ctx.lineTo(p.sx, p.sy);
      }
      ctx.strokeStyle = rgba(palette.accent, palette.isDark ? 0.2 : 0.14);
      ctx.lineWidth = 1;
      ctx.stroke();

      const projected: Array<{
        sx: number;
        sy: number;
        z: number;
        edgeFactor: number;
        wave: number;
      }> = [];

      const flowShift = t * 0.55;
      for (let i = 0; i < RIBBON_POINTS.length; i++) {
        const rp = RIBBON_POINTS[i];
        const uMoved = (rp.u + flowShift) % (Math.PI * 2);
        const pos = sampleInfinity3D(uMoved, rp.v, t);
        const p = project3D(pos);
        const edgeFactor = Math.abs(rp.v);
        const wave = 0.5 + 0.5 * Math.sin(uMoved * 2 - t * 2.2);
        projected.push({ sx: p.sx, sy: p.sy, z: p.z, edgeFactor, wave });
      }

      projected.sort((a, b) => a.z - b.z);

      for (let i = 0; i < projected.length; i++) {
        const pt = projected[i];
        const depth = Math.max(0, Math.min(1, (pt.z + 0.65) / 1.3));

        let hoverBoost = 0;
        if (hovering) {
          const dist = Math.hypot(pt.sx - pointerX, pt.sy - pointerY);
          if (dist < 48) {
            hoverBoost = Math.pow(1 - dist / 48, 2);
          }
        }

        const isEdge = pt.edgeFactor > 0.72;
        const dotR =
          (isEdge ? 0.72 : 0.52) + depth * 0.58 + hoverBoost * 0.85;
        const useAccent = hoverBoost > 0.18 || (isEdge && pt.wave > 0.76);
        const alpha = useAccent
          ? Math.min(0.95, 0.34 + depth * 0.45 + hoverBoost * 0.45)
          : (palette.isDark ? 0.16 : 0.14) + depth * (isEdge ? 0.48 : 0.3);

        ctx.beginPath();
        ctx.arc(pt.sx, pt.sy, dotR, 0, Math.PI * 2);
        ctx.fillStyle = useAccent
          ? rgba(palette.accent, alpha)
          : rgba(palette.ribbonTint, alpha);
        ctx.fill();
      }

      for (let b = 0; b < safeBeads; b++) {
        const uBead = (t * 0.95 + (b * Math.PI * 2) / safeBeads) % (Math.PI * 2);
        const p = project3D(sampleInfinity3D(uBead, 0, t));
        const depth = Math.max(0.25, Math.min(1, (p.z + 0.65) / 1.3));
        const pulse = 0.5 + 0.5 * Math.sin(t * 2.6 + b * 2.1);

        ctx.beginPath();
        ctx.arc(p.sx, p.sy, 4.2 + pulse * 3.2, 0, Math.PI * 2);
        ctx.strokeStyle = rgba(palette.accent, (0.16 + pulse * 0.24) * depth);
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(p.sx, p.sy, 2.35, 0, Math.PI * 2);
        ctx.fillStyle = rgba(palette.accent, 0.95 * depth);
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
  }, [beadCount, speed]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`relative flex h-full min-h-[210px] w-full items-center justify-center overflow-hidden rounded-card-xl bg-surface select-none transition-colors duration-350 ease-atelier ${className}`}
    >
      <canvas ref={canvasRef} className="block h-full w-full cursor-pointer" />
    </div>
  );
}
