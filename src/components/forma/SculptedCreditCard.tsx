import { useEffect, useRef, useState } from "react";

export interface SculptedCreditCardProps {
  eyebrow?: string;
  title: string;
  brandLabel?: string;
  holder: string;
  number: string;
  expiry: string;
  cvv: string;
  network?: string;
  onCopy?: (rawNumber: string) => void;
  onFreezeChange?: (frozen: boolean) => void;
  className?: string;
}

function formatGrouped(raw: string, reveal: boolean) {
  const digits = raw.replace(/\D/g, "").slice(0, 16);
  const groups = digits.match(/.{1,4}/g) ?? [digits];
  if (reveal) return groups.join(" ");
  return groups
    .map((g, idx) => (idx === groups.length - 1 ? g : "••••"))
    .join(" ");
}

export function SculptedCreditCard({
  eyebrow,
  title,
  brandLabel = "FORMA PAY",
  holder,
  number,
  expiry,
  cvv,
  network = "VIRTUAL",
  onCopy,
  onFreezeChange,
  className = "",
}: SculptedCreditCardProps) {
  const [revealed, setRevealed] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const [frozen, setFrozen] = useState(false);
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopy = async () => {
    const clean = number.replace(/\D/g, "");
    try {
      await navigator.clipboard.writeText(clean);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = clean;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
    }
    setCopied(true);
    onCopy?.(clean);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopied(false), 1800);
  };

  const toggleFreeze = () => {
    const next = !frozen;
    setFrozen(next);
    onFreezeChange?.(next);
  };

  return (
    <div
      className={`flex h-full flex-col justify-between gap-5 rounded-card-xl bg-surface p-7 motion-safe:transition-colors motion-safe:duration-350 motion-safe:ease-atelier ${className}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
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

        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold ${
            frozen ? "bg-warn-soft text-warn" : "bg-ok-soft text-ok"
          }`}
        >
          <span
            aria-hidden="true"
            className={`h-1.5 w-1.5 rounded-full ${
              frozen ? "bg-warn" : "bg-ok"
            }`}
          />
          {frozen ? "已冻结" : "已启用"}
        </span>
      </div>

      <div
        className={`forma-lift relative flex min-h-[208px] flex-col justify-between overflow-hidden rounded-[26px] p-6 ${
          frozen
            ? "bg-surface-2 text-ink-2"
            : "bg-accent text-accent-fg"
        }`}
      >
        {/* Pure flat geometric concentric rings */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-16 h-60 w-60 rounded-full border-[24px] border-current/10"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-4 -bottom-24 h-48 w-48 rounded-full border-[16px] border-current/8"
        />

        {flipped ? (
          <div key="back" className="forma-panel-in relative z-10 flex flex-1 flex-col justify-between gap-5">
            <div className="-mx-6 h-9 bg-current/18" aria-hidden="true" />

            <div className="flex items-center gap-3">
              <div className="flex h-10 flex-1 items-center rounded-xl bg-surface/90 px-4 font-mono text-xs tracking-wider text-ink">
                <span className="truncate opacity-60">{holder}</span>
              </div>
              <div className="rounded-xl bg-surface px-3.5 py-2 text-center text-ink">
                <div className="font-mono text-[9px] tracking-widest text-ink-3 uppercase">
                  CVV
                </div>
                <div className="font-mono text-sm font-semibold tabular-nums">
                  {revealed ? cvv : "•••"}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between font-mono text-[10px] tracking-wider opacity-75">
              <span>ISSUED BY {brandLabel}</span>
              <span>{network}</span>
            </div>
          </div>
        ) : (
          <div key="front" className="forma-panel-in relative z-10 flex flex-1 flex-col justify-between gap-6">
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm font-semibold tracking-wider uppercase">
                {brandLabel}
              </span>
              <span className="rounded-full bg-current/16 px-2.5 py-0.5 font-mono text-[10px] font-semibold tracking-widest">
                {network}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className="grid h-8 w-11 grid-cols-2 grid-rows-2 gap-[2px] rounded-[8px] border border-current/25 bg-current/14 p-1"
              >
                <span className="rounded-[2px] bg-current/20" />
                <span className="rounded-[2px] bg-current/20" />
                <span className="rounded-[2px] bg-current/20" />
                <span className="rounded-[2px] bg-current/20" />
              </span>
              <span className="font-mono text-[15px] font-semibold tracking-[0.08em] whitespace-nowrap tabular-nums sm:text-xl sm:tracking-[0.14em]">
                {formatGrouped(number, revealed)}
              </span>
            </div>

            <div className="flex items-end justify-between gap-4">
              <div>
                <div className="font-mono text-[9px] tracking-widest uppercase opacity-65">
                  Card Holder
                </div>
                <div className="mt-0.5 text-sm font-semibold tracking-wide">
                  {holder}
                </div>
              </div>
              <div className="text-right">
                <div className="font-mono text-[9px] tracking-widest uppercase opacity-65">
                  Expires
                </div>
                <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums">
                  {expiry}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          aria-pressed={revealed}
          onClick={() => setRevealed((v) => !v)}
          className="forma-action cursor-pointer rounded-full bg-surface-2 px-3.5 py-1.5 text-xs font-semibold text-ink hover:bg-surface-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          {revealed ? "隐藏卡号" : "显示卡号"}
        </button>
        <button
          type="button"
          aria-pressed={flipped}
          onClick={() => setFlipped((v) => !v)}
          className="forma-action cursor-pointer rounded-full bg-surface-2 px-3.5 py-1.5 text-xs font-semibold text-ink hover:bg-surface-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          {flipped ? "查看正面" : "查看背面"}
        </button>
        <button
          type="button"
          onClick={handleCopy}
          className={`inline-flex forma-action cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
            copied
              ? "bg-ok-soft text-ok"
              : "bg-surface-2 text-ink hover:bg-surface-3"
          }`}
        >
          {copied && (
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M20 6L9 17l-5-5" className="forma-check-draw" />
            </svg>
          )}
          <span>{copied ? "已复制" : "复制卡号"}</span>
        </button>
        <button
          type="button"
          aria-pressed={frozen}
          onClick={toggleFreeze}
          className={`ml-auto forma-action cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
            frozen
              ? "bg-ok-soft text-ok"
              : "bg-danger-soft text-danger"
          }`}
        >
          {frozen ? "解除冻结" : "冻结卡片"}
        </button>
      </div>
    </div>
  );
}
