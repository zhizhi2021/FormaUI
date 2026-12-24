import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";

export interface FlatResizableSplitProps {
  left: ReactNode;
  right: ReactNode;
  defaultRatio?: number;
  minRatio?: number;
  maxRatio?: number;
  className?: string;
}

export function FlatResizableSplit({
  left,
  right,
  defaultRatio = 46,
  minRatio = 25,
  maxRatio = 75,
  className = "",
}: FlatResizableSplitProps) {
  const [ratio, setRatio] = useState(defaultRatio);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const clamp = (val: number) => Math.max(minRatio, Math.min(maxRatio, val));

  const startDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = containerRef.current;
    if (!el) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const rect = el.getBoundingClientRect();

    const onMove = (ev: PointerEvent) => {
      if (rect.width <= 0) return;
      const pct = ((ev.clientX - rect.left) / rect.width) * 100;
      setRatio(Math.round(clamp(pct)));
    };
    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      setRatio((r) => clamp(r - 4));
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      setRatio((r) => clamp(r + 4));
    }
  };

  return (
    <div
      ref={containerRef}
      className={`flex flex-col gap-2 sm:flex-row sm:items-stretch sm:gap-0 ${className}`}
    >
      <div
        style={{ flexBasis: `${ratio}%` }}
        className="min-w-0 shrink-0 rounded-[22px] bg-bg p-4 motion-safe:transition-colors motion-safe:duration-350 motion-safe:ease-atelier"
      >
        {left}
      </div>

      <div
        role="separator"
        tabIndex={0}
        aria-orientation="vertical"
        aria-label="拖拽调整左右面板比例"
        aria-valuemin={minRatio}
        aria-valuemax={maxRatio}
        aria-valuenow={ratio}
        onPointerDown={startDrag}
        onKeyDown={handleKeyDown}
        onDoubleClick={() => setRatio(defaultRatio)}
        className="group hidden w-4 shrink-0 cursor-col-resize items-center justify-center select-none focus-visible:outline-none sm:flex"
      >
        <span className="h-10 w-1.5 rounded-full bg-surface-3 motion-safe:transition-[background-color,scale] motion-safe:duration-200 motion-safe:ease-spring motion-safe:group-hover:scale-y-110 motion-safe:group-active:scale-x-125 group-hover:bg-accent group-focus-visible:bg-accent" />
      </div>

      <div className="min-w-0 flex-1 rounded-[22px] bg-bg p-4 motion-safe:transition-colors motion-safe:duration-350 motion-safe:ease-atelier">
        {right}
      </div>
    </div>
  );
}
