import { useId, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useAnimatedOverlay, useBottomSheetDrag } from "./overlayUtils";

export interface FlatDrawerProps {
  open: boolean;
  onClose: () => void;
  side?: "right" | "left" | "bottom";
  title?: string;
  subtitle?: string;
  /** When false, renders without backdrop and allows interacting with the rest of the page (Non-Modal). */
  modal?: boolean;
  /** Prevents outside clicks from closing the drawer (useful when modal={false}). */
  disablePointerDismissal?: boolean;
  dismissible?: boolean;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
}

export function FlatDrawer({
  open,
  onClose,
  side = "right",
  title,
  subtitle,
  modal = true,
  disablePointerDismissal = false,
  dismissible = true,
  children,
  footer,
  className = "",
}: FlatDrawerProps) {
  const panelRef = useRef<HTMLDivElement | null>(null);
  const titleId = useId();
  const subId = useId();

  const { mounted, state } = useAnimatedOverlay({
    open,
    onClose,
    exitMs: 210,
    dismissible,
    restoreFocus: modal,
    focusRef: modal ? panelRef : undefined,
  });

  const { dragY, dragging, handleProps } = useBottomSheetDrag(
    side === "bottom" && open && dismissible,
    onClose
  );

  if (!mounted || typeof document === "undefined") return null;

  const canDismissOnBackdrop = dismissible && !disablePointerDismissal;

  const containerAlign =
    side === "left"
      ? "items-stretch justify-start"
      : side === "bottom"
        ? "items-end justify-center"
        : "items-stretch justify-end";

  const panelShape =
    side === "left"
      ? "h-full w-[min(24rem,calc(100vw-2rem))] rounded-r-[28px] border-r border-surface-2"
      : side === "bottom"
        ? "max-h-[90dvh] w-full rounded-t-[28px] border-t border-surface-2 pb-[env(safe-area-inset-bottom)]"
        : "h-full w-[min(24rem,calc(100vw-2rem))] rounded-l-[28px] border-l border-surface-2";

  return createPortal(
    <div
      data-modal={modal ? "true" : "false"}
      className={[
        "fixed inset-0 z-50 flex overscroll-contain",
        modal ? "pointer-events-auto" : "pointer-events-none",
        containerAlign,
      ].join(" ")}
    >
      {modal && (
        <div
          aria-hidden="true"
          data-state={state}
          onClick={() => {
            if (canDismissOnBackdrop) onClose();
          }}
          className="forma-overlay-backdrop fixed inset-0 bg-scrim"
        />
      )}

      <div
        ref={panelRef}
        role="dialog"
        aria-modal={modal ? "true" : undefined}
        aria-labelledby={title ? titleId : undefined}
        aria-label={title ? undefined : "侧边面板"}
        aria-describedby={subtitle ? subId : undefined}
        tabIndex={-1}
        data-state={state}
        data-side={side}
        style={
          side === "bottom" && (dragging || dragY > 0)
            ? {
                transform: `translate3d(0, ${dragY}px, 0)`,
                animation: "none",
                transition: dragging ? "none" : "transform 220ms var(--ease-atelier)",
              }
            : undefined
        }
        className={[
          "forma-drawer-panel pointer-events-auto relative z-10 flex flex-col overflow-hidden bg-surface text-ink outline-none",
          panelShape,
          className,
        ].join(" ")}
      >
        {side === "bottom" && (
          <div
            {...handleProps}
            aria-hidden="true"
            className="flex touch-none select-none justify-center pt-3 pb-1 cursor-grab active:cursor-grabbing"
          >
            <span className="h-1.5 w-11 rounded-full bg-surface-3" />
          </div>
        )}

        {(title || subtitle) && (
          <div className="flex shrink-0 items-start justify-between gap-4 border-b border-surface-2 px-6 py-5">
            <div className="min-w-0 flex-1">
              {title && (
                <h2
                  id={titleId}
                  className="text-lg font-semibold tracking-tight text-ink"
                >
                  {title}
                </h2>
              )}
              {subtitle && (
                <p id={subId} className="mt-1 text-xs text-ink-2">
                  {subtitle}
                </p>
              )}
            </div>

            {dismissible && (
              <button
                type="button"
                onClick={onClose}
                aria-label="关闭侧边面板"
                className="grid h-8 w-8 shrink-0 forma-action cursor-pointer place-items-center rounded-full bg-surface-2 text-ink-2 hover:bg-surface-3 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.3"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <path d="M18 6L6 18M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>
        )}

        <div className="forma-no-scrollbar flex-1 overflow-y-auto px-6 py-5">
          {children}
        </div>

        {footer && (
          <div className="flex shrink-0 items-center justify-end gap-2.5 border-t border-surface-2 px-6 py-4">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
