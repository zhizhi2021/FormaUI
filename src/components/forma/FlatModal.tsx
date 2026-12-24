import { useEffect, useId, useRef, type ReactNode } from "react";

export interface FlatModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  size?: "sm" | "md" | "lg";
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<FlatModalProps["size"]>, string> = {
  sm: "!max-w-[min(24rem,calc(100vw-1.5rem))]",
  md: "!max-w-[min(32rem,calc(100vw-1.5rem))]",
  lg: "!max-w-[min(42rem,calc(100vw-1.5rem))]",
};

export function FlatModal({
  open,
  onClose,
  title,
  description,
  size = "md",
  children,
  footer,
  className = "",
}: FlatModalProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const titleId = useId();
  const descId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={description ? descId : undefined}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      className={`forma-dialog rounded-card-xl ${SIZE_CLASSES[size]} ${className}`}
    >
      <div className="flex items-start justify-between gap-4 border-b border-surface-2 px-7 pt-6 pb-4">
        <div>
          <h3 id={titleId} className="text-lg font-semibold tracking-tight text-ink">
            {title}
          </h3>
          {description && (
            <p id={descId} className="mt-1 text-xs leading-relaxed text-ink-2">
              {description}
            </p>
          )}
        </div>
        <button
          type="button"
          aria-label="关闭弹窗"
          onClick={onClose}
          className="grid h-8 w-8 shrink-0 forma-action cursor-pointer place-items-center rounded-full bg-surface-2 text-ink-2 hover:bg-surface-3 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div className="max-h-[65dvh] overflow-y-auto px-7 py-5">{children}</div>

      {footer && (
        <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-surface-2 px-7 py-4">
          {footer}
        </div>
      )}
    </dialog>
  );
}
