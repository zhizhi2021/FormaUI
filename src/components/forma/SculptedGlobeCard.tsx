import { useEffect, useMemo, useRef } from "react";
import { isLandCoordinate } from "./worldLandData";

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface LandDot extends Vec3 {
  phase: number;
}

export interface GlobeHubPoint {
  id: string;
  lon: number;
  lat: number;
}

export interface SculptedGlobeCardProps {
  hubs?: GlobeHubPoint[];
  arcs?: Array<[string, string]>;
  initialLon?: number;
  autoRotateSpeed?: number;
  showGraticule?: boolean;
  className?: string;
}

const DEG = Math.PI / 180;

const DEFAULT_HUBS: GlobeHubPoint[] = [
  { id: "hkg", lon: 114.2, lat: 22.3 },
  { id: "tyo", lon: 139.7, lat: 35.7 },
  { id: "sin", lon: 103.8, lat: 1.3 },
  { id: "syd", lon: 151.2, lat: -33.9 },
  { id: "fra", lon: 8.7, lat: 50.1 },
  { id: "lon", lon: -0.1, lat: 51.5 },
  { id: "nyc", lon: -74.0, lat: 40.7 },
  { id: "sjc", lon: -122.1, lat: 37.4 },
];

const DEFAULT_ARCS: Array<[string, string]> = [
  ["hkg", "tyo"],
  ["hkg", "sin"],
  ["sin", "syd"],
  ["tyo", "sjc"],
  ["sjc", "nyc"],
  ["nyc", "lon"],
  ["lon", "fra"],
  ["fra", "sin"],
];

function latLonToVec3(lonDeg: number, latDeg: number): Vec3 {
  const lat = latDeg * DEG;
  const lon = lonDeg * DEG;
  const cosLat = Math.cos(lat);
  return {
    x: cosLat * Math.sin(lon),
    y: -Math.sin(lat),
    z: cosLat * Math.cos(lon),
  };
}

function buildLandDots(samples = 4600): LandDot[] {
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  const dots: LandDot[] = [];
  for (let i = 0; i < samples; i++) {
    const sinLat = 1 - (i / (samples - 1)) * 2;
    const latDeg = Math.asin(Math.max(-1, Math.min(1, sinLat))) / DEG;
    if (latDeg > 82 || latDeg < -58) continue;
    const rawLon = ((goldenAngle * i) % (Math.PI * 2)) / DEG;
    const lonDeg = rawLon > 180 ? rawLon - 360 : rawLon;
    if (!isLandCoordinate(lonDeg, latDeg)) continue;
    const v = latLonToVec3(lonDeg, latDeg);
    dots.push({ ...v, phase: (i * 0.41) % (Math.PI * 2) });
  }
  return dots;
}

const LAND_DOTS = buildLandDots(4600);

function buildGeodesicArc(a: Vec3, b: Vec3, segments = 34): Vec3[] {
  const dot = Math.max(-1, Math.min(1, a.x * b.x + a.y * b.y + a.z * b.z));
  const omega = Math.acos(dot);
  const sinOmega = Math.sin(omega);
  const liftMax = 0.08 + (omega / Math.PI) * 0.15;
  const pts: Vec3[] = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    let x: number;
    let y: number;
    let z: number;
    if (sinOmega < 1e-4) {
      x = a.x + (b.x - a.x) * t;
      y = a.y + (b.y - a.y) * t;
      z = a.z + (b.z - a.z) * t;
    } else {
      const k1 = Math.sin((1 - t) * omega) / sinOmega;
      const k2 = Math.sin(t * omega) / sinOmega;
      x = a.x * k1 + b.x * k2;
      y = a.y * k1 + b.y * k2;
      z = a.z * k1 + b.z * k2;
    }
    const lift = 1 + Math.sin(t * Math.PI) * liftMax;
    pts.push({ x: x * lift, y: y * lift, z: z * lift });
  }
  return pts;
}

