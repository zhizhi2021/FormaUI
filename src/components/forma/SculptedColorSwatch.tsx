import { useEffect, useRef, useState } from "react";

export interface ColorSwatchToken {
  name: string;
  cssVar: string;
  hex: string;
  swatchClass: string;
  bordered?: boolean;
}

export interface SculptedColorSwatchProps {
  tokens: ColorSwatchToken[];
  onCopy?: (token: ColorSwatchToken) => void;
  className?: string;
}

export function SculptedColorSwatch({
  tokens,
  onCopy,
  className = "",
}: SculptedColorSwatchProps) {
  const [copiedVar, setCopiedVar] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopy = async (token: ColorSwatchToken) => {
    try {
      await navigator.clipboard.writeText(token.hex);
    } catch {
      const area = document.createElement("textarea");
      area.value = token.hex;
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      document.body.removeChild(area);
    }

    setCopiedVar(token.cssVar);
    onCopy?.(token);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopiedVar(null), 1600);
  };

  return (
    <div
      className={`grid grid-cols-2 gap-2.5 sm:grid-cols-4 ${className}`}
      role="group"
      aria-label="设计令牌色板"
    >
      {tokens.map((token) => {
        const isCopied = copiedVar === token.cssVar;
        return (
          <button
            key={token.cssVar}
            type="button"
            onClick={() => handleCopy(token)}
            aria-label={`复制 ${token.name} 色值 ${token.hex}`}
            className="group flex forma-action cursor-pointer flex-col gap-2 rounded-2xl bg-bg p-2.5 text-left hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <span
              className={[
                "motion-safe:group-hover:scale-[1.03] motion-safe:ease-spring relative flex h-10 w-full items-center justify-center rounded-xl motion-safe:transition-transform motion-safe:duration-200",
                token.swatchClass,
                token.bordered ? "outline-1 outline-surface-3" : "",
              ].join(" ")}
            >
              {isCopied && (
                <span className="forma-spring-pop inline-flex items-center gap-1 rounded-full bg-toast-bg px-2 py-0.5 text-[10px] font-semibold text-toast-fg">
                  <svg
                    width="10"
                    height="10"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path className="forma-check-draw" d="M20 6L9 17l-5-5" />
                  </svg>
                  已复制
                </span>
              )}
            </span>

            <span className="min-w-0 px-0.5">
              <span className="block truncate text-xs font-semibold text-ink">
                {token.name}
              </span>
              <span className="block truncate font-mono text-[10px] text-ink-3 tabular-nums">
                {token.hex}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
