import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";

export type TooltipPlacement = "top" | "bottom" | "left" | "right";

export interface FlatTooltipProps {
  content: ReactNode;
  placement?: TooltipPlacement;
  delayMs?: number;
  children: ReactNode;
  className?: string;
}

const POSITION_CLASSES: Record<TooltipPlacement, string> = {
  top: "bottom-full left-1/2 -translate-x-1/2 pb-2 origin-bottom",
  bottom: "top-full left-1/2 -translate-x-1/2 pt-2 origin-top",
  left: "right-full top-1/2 -translate-y-1/2 pr-2 origin-right",
  right: "left-full top-1/2 -translate-y-1/2 pl-2 origin-left",
};

export function FlatTooltip({
  content,
  placement = "top",
  delayMs = 120,
  children,
  className = "",
}: FlatTooltipProps) {
  const [open, setOpen] = useState(false);
  const timerRef = useRef<number | null>(null);
  const tooltipId = useId();

  const clearTimer = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => clearTimer, []);

  const showWithDelay = () => {
    clearTimer();
    if (delayMs <= 0) {
      setOpen(true);
      return;
    }
    timerRef.current = window.setTimeout(() => {
      setOpen(true);
    }, delayMs);
  };

  const hideNow = () => {
    clearTimer();
    setOpen(false);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLSpanElement>) => {
    if (e.key === "Escape" && open) {
      e.stopPropagation();
      hideNow();
    }
  };

  return (
    <span
      className={`relative inline-flex ${className}`}
      onPointerEnter={showWithDelay}
      onPointerLeave={hideNow}
      onFocusCapture={() => {
        clearTimer();
        setOpen(true);
      }}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          hideNow();
        }
      }}
      onKeyDown={handleKeyDown}
    >
      <span
        aria-describedby={open ? tooltipId : undefined}
        className="inline-flex"
      >
        {children}
      </span>

      {open && (
        <span
          className={`pointer-events-auto absolute z-50 ${POSITION_CLASSES[placement]}`}
        >
          <span
            id={tooltipId}
            role="tooltip"
            className="forma-pop-in block rounded-full bg-ink px-3 py-1.5 text-[11px] font-medium whitespace-nowrap text-bg"
          >
            {content}
          </span>
        </span>
      )}
    </span>
  );
}
