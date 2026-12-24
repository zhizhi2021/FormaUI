import { useEffect, useRef, useState, type ReactNode } from "react";

export interface LightboxMediaItem {
  id: string;
  title: string;
  caption?: string;
  src?: string;
  preview?: ReactNode;
}

export interface FlatImageLightboxProps {
  eyebrow?: string;
  title: string;
  items: LightboxMediaItem[];
  className?: string;
}

export function FlatImageLightbox({
  eyebrow,
  title,
  items,
  className = "",
}: FlatImageLightboxProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const [zoomed, setZoomed] = useState(false);

  const isOpen = activeIdx !== null;
  const activeItem = activeIdx !== null ? items[activeIdx] : null;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") {
        setZoomed(false);
        setActiveIdx((i) => (i === null ? 0 : (i + 1) % items.length));
      } else if (e.key === "ArrowLeft") {
        setZoomed(false);
        setActiveIdx((i) =>
          i === null ? 0 : (i - 1 + items.length) % items.length,
        );
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, items.length]);

  const close = () => {
    setZoomed(false);
    setActiveIdx(null);
  };

  return (
    <div
      className={`space-y-4 rounded-card-xl bg-surface p-7 motion-safe:transition-colors motion-safe:duration-350 motion-safe:ease-atelier ${className}`}
    >
      <div>
        {eyebrow && (
          <span className="font-mono text-[10px] tracking-widest text-ink-3 uppercase">
            {eyebrow}
          </span>
        )}
        <h3 className="mt-1 text-lg font-semibold tracking-tight text-ink">
          {title}
        </h3>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {items.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              setZoomed(false);
              setActiveIdx(idx);
            }}
            className="group flex forma-action cursor-pointer flex-col gap-2 rounded-[22px] bg-bg p-2.5 text-left hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <div className="aspect-[16/10] w-full overflow-hidden rounded-[16px] bg-surface">
              {item.src ? (
                <img
                  src={item.src}
                  alt={item.title}
                  className="motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-atelier motion-safe:group-hover:scale-105 h-full w-full object-cover"
                />
              ) : (
                item.preview
              )}
            </div>
            <div className="px-1">
              <div className="truncate text-xs font-semibold text-ink">
                {item.title}
              </div>
              {item.caption && (
                <div className="truncate text-[10px] text-ink-3">
                  {item.caption}
                </div>
              )}
            </div>
          </button>
        ))}
      </div>

      <dialog
        ref={dialogRef}
        aria-label={activeItem?.title ?? "图片预览"}
        onClose={close}
        onClick={(e) => {
          if (e.target === dialogRef.current) close();
        }}
        className="forma-dialog !max-w-[min(46rem,calc(100vw-1.5rem))] rounded-card-xl"
      >
        {activeItem && activeIdx !== null && (
          <div className="flex flex-col gap-4 p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-sm font-semibold text-ink">
                  {activeItem.title}
                </div>
                {activeItem.caption && (
                  <div className="text-xs text-ink-2">{activeItem.caption}</div>
                )}
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setZoomed((z) => !z)}
                  className="forma-action cursor-pointer rounded-full bg-surface-2 px-3 py-1 font-mono text-[11px] font-semibold text-ink hover:bg-surface-3"
                >
                  {zoomed ? "1×" : "1.4×"}
                </button>
                <button
                  type="button"
                  aria-label="关闭灯箱"
                  onClick={close}
                  className="grid h-8 w-8 forma-action cursor-pointer place-items-center rounded-full bg-surface-2 text-ink hover:bg-surface-3"
                >
                  ×
                </button>
              </div>
            </div>

            <div key={activeItem.id} className="forma-panel-in flex items-center justify-center aspect-[16/10] w-full overflow-hidden rounded-[22px] bg-bg">
              <div
                className={`h-full w-full shrink-0 motion-safe:transition-transform motion-safe:duration-250 motion-safe:ease-out-expo ${
                  zoomed ? "motion-safe:scale-[1.4] motion-reduce:h-[140%] motion-reduce:w-[140%]" : ""
                }`}
              >
                {activeItem.src ? (
                  <img
                    src={activeItem.src}
                    alt={activeItem.title}
                    className="h-full w-full object-contain"
                  />
                ) : (
                  activeItem.preview
                )}
              </div>
            </div>

            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  setZoomed(false);
                  setActiveIdx((activeIdx - 1 + items.length) % items.length);
                }}
                className="forma-action cursor-pointer rounded-full bg-surface-2 px-4 py-1.5 text-xs font-semibold text-ink hover:bg-surface-3"
              >
                ← 上一张
              </button>
              <span className="font-mono text-xs text-ink-3 tabular-nums">
                {activeIdx + 1} / {items.length}
              </span>
              <button
                type="button"
                onClick={() => {
                  setZoomed(false);
                  setActiveIdx((activeIdx + 1) % items.length);
                }}
                className="forma-action cursor-pointer rounded-full bg-surface-2 px-4 py-1.5 text-xs font-semibold text-ink hover:bg-surface-3"
              >
                下一张 →
              </button>
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
