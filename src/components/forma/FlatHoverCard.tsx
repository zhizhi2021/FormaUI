import { useEffect, useRef, useState, type ReactNode } from "react";

export interface FlatHoverCardProps {
  trigger: ReactNode;
  content: ReactNode;
  align?: "left" | "center" | "right";
  className?: string;
}

const ALIGN_CLASSES: Record<NonNullable<FlatHoverCardProps["align"]>, string> = {
  left: "left-0",
  center: "left-1/2 -translate-x-1/2",
  right: "right-0",
};

export function FlatHoverCard({
  trigger,
  content,
  align = "left",
  className = "",
}: FlatHoverCardProps) {
  const [open, setOpen] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const show = () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    setOpen(true);
  };

  const hideSoon = () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setOpen(false), 140);
  };

  return (
    <div
      onMouseEnter={show}
      onMouseLeave={hideSoon}
      onFocus={show}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setOpen(false);
      }}
      className={`relative inline-block ${className}`}
    >
      {trigger}

      {open && (
        <div
          role="dialog"
          className={`forma-pop-in absolute top-[calc(100%+10px)] z-30 w-64 max-w-[calc(100vw-3rem)] rounded-[24px] border border-surface-3 bg-surface p-4 outline-[3px] outline-bg ${ALIGN_CLASSES[align]}`}
        >
          {content}
        </div>
      )}
    </div>
  );
}
