import { useEffect, useRef, useState } from "react";

function easeOutExpo(t: number): number {
  return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);
}

function formatBytesInternal(bytes: number, decimals = 2): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB", "TB", "PB"];
  const idx = Math.min(
    units.length - 1,
    Math.floor(Math.log(bytes) / Math.log(1024))
  );
  const val = bytes / Math.pow(1024, idx);
  return `${val.toFixed(idx === 0 ? 0 : decimals)} ${units[idx]}`;
}

export type AnimatedMetricMode = "count" | "currency" | "bytes";

export interface AnimatedMetricProps {
  /** Raw numeric value (integer cents when mode="currency", raw bytes when mode="bytes"). */
  value: number | null | undefined;
  mode?: AnimatedMetricMode;
  symbol?: string;
  prefix?: string;
  suffix?: string;
  duration?: number;
  delayMs?: number;
  className?: string;
}

/**
 * Smooth easeOutExpo tabular numeric counter supporting integer counts, cent-based currency, and formatted bytes.
 */
export function AnimatedMetric({
  value,
  mode = "count",
  symbol = "¥",
  prefix = "",
  suffix = "",
  duration = 480,
  delayMs = 0,
  className = "",
}: AnimatedMetricProps) {
  const safeTarget =
    typeof value === "number" && Number.isFinite(value) ? value : 0;
  const [display, setDisplay] = useState(0);
  const currentRef = useRef(0);
  const firstRunRef = useRef(true);

  useEffect(() => {
    const from = currentRef.current;
    const to = safeTarget;
    if (from === to && !firstRunRef.current) return;

    const effectiveDelay = firstRunRef.current ? delayMs : 0;
    firstRunRef.current = false;

    let rafId = 0;
    let timerId = 0;

    const startAnimation = () => {
      const startTime = performance.now();
      const tick = (now: number) => {
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / duration);
        const nextVal = Math.round(from + (to - from) * easeOutExpo(progress));
        currentRef.current = nextVal;
        setDisplay(nextVal);
        if (progress < 1) {
          rafId = window.requestAnimationFrame(tick);
        } else {
          currentRef.current = to;
          setDisplay(to);
        }
      };
      rafId = window.requestAnimationFrame(tick);
    };

    if (effectiveDelay > 0) {
      timerId = window.setTimeout(startAnimation, effectiveDelay);
    } else {
      startAnimation();
    }

    return () => {
      if (timerId) window.clearTimeout(timerId);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [safeTarget, duration, delayMs]);

  let formatted: string;
  if (mode === "currency") {
    formatted = `${symbol}${(display / 100).toFixed(2)}`;
  } else if (mode === "bytes") {
    formatted = formatBytesInternal(display);
  } else {
    formatted = String(display);
  }

  return (
    <span className={`inline-block font-mono tabular-nums ${className}`}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}
