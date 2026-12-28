import { useId, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import {
  useAnimatedOverlay,
  useBottomSheetDrag,
  useMediaQuery,
} from "./overlayUtils";

export interface FlatModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  size?: "sm" | "md" | "lg";
  /** Desktop (>=768px) shows centered dialog; mobile (<768px) slides up as bottom drawer. Defaults to true. */
  responsive?: boolean;
  dismissible?: boolean;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<FlatModalProps["size"]>, string> = {
  sm: "max-w-[min(24rem,calc(100vw-2rem))]",
  md: "max-w-[min(32rem,calc(100vw-2rem))]",
  lg: "max-w-[min(42rem,calc(100vw-2rem))]",
};

export function FlatModal({
  open,
  onClose,
  title,
  description,
  size = "md",
  responsive = true,
  dismissible = true,
  children,
  footer,
  className = "",
}: FlatModalProps) {
  const panelRef = useRef<HTMLDivElement | null>(null);
  const titleId = useId();
  const descId = useId();
  const isDesktop = useMediaQuery("(min-width: 768px)");
  const asBottomDrawer = responsive && !isDesktop;

  const { mounted, state } = useAnimatedOverlay({
    open,
    onClose,
    exitMs: asBottomDrawer ? 210 : 165,
    dismissible,
    focusRef: panelRef,
  });

  const { dragY, dragging, handleProps } = useBottomSheetDrag(
    asBottomDrawer && open && dismissible,
    onClose
  );

  if (!mounted || typeof document === "undefined") return null;

  return createPortal(
    <div
      className={[
        "fixed inset-0 z-50 flex overscroll-contain",
        asBottomDrawer ? "items-end justify-center" : "items-center justify-center p-4",
      ].join(" ")}
    >
      <div
        aria-hidden="true"
        data-state={state}
        onClick={() => {
          if (dismissible) onClose();
        }}
        className="forma-overlay-backdrop fixed inset-0 bg-scrim"
      />

      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descId : undefined}
        tabIndex={-1}
        data-state={state}
        data-side={asBottomDrawer ? "bottom" : undefined}
        style={
          asBottomDrawer && (dragging || dragY > 0)
            ? {
                transform: `translate3d(0, ${dragY}px, 0)`,
                animation: "none",
                transition: dragging ? "none" : "transform 220ms var(--ease-atelier)",
              }
            : undefined
        }
        className={[
          "relative z-10 flex w-full flex-col overflow-hidden bg-surface text-ink outline-none",
          asBottomDrawer
            ? "forma-drawer-panel max-h-[90dvh] rounded-t-[28px] rounded-b-none border-t border-surface-2 pb-[env(safe-area-inset-bottom)]"
            : `forma-modal-desktop rounded-card-xl border border-surface-2 ${SIZE_CLASSES[size]}`,
          className,
        ].join(" ")}
      >
        {asBottomDrawer && (
          <div
            {...handleProps}
            aria-hidden="true"
            className="flex touch-none select-none justify-center pt-3 pb-1 cursor-grab active:cursor-grabbing"
          >
            <span className="h-1.5 w-11 rounded-full bg-surface-3" />
          </div>
        )}

        <div
          className={[
            "flex items-start justify-between gap-4 border-b border-surface-2 px-6 pb-4 sm:px-7",
            asBottomDrawer ? "pt-2.5" : "pt-5 sm:pt-6",
          ].join(" ")}
        >
          <div className="min-w-0">
            <h3 id={titleId} className="text-lg font-semibold tracking-tight text-ink">
              {title}
            </h3>
            {description && (
              <p id={descId} className="mt-1 text-xs leading-relaxed text-ink-2">
                {description}
              </p>
            )}
          </div>
          {dismissible && (
            <button
              type="button"
              aria-label={
                typeof document !== "undefined" && document.documentElement.lang === "en-US"
                  ? "Close dialog"
                  : typeof document !== "undefined" && document.documentElement.lang === "ru-RU"
                  ? "Закрыть окно"
                  : typeof document !== "undefined" && document.documentElement.lang === "zh-TW"
                  ? "關閉視窗"
                  : "关闭弹窗"
              }
              onClick={onClose}
              className="grid h-8 w-8 shrink-0 forma-action cursor-pointer place-items-center rounded-full bg-surface-2 text-ink-2 hover:bg-surface-3 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.6"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>

        <div
          className={[
            "overflow-y-auto px-6 py-5 sm:px-7",
            asBottomDrawer ? "max-h-[68dvh]" : "max-h-[65dvh]",
          ].join(" ")}
        >
          {children}
        </div>

        {footer && (
          <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-surface-2 px-6 py-4 sm:px-7">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
