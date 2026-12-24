import { useEffect, useId, useRef } from "react";
import { PillButton } from "./PillButton";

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
  className = "",
}: FlatConfirmDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  const dialogAttrs = {
    closedby: "closerequest",
  } as Record<string, unknown>;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={description ? descId : undefined}
      onClose={() => {
        if (dialogRef.current) dialogRef.current.returnValue = "";
        onClose();
      }}
      className={`forma-dialog rounded-card-xl focus:outline-none ${className}`}
      {...dialogAttrs}
    >
      <div className="p-6 sm:p-7">
        <div
          aria-hidden="true"
          className={`forma-spring-pop mb-4 grid h-11 w-11 place-items-center rounded-full ${MEDALLION_CLASSES[tone]}`}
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

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <PillButton
            variant="secondary"
            size="md"
            autoFocus={tone === "danger"}
            disabled={loading}
            onClick={onClose}
          >
            {cancelLabel}
          </PillButton>
          <PillButton
            variant={tone === "danger" ? "danger" : "primary"}
            size="md"
            autoFocus={tone !== "danger"}
            loading={loading}
            onClick={() => {
              onConfirm();
              onClose();
            }}
          >
            {confirmLabel}
          </PillButton>
        </div>
      </div>
    </dialog>
  );
}
