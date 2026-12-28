import { useEffect, useRef, useState } from "react";

export interface FlatCopyPillProps {
  value: string;
  label?: string;
  displayText?: string;
  copyText?: string;
  copiedText?: string;
  onCopied?: (value: string) => void;
  surface?: "bg" | "surface";
  className?: string;
}

export function FlatCopyPill({
  value,
  label,
  displayText,
  copyText = "复制",
  copiedText = "已复制",
  onCopied,
  surface = "bg",
  className = "",
}: FlatCopyPillProps) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      const area = document.createElement("textarea");
      area.value = value;
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      document.body.removeChild(area);
    }

    setCopied(true);
    onCopied?.(value);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div
      className={[
        "flex items-center justify-between gap-3 rounded-2xl py-2 pr-2 pl-4 transition-colors duration-250 ease-atelier",
        surface === "surface" ? "bg-surface" : "bg-bg",
        className,
      ].join(" ")}
    >
      <div className="flex min-w-0 flex-1 items-center gap-2.5">
        {label && (
          <span className="shrink-0 text-[11px] font-medium text-ink-3">
            {label}
          </span>
        )}
        <code className="truncate font-mono text-xs text-ink">
          {displayText ?? value}
        </code>
      </div>

      <button
        type="button"
        onClick={handleCopy}
        className={[
          "inline-flex shrink-0 forma-action cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
          copied
            ? "bg-ok-soft text-ok"
            : "bg-surface text-ink hover:bg-surface-2",
        ].join(" ")}
      >
        {copied ? (
          <>
            <svg
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="forma-spring-pop"
            >
              <path className="forma-check-draw" d="M20 6L9 17l-5-5" />
            </svg>
            <span>{copiedText}</span>
          </>
        ) : (
          <>
            <svg
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="9" y="9" width="11" height="11" rx="2.5" />
              <path d="M5 15V6a2.5 2.5 0 0 1 2.5-2.5H15" />
            </svg>
            <span>{copyText}</span>
          </>
        )}
      </button>
    </div>
  );
}
