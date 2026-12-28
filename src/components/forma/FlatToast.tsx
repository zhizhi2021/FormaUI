import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { StatusTone } from "./StatusBadge";

export interface FlatToastItem {
  id: string;
  title: string;
  description?: string;
  tone?: StatusTone;
  duration?: number;
  actionLabel?: string;
  onAction?: () => void;
  closing?: boolean;
}

export type FlatToastInput = Omit<FlatToastItem, "id" | "closing">;

const MAX_VISIBLE_TOASTS = 3;
const EXIT_DURATION_MS = 200;

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export function useFormaToast() {
  const [toasts, setToasts] = useState<FlatToastItem[]>([]);
  const seqRef = useRef(0);
  const exitTimersRef = useRef<Map<string, number>>(new Map());

  useEffect(() => {
    const timers = exitTimersRef.current;
    return () => {
      timers.forEach((timerId) => window.clearTimeout(timerId));
      timers.clear();
    };
  }, []);

  const dismiss = useCallback((id: string) => {
    if (prefersReducedMotion()) {
      const existing = exitTimersRef.current.get(id);
      if (existing !== undefined) {
        window.clearTimeout(existing);
        exitTimersRef.current.delete(id);
      }
      setToasts((prev) => prev.filter((item) => item.id !== id));
      return;
    }

    setToasts((prev) => {
      const target = prev.find((item) => item.id === id);
      if (!target || target.closing) return prev;
      return prev.map((item) =>
        item.id === id ? { ...item, closing: true } : item,
      );
    });

    if (exitTimersRef.current.has(id)) return;
    const timer = window.setTimeout(() => {
      exitTimersRef.current.delete(id);
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, EXIT_DURATION_MS);
    exitTimersRef.current.set(id, timer);
  }, []);

  const clear = useCallback(() => {
    exitTimersRef.current.forEach((timerId) => window.clearTimeout(timerId));
    exitTimersRef.current.clear();
    setToasts([]);
  }, []);

  const push = useCallback((input: FlatToastInput) => {
    seqRef.current += 1;
    const id = `forma-toast-${seqRef.current}`;
    const defaultDuration =
      input.tone === "danger" || input.tone === "warn" ? 4500 : 3200;
    const next: FlatToastItem = {
      tone: "neutral",
      duration: defaultDuration,
      ...input,
      id,
    };
    setToasts((prev) => [next, ...prev].slice(0, MAX_VISIBLE_TOASTS));
    return id;
  }, []);

  return { toasts, push, dismiss, clear };
}

const TONE_SURFACE: Record<StatusTone, string> = {
  neutral: "bg-surface-2 text-ink",
  accent: "bg-accent text-accent-fg",
  ok: "bg-ok-soft text-ok",
  warn: "bg-warn-soft text-warn",
  danger: "bg-danger-soft text-danger",
};

function MoodFace({ tone }: { tone: StatusTone }) {
  if (tone === "ok") {
    return (
      <svg
        width="26"
        height="26"
        viewBox="0 0 28 28"
        fill="none"
        aria-hidden="true"
        className="forma-face-hop shrink-0"
      >
        <rect
          x="2"
          y="2"
          width="24"
          height="24"
          rx="9"
          fill="currentColor"
          fillOpacity="0.14"
        />
        <g className="forma-eye-blink">
          <circle cx="10.2" cy="11.6" r="1.65" fill="currentColor" />
          <circle cx="17.8" cy="11.6" r="1.65" fill="currentColor" />
        </g>
        <path
          d="M9.6 16.4c1.2 2 2.7 2.8 4.4 2.8s3.2-.8 4.4-2.8"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (tone === "accent") {
    return (
      <svg
        width="26"
        height="26"
        viewBox="0 0 28 28"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          x="2"
          y="3"
          width="24"
          height="22"
          rx="8.5"
          fill="currentColor"
          fillOpacity="0.18"
        />
        <g className="forma-face-look">
          <g className="forma-eye-blink">
            <rect
              x="8.8"
              y="10.2"
              width="3.2"
              height="4.4"
              rx="1.6"
              fill="currentColor"
            />
            <rect
              x="16"
              y="10.2"
              width="3.2"
              height="4.4"
              rx="1.6"
              fill="currentColor"
            />
          </g>
        </g>
        <path
          d="M11 18.2c1 1.1 2 1.6 3 1.6s2-.5 3-1.6"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (tone === "warn") {
    return (
      <svg
        width="26"
        height="26"
        viewBox="0 0 28 28"
        fill="none"
        aria-hidden="true"
        className="forma-face-tilt shrink-0"
      >
        <rect
          x="2"
          y="2"
          width="24"
          height="24"
          rx="9"
          fill="currentColor"
          fillOpacity="0.14"
        />
        <circle cx="10.2" cy="11.4" r="1.8" fill="currentColor" />
        <circle cx="17.8" cy="11.4" r="1.8" fill="currentColor" />
        <circle
          cx="14"
          cy="17.6"
          r="2.1"
          stroke="currentColor"
          strokeWidth="2"
        />
      </svg>
    );
  }

  if (tone === "danger") {
    return (
      <svg
        width="26"
        height="26"
        viewBox="0 0 28 28"
        fill="none"
        aria-hidden="true"
        className="forma-face-shake shrink-0"
      >
        <rect
          x="2"
          y="2"
          width="24"
          height="24"
          rx="9"
          fill="currentColor"
          fillOpacity="0.14"
        />
        <path
          d="M8.8 10l2.8 2.8M11.6 10l-2.8 2.8M16.4 10l2.8 2.8M19.2 10l-2.8 2.8"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
        <path
          d="M10.2 18.6c1.2-1.4 2.5-2 3.8-2s2.6.6 3.8 2"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  return (
    <svg
      width="26"
      height="26"
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect
        x="2"
        y="2"
        width="24"
        height="24"
        rx="9"
        fill="currentColor"
        fillOpacity="0.1"
      />
      <g className="forma-eye-blink">
        <circle cx="10.2" cy="12" r="1.6" fill="currentColor" />
        <circle cx="17.8" cy="12" r="1.6" fill="currentColor" />
      </g>
      <path
        d="M11 17.4h6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export interface FlatToastViewportProps {
  toasts: FlatToastItem[];
  onDismiss: (id: string) => void;
  position?: "top" | "bottom";
  className?: string;
}

export function FlatToastViewport({
  toasts,
  onDismiss,
  position = "top",
  className = "",
}: FlatToastViewportProps) {
  const [paused, setPaused] = useState(false);
  const active = toasts[0];

  useEffect(() => {
    if (!active) setPaused(false);
  }, [active]);

  useEffect(() => {
    if (!active || active.closing || paused) return;
    const duration = active.duration ?? 3200;
    if (duration <= 0) return;
    const timer = window.setTimeout(() => onDismiss(active.id), duration);
    return () => window.clearTimeout(timer);
  }, [active, paused, onDismiss]);

  if (!active || typeof document === "undefined") return null;

  const tone = active.tone ?? "neutral";
  const posClass = position === "top" ? "top-4 sm:top-[76px]" : "bottom-5";

  return createPortal(
    <div
      aria-live="polite"
      aria-relevant="additions text"
      className={`pointer-events-none fixed ${posClass} left-1/2 z-[70] flex w-[calc(100vw-2rem)] max-w-md -translate-x-1/2 justify-center ${className}`}
    >
      <div
        key={active.id}
        role="status"
        title={
          document.documentElement.lang === "en-US"
            ? "Click to dismiss"
            : document.documentElement.lang === "ru-RU"
            ? "Нажмите, чтобы закрыть"
            : document.documentElement.lang === "zh-TW"
            ? "點擊關閉"
            : "点击关闭"
        }
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onClick={(e) => {
          const target = e.target as HTMLElement | null;
          if (target?.closest("button")) return;
          onDismiss(active.id);
        }}
        className={[
          active.closing
            ? "forma-mood-out pointer-events-none"
            : "forma-mood-in forma-action pointer-events-auto cursor-pointer",
          "flex max-w-full items-center gap-3 rounded-[20px] py-2 pr-4 pl-2.5 outline-[3px] outline-bg",
          TONE_SURFACE[tone],
        ].join(" ")}
      >
        <MoodFace tone={tone} />

        <div className="min-w-0">
          <div className="truncate text-[13px] leading-snug font-semibold tracking-tight">
            {active.title}
          </div>
          {active.description && (
            <div className="truncate text-[11px] leading-snug opacity-75">
              {active.description}
            </div>
          )}
        </div>

        {active.actionLabel && active.onAction && (
          <button
            type="button"
            onClick={() => {
              active.onAction?.();
              onDismiss(active.id);
            }}
            className="ml-1 shrink-0 cursor-pointer rounded-full bg-current/14 px-3 py-1 text-[11px] font-semibold forma-action hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
          >
            {active.actionLabel}
          </button>
        )}
      </div>
    </div>,
    document.body
  );
}
