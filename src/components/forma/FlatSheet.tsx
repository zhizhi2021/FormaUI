import { useEffect, useId, useRef, type ReactNode } from "react";

export interface FlatSheetProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  dismissible?: boolean;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
}

export function FlatSheet({
  open,
  onClose,
  title,
  description,
  dismissible = true,
  children,
  footer,
  className = "",
}: FlatSheetProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      if (!dialog.open) {
        dialog.showModal();
      }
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
      if (pressedOutside && isOutside(e)) {
        dialog.close();
      }
      pressedOutside = false;
    };

    dialog.addEventListener("pointerdown", onPointerDown);
    dialog.addEventListener("pointerup", onPointerUp);
    return () => {
      dialog.removeEventListener("pointerdown", onPointerDown);
      dialog.removeEventListener("pointerup", onPointerUp);
    };
  }, [dismissible]);

  const handleClose = () => {
    const dialog = dialogRef.current;
    if (dialog) dialog.returnValue = "";
    onClose();
  };

  const handleCancel = (e: React.SyntheticEvent<HTMLDialogElement>) => {
    if (!dismissible) {
      e.preventDefault();
    }
  };

  const dialogAttrs = {
    closedby: dismissible ? "any" : "none",
  } as Record<string, unknown>;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={title ? titleId : undefined}
      aria-label={title ? undefined : "抽屉面板"}
      aria-describedby={description ? descId : undefined}
      onClose={handleClose}
      onCancel={handleCancel}
      className={`forma-sheet rounded-card-xl focus:outline-none ${className}`}
      {...dialogAttrs}
    >
      <div className="p-6 sm:p-7">
        <div
          aria-hidden="true"
          className="mx-auto mb-5 h-1.5 w-11 rounded-full bg-surface-3"
        />

        {(title || description) && (
          <div className="mb-5 flex items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              {title && (
                <h2
                  id={titleId}
                  className="text-lg font-semibold tracking-tight text-ink"
                >
                  {title}
                </h2>
              )}
              {description && (
                <p id={descId} className="mt-1 text-[13px] text-ink-2">
                  {description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="关闭面板"
              className="grid h-8 w-8 shrink-0 forma-action cursor-pointer place-items-center rounded-full bg-surface-2 text-ink-2 hover:bg-surface-3 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>
          </div>
        )}

        <div className="space-y-3">{children}</div>

        {footer && (
          <div className="mt-6 flex items-center justify-end gap-2.5 pt-2">
            {footer}
          </div>
        )}
      </div>
    </dialog>
  );
}
