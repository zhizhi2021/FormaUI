import { useEffect, useRef, useState, type ReactNode } from "react";

export interface CodeTabItem {
  id: string;
  label: string;
  language: string;
  code: string;
  highlightLines?: number[];
}

export interface FlatCodeBlockProps {
  eyebrow?: string;
  title?: string;
  tabs: CodeTabItem[];
  showLineNumbers?: boolean;
  onCopy?: (tab: CodeTabItem) => void;
  className?: string;
}

const TOKEN_RE =
  /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\b(?:import|export|from|const|let|return|type|interface|function|true|false|default|npm|npx|run)\b)/g;

function highlightLine(line: string): ReactNode[] {
  const parts: ReactNode[] = [];
  let lastIndex = 0;
  TOKEN_RE.lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = TOKEN_RE.exec(line)) !== null) {
    if (match.index > lastIndex) {
      parts.push(line.slice(lastIndex, match.index));
    }
    const token = match[0];
    let cls = "text-accent font-medium";
    if (token.startsWith("//") || token.startsWith("/*")) {
      cls = "text-ink-3 italic";
    } else if (
      token.startsWith('"') ||
      token.startsWith("'") ||
      token.startsWith("`")
    ) {
      cls = "text-ok";
    }
    parts.push(
      <span key={`${match.index}-${token}`} className={cls}>
        {token}
      </span>,
    );
    lastIndex = match.index + token.length;
  }

  if (lastIndex < line.length) {
    parts.push(line.slice(lastIndex));
  }
  return parts.length > 0 ? parts : [" "];
}

export function FlatCodeBlock({
  eyebrow,
  title,
  tabs,
  showLineNumbers = true,
  onCopy,
  className = "",
}: FlatCodeBlockProps) {
  const [activeId, setActiveId] = useState(tabs[0]?.id ?? "");
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const activeTab = tabs.find((t) => t.id === activeId) ?? tabs[0];
  const lines = (activeTab?.code ?? "").split("\n");
  const highlightedSet = new Set(activeTab?.highlightLines ?? []);

  const handleCopy = async () => {
    if (!activeTab) return;
    try {
      await navigator.clipboard.writeText(activeTab.code);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = activeTab.code;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
    }
    setCopied(true);
    onCopy?.(activeTab);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div
      className={`flex h-full flex-col gap-4 rounded-card-xl bg-surface p-7 motion-safe:transition-colors motion-safe:duration-350 motion-safe:ease-atelier ${className}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          {eyebrow && (
            <span className="font-mono text-[10px] tracking-widest text-ink-3 uppercase">
              {eyebrow}
            </span>
          )}
          {title && (
            <h3 className="mt-1 text-lg font-semibold tracking-tight text-ink">
              {title}
            </h3>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {tabs.length > 1 && (
            <div
              role="tablist"
              aria-label="代码语言切换"
              className="flex items-center gap-1 rounded-full bg-bg p-1 motion-safe:transition-colors motion-safe:duration-350 motion-safe:ease-atelier"
            >
              {tabs.map((tab) => {
                const selected = tab.id === activeTab?.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => {
                      setActiveId(tab.id);
                      setCopied(false);
                    }}
                    className={`forma-action cursor-pointer rounded-full px-3 py-1 font-mono text-[11px] font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                      selected
                        ? "bg-surface text-ink"
                        : "text-ink-2 hover:text-ink"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          )}

          <button
            type="button"
            onClick={handleCopy}
            className={`inline-flex forma-action cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11px] font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
              copied
                ? "bg-ok-soft text-ok"
                : "bg-surface-2 text-ink hover:bg-surface-3"
            }`}
          >
            {copied ? (
              <svg
                className="forma-spring-pop"
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M20 6L9 17l-5-5" className="forma-check-draw" />
              </svg>
            ) : (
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
                <rect x="9" y="9" width="13" height="13" rx="3" />
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
              </svg>
            )}
            <span>{copied ? "已复制" : "复制"}</span>
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-x-auto rounded-[22px] bg-bg py-4 font-mono text-xs leading-6 text-ink motion-safe:transition-colors motion-safe:duration-350 motion-safe:ease-atelier">
        <pre key={activeTab?.id} className="forma-panel-in m-0 min-w-max">
          <code>
            {lines.map((line, idx) => {
              const lineNo = idx + 1;
              const isHighlighted = highlightedSet.has(lineNo);
              return (
                <div
                  key={`${activeTab?.id}-${lineNo}`}
                  className={`hover:bg-accent/10 motion-safe:transition-colors motion-safe:duration-150 flex px-4 ${
                    isHighlighted
                      ? "border-l-2 border-accent bg-accent/10 pl-[14px]"
                      : "border-l-2 border-transparent pl-[14px]"
                  }`}
                >
                  {showLineNumbers && (
                    <span
                      aria-hidden="true"
                      className="mr-4 w-5 shrink-0 text-right text-ink-3 tabular-nums select-none"
                    >
                      {lineNo}
                    </span>
                  )}
                  <span className="whitespace-pre">{highlightLine(line)}</span>
                </div>
              );
            })}
          </code>
        </pre>
      </div>
    </div>
  );
}