const GRATICULE_LINES: Vec3[][] = (() => {
  const lines: Vec3[][] = [];
  for (const lat of [-45, 0, 45]) {
    const pts: Vec3[] = [];
    for (let lon = -180; lon <= 180; lon += 6) {
      pts.push(latLonToVec3(lon, lat));
    }
    lines.push(pts);
  }
  for (let lon = -180; lon < 180; lon += 45) {
    const pts: Vec3[] = [];
    for (let lat = -84; lat <= 84; lat += 6) {
      pts.push(latLonToVec3(lon, lat));
    }
    lines.push(pts);
  }
  return lines;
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

function rotatePoint(
  p: Vec3,
  cosY: number,
  sinY: number,
  cosX: number,
  sinX: number
): Vec3 {
  const x1 = p.x * cosY - p.z * sinY;
  const z1 = p.x * sinY + p.z * cosY;
  const y2 = p.y * cosX - z1 * sinX;
  const z2 = p.y * sinX + z1 * cosX;
  return { x: x1, y: y2, z: z2 };
}

export function SculptedGlobeCard({
  hubs = DEFAULT_HUBS,
  arcs = DEFAULT_ARCS,
  initialLon = 108,
  autoRotateSpeed = 0.002,
  showGraticule = true,
  className = "",
}: SculptedGlobeCardProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const globeHubs = useMemo(
    () =>
      hubs.map((h, idx) => ({
        id: h.id,
        ...latLonToVec3(h.lon, h.lat),
        phase: idx * 0.9,
      })),
    [hubs]
  );

  const geodesicArcs = useMemo(() => {
    const map = new Map(globeHubs.map((h) => [h.id, h]));
    return arcs.flatMap(([fromId, toId], idx) => {
      const from = map.get(fromId);
      const to = map.get(toId);
      if (!from || !to) return [];
      return [
        {
          points: buildGeodesicArc(from, to, 34),
          offset: (idx * 0.17) % 1,
        },
      ];
    });
  }, [globeHubs, arcs]);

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
      const landTint = mixRgb(ink2, accent, isDark ? 0.32 : 0.44);
      return { isDark, accent, landTint };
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

    const BASE_TILT_X = -0.34;
    let rotY = initialLon * DEG;
    let rotX = BASE_TILT_X;
    let targetTiltX = BASE_TILT_X;
    let velY = autoRotateSpeed;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let pointerX = -9999;
    let pointerY = -9999;
    let hovering = false;

    const onPointerEnter = () => {
      hovering = true;
    };
    const onPointerLeave = () => {
      hovering = false;
      dragging = false;
      pointerX = -9999;
      pointerY = -9999;
      targetTiltX = BASE_TILT_X;
    };
    const onPointerDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      canvas.setPointerCapture?.(e.pointerId);
    };
    const onPointerUp = (e: PointerEvent) => {
      dragging = false;
      canvas.releasePointerCapture?.(e.pointerId);
    };
    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointerX = e.clientX - rect.left;
      pointerY = e.clientY - rect.top;
      const ny = (pointerY / Math.max(rect.height, 1)) * 2 - 1;

      if (dragging) {
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        lastX = e.clientX;
        lastY = e.clientY;
        velY = -dx * 0.0065;
        rotY += velY;
        targetTiltX = Math.max(-0.9, Math.min(0.9, targetTiltX - dy * 0.005));
      } else {
        targetTiltX = BASE_TILT_X - ny * 0.14;
      }
    };

    canvas.addEventListener("pointerenter", onPointerEnter);
    canvas.addEventListener("pointerleave", onPointerLeave);
    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointerup", onPointerUp);
    canvas.addEventListener("pointercancel", onPointerUp);
    canvas.addEventListener("pointermove", onPointerMove);

    let rafId = 0;
    let lastTime = performance.now();

    const render = (now: number) => {
      rafId = window.requestAnimationFrame(render);
      if (document.hidden) {
        lastTime = now;
        return;
      }

      const dt = Math.min((now - lastTime) / 16.667, 2.5);
      lastTime = now;
      const t = now * 0.001;

      if (!dragging) {
        rotY += velY * dt;
        velY += (autoRotateSpeed - velY) * 0.032 * dt;
      }
      rotX += (targetTiltX - rotX) * 0.075 * dt;

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      const cx = width * 0.5;
      const cy = height * 0.5;
      const r = Math.min(width, height) * 0.4;

      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);

      // Soft glacier-tinted ocean sphere disc + hairline rim
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = rgba(palette.accent, palette.isDark ? 0.09 : 0.055);
      ctx.fill();
      ctx.strokeStyle = rgba(palette.accent, palette.isDark ? 0.22 : 0.16);
      ctx.lineWidth = 1;
      ctx.stroke();

      // Front-hemisphere latitude & longitude graticule
      if (showGraticule) {
        ctx.lineWidth = 0.6;
        for (let li = 0; li < GRATICULE_LINES.length; li++) {
          const line = GRATICULE_LINES[li];
          const isEquator = li === 1;
          ctx.beginPath();
          let penDown = false;
          for (let pi = 0; pi < line.length; pi++) {
            const rp = rotatePoint(line[pi], cosY, sinY, cosX, sinX);
            if (rp.z > -0.02) {
              const sx = cx + rp.x * r;
              const sy = cy + rp.y * r;
              if (!penDown) {
                ctx.moveTo(sx, sy);
                penDown = true;
              } else {
                ctx.lineTo(sx, sy);
              }
            } else {
              penDown = false;
            }
          }
          ctx.strokeStyle = rgba(
            palette.accent,
            isEquator
              ? palette.isDark
                ? 0.2
                : 0.14
              : palette.isDark
                ? 0.11
                : 0.08
          );
          ctx.stroke();
        }
      }

      // Back-hemisphere continent micro-dots
      for (let i = 0; i < LAND_DOTS.length; i++) {
        const d = LAND_DOTS[i];
        const rp = rotatePoint(d, cosY, sinY, cosX, sinX);
        if (rp.z >= 0) continue;
        const sx = cx + rp.x * r;
        const sy = cy + rp.y * r;
        const backDepth = 1 + rp.z;
        ctx.beginPath();
        ctx.arc(sx, sy, 0.46 + backDepth * 0.18, 0, Math.PI * 2);
        ctx.fillStyle = rgba(palette.landTint, 0.08 * (0.4 + backDepth * 0.6));
        ctx.fill();
      }

      // Front-hemisphere continent micro-dots
      for (let i = 0; i < LAND_DOTS.length; i++) {
        const d = LAND_DOTS[i];
        const rp = rotatePoint(d, cosY, sinY, cosX, sinX);
        if (rp.z < 0) continue;

        const sx = cx + rp.x * r;
        const sy = cy + rp.y * r;
        const front = Math.pow(rp.z, 0.58);

        let hoverBoost = 0;
        if (hovering) {
          const dist = Math.hypot(sx - pointerX, sy - pointerY);
          if (dist < 46) {
            hoverBoost = Math.pow(1 - dist / 46, 2);
          }
        }

        const dotR = 0.56 + front * 0.58 + hoverBoost * 0.8;
        const useAccent = hoverBoost > 0.2;
        const alpha = useAccent
          ? 0.42 + hoverBoost * 0.52
          : (palette.isDark ? 0.26 : 0.22) +
            front * (palette.isDark ? 0.48 : 0.42);

        ctx.beginPath();
        ctx.arc(sx, sy, dotR, 0, Math.PI * 2);
        ctx.fillStyle = useAccent
          ? rgba(palette.accent, alpha)
          : rgba(palette.landTint, alpha);
        ctx.fill();
      }

      // 3D great-circle geodesic flight arcs & travelling pulses
      for (let ai = 0; ai < geodesicArcs.length; ai++) {
        const arc = geodesicArcs[ai];
        const pts = arc.points;
        const projectedArc: Array<{ sx: number; sy: number; z: number }> = [];
        let visibleCount = 0;

        for (let pi = 0; pi < pts.length; pi++) {
          const rp = rotatePoint(pts[pi], cosY, sinY, cosX, sinX);
          if (rp.z > 0.04) visibleCount++;
          projectedArc.push({ sx: cx + rp.x * r, sy: cy + rp.y * r, z: rp.z });
        }
        if (visibleCount < 4) continue;

        ctx.beginPath();
        let penDown = false;
        for (let pi = 0; pi < projectedArc.length; pi++) {
          const pt = projectedArc[pi];
          if (pt.z > 0.04) {
            if (!penDown) {
              ctx.moveTo(pt.sx, pt.sy);
              penDown = true;
            } else {
              ctx.lineTo(pt.sx, pt.sy);
            }
          } else {
            penDown = false;
          }
        }
        ctx.strokeStyle = rgba(palette.accent, palette.isDark ? 0.3 : 0.24);
        ctx.lineWidth = 0.9;
        ctx.stroke();

        const progress = (t * 0.24 + arc.offset) % 1;
        const idxFloat = progress * (projectedArc.length - 1);
        const idx0 = Math.floor(idxFloat);
        const idx1 = Math.min(projectedArc.length - 1, idx0 + 1);
        const frac = idxFloat - idx0;
        const p0 = projectedArc[idx0];
        const p1 = projectedArc[idx1];
        const pz = p0.z + (p1.z - p0.z) * frac;
        if (pz > 0.08) {
          const px = p0.sx + (p1.sx - p0.sx) * frac;
          const py = p0.sy + (p1.sy - p0.sy) * frac;
          ctx.beginPath();
          ctx.arc(px, py, 1.75, 0, Math.PI * 2);
          ctx.fillStyle = rgba(palette.accent, 0.9);
          ctx.fill();
        }
      }

      // Global hub beacons with calm breathing rings
      for (let hi = 0; hi < globeHubs.length; hi++) {
        const hub = globeHubs[hi];
        const rp = rotatePoint(hub, cosY, sinY, cosX, sinX);
        if (rp.z < 0.08) continue;

        const sx = cx + rp.x * r;
        const sy = cy + rp.y * r;
        const vis = Math.min(1, (rp.z - 0.08) / 0.35);
        const breath = 0.5 + 0.5 * Math.sin(t * 2.0 + hub.phase);

        ctx.beginPath();
        ctx.arc(sx, sy, 3.6 + breath * 2.8, 0, Math.PI * 2);
        ctx.strokeStyle = rgba(palette.accent, (0.14 + breath * 0.24) * vis);
        ctx.lineWidth = 0.95;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(sx, sy, 2.1, 0, Math.PI * 2);
        ctx.fillStyle = rgba(palette.accent, 0.92 * vis);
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
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("pointercancel", onPointerUp);
      canvas.removeEventListener("pointermove", onPointerMove);
    };
  }, [globeHubs, geodesicArcs, initialLon, autoRotateSpeed, showGraticule]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`relative flex h-full min-h-[220px] w-full items-center justify-center overflow-hidden rounded-card-xl bg-surface select-none transition-colors duration-350 ease-atelier ${className}`}
    >
      <canvas
        ref={canvasRef}
        className="block h-full w-full cursor-grab active:cursor-grabbing"
      />
    </div>
  );
}
