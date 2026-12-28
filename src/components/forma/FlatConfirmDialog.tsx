import { useId, useRef } from "react";
import { createPortal } from "react-dom";
import { PillButton } from "./PillButton";
import {
  useAnimatedOverlay,
  useBottomSheetDrag,
  useMediaQuery,
} from "./overlayUtils";

export interface FlatConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description?: string;
  tone?: "accent" | "warn" | "danger";
  confirmLabel?: string;
  cancelLabel?: string;
  loading?: boolean;
  /** Desktop (>=768px) shows centered dialog; mobile (<768px) slides up as bottom drawer. Defaults to true. */
  responsive?: boolean;
  className?: string;
}

const MEDALLION_CLASSES = {
  accent: "bg-surface-2 text-accent",
  warn: "bg-warn-soft text-warn",
  danger: "bg-danger-soft text-danger",
} as const;

export function FlatConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  tone = "danger",
  confirmLabel = "确认",
  cancelLabel = "取消",
  loading = false,
  responsive = true,
  className = "",
}: FlatConfirmDialogProps) {
  const panelRef = useRef<HTMLDivElement | null>(null);
  const titleId = useId();
  const descId = useId();
  const isDesktop = useMediaQuery("(min-width: 768px)");
  const asBottomDrawer = responsive && !isDesktop;

  const { mounted, state } = useAnimatedOverlay({
    open,
    onClose,
    exitMs: asBottomDrawer ? 210 : 165,
    dismissible: !loading,
    focusRef: panelRef,
  });

  const { dragY, dragging, handleProps } = useBottomSheetDrag(
    asBottomDrawer && open && !loading,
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
          if (!loading) onClose();
        }}
        className="forma-overlay-backdrop fixed inset-0 bg-scrim"
      />

      <div
        ref={panelRef}
        role="alertdialog"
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
          "relative z-10 w-full overflow-hidden bg-surface text-ink outline-none",
          asBottomDrawer
            ? "forma-drawer-panel rounded-t-[28px] rounded-b-none border-t border-surface-2 px-6 pt-3 pb-[calc(1.5rem+env(safe-area-inset-bottom))]"
            : "forma-modal-desktop max-w-[min(26rem,calc(100vw-2rem))] rounded-card-xl border border-surface-2 p-6 sm:p-7",
          className,
        ].join(" ")}
      >
        {asBottomDrawer && (
          <div
            {...handleProps}
            aria-hidden="true"
            className="mb-3 flex touch-none select-none justify-center py-1 cursor-grab active:cursor-grabbing"
          >
            <span className="h-1.5 w-11 rounded-full bg-surface-3" />
          </div>
        )}

        <div
          aria-hidden="true"
          className={`mb-4 grid h-11 w-11 place-items-center rounded-full ${MEDALLION_CLASSES[tone]}`}
        >
          {tone === "danger" ? (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 9v4M12 17h.01" />
              <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
            </svg>
          ) : tone === "warn" ? (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 8v5M12 16.5h.01" />
            </svg>
          ) : (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 11v5M12 8h.01" />
            </svg>
          )}
        </div>

        <h2
          id={titleId}
          className="text-lg font-semibold tracking-tight text-ink"
        >
          {title}
        </h2>

        {description && (
          <p id={descId} className="mt-2 text-[13px] leading-relaxed text-ink-2">
            {description}
          </p>
        )}

        <div
          className={[
            "mt-6 flex items-center gap-2.5",
            asBottomDrawer ? "flex-col-reverse sm:flex-row sm:justify-end" : "justify-end",
          ].join(" ")}
        >
          <PillButton
            variant="secondary"
            size="md"
            disabled={loading}
            onClick={onClose}
            className={asBottomDrawer ? "w-full justify-center" : undefined}
          >
            {cancelLabel}
          </PillButton>
          <PillButton
            variant={tone === "danger" ? "danger" : "primary"}
            size="md"
            loading={loading}
            onClick={onConfirm}
            className={asBottomDrawer ? "w-full justify-center" : undefined}
          >
            {confirmLabel}
          </PillButton>
        </div>
      </div>
    </div>,
    document.body
  );
}
