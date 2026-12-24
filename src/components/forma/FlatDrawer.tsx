import { useEffect, useId, useRef, type ReactNode } from "react";

export interface FlatDrawerProps {
  open: boolean;
  onClose: () => void;
  side?: "right" | "left";
  title?: string;
  subtitle?: string;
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
  dismissible = true,
  children,
  footer,
  className = "",
}: FlatDrawerProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const subId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !dismissible) return;
    if ("closedBy" in HTMLDialogElement.prototype) return;

    const isOutside = (e: PointerEvent) => {
      const rect = dialog.getBoundingClientRect();
      return (
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom
      );
    };

    let pressedOutside = false;
    const onPointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) dialog.close();
      pressedOutside = false;
    };

    dialog.addEventListener("pointerdown", onPointerDown);
    dialog.addEventListener("pointerup", onPointerUp);
    return () => {
      dialog.removeEventListener("pointerdown", onPointerDown);
      dialog.removeEventListener("pointerup", onPointerUp);
    };
  }, [dismissible]);

  const dialogAttrs = {
    closedby: dismissible ? "any" : "none",
  } as Record<string, unknown>;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={title ? titleId : undefined}
      aria-label={title ? undefined : "侧边面板"}
      aria-describedby={subtitle ? subId : undefined}
      onClose={() => {
        if (dialogRef.current) dialogRef.current.returnValue = "";
        onClose();
      }}
      onCancel={(e) => {
        if (!dismissible) e.preventDefault();
      }}
      className={[
        "forma-drawer rounded-card-xl focus:outline-none",
        side === "left" ? "forma-drawer-left" : "",
        className,
      ].join(" ")}
      {...dialogAttrs}
    >
      <div className="flex h-full flex-col">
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
    </dialog>
  );
}
