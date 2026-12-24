import { useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { PillButton } from "./PillButton";

export interface MentionCandidate {
  id: string;
  handle: string;
  name: string;
  role: string;
}

export interface FlatMentionInputProps {
  eyebrow?: string;
  title: string;
  placeholder?: string;
  mentions: MentionCandidate[];
  tags?: string[];
  maxLength?: number;
  onSubmit: (text: string) => void;
  className?: string;
}

type TriggerState = {
  kind: "@" | "#";
  query: string;
  start: number;
  end: number;
} | null;

function detectTrigger(text: string, caret: number): TriggerState {
  const before = text.slice(0, caret);
  const match = /(^|\s)([@#])([^\s@#]*)$/.exec(before);
  if (!match) return null;
  const kind = match[2] as "@" | "#";
  const query = match[3] ?? "";
  const start = caret - query.length - 1;
  return { kind, query, start, end: caret };
}

export function FlatMentionInput({
  eyebrow,
  title,
  placeholder = "输入动态，输入 @ 提及成员或 # 添加标签…",
  mentions,
  tags = [],
  maxLength = 240,
  onSubmit,
  className = "",
}: FlatMentionInputProps) {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const listboxId = useId();
  const [text, setText] = useState("");
  const [trigger, setTrigger] = useState<TriggerState>(null);
  const [highlightIdx, setHighlightIdx] = useState(0);

  const suggestions = useMemo(() => {
    if (!trigger) return [];
    const q = trigger.query.toLowerCase();
    if (trigger.kind === "@") {
      return mentions
        .filter(
          (m) =>
            m.handle.toLowerCase().includes(q) ||
            m.name.toLowerCase().includes(q),
        )
        .map((m) => ({
          id: m.id,
          insert: `@${m.handle} `,
          primary: m.name,
          secondary: `@${m.handle} · ${m.role}`,
        }));
    }
    return tags
      .filter((t) => t.toLowerCase().includes(q))
      .map((t) => ({
        id: `tag-${t}`,
        insert: `#${t} `,
        primary: `#${t}`,
        secondary: "标签",
      }));
  }, [trigger, mentions, tags]);

  const applySuggestion = (insertText: string) => {
    if (!trigger) return;
    const next =
      text.slice(0, trigger.start) + insertText + text.slice(trigger.end);
    const trimmed = next.slice(0, maxLength);
    setText(trimmed);
    setTrigger(null);
    setHighlightIdx(0);
    const nextCaret = Math.min(trigger.start + insertText.length, maxLength);
    window.requestAnimationFrame(() => {
      const el = textareaRef.current;
      if (!el) return;
      el.focus();
      el.setSelectionRange(nextCaret, nextCaret);
    });
  };

  const insertPrefix = (sym: "@" | "#") => {
    const el = textareaRef.current;
    const caret = el?.selectionStart ?? text.length;
    const needsSpace = caret > 0 && !/\s/.test(text[caret - 1]);
    const addition = `${needsSpace ? " " : ""}${sym}`;
    const next = (
      text.slice(0, caret) +
      addition +
      text.slice(caret)
    ).slice(0, maxLength);
    const nextCaret = Math.min(caret + addition.length, maxLength);
    setText(next);
    setTrigger(detectTrigger(next, nextCaret));
    setHighlightIdx(0);
    window.requestAnimationFrame(() => {
      if (!textareaRef.current) return;
      textareaRef.current.focus();
      textareaRef.current.setSelectionRange(nextCaret, nextCaret);
    });
  };

  const handleSubmit = () => {
    const trimmed = text.trim();
    if (!trimmed) return;
    onSubmit(trimmed);
    setText("");
    setTrigger(null);
    setHighlightIdx(0);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault();
      handleSubmit();
      return;
    }
    if (!trigger || suggestions.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlightIdx((i) => (i + 1) % suggestions.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightIdx((i) => (i - 1 + suggestions.length) % suggestions.length);
    } else if (e.key === "Enter" || e.key === "Tab") {
      e.preventDefault();
      const chosen = suggestions[highlightIdx] ?? suggestions[0];
      if (chosen) applySuggestion(chosen.insert);
    } else if (e.key === "Escape") {
      e.preventDefault();
      setTrigger(null);
    }
  };

  const activeOptionId =
    trigger && suggestions[highlightIdx]
      ? `${listboxId}-opt-${suggestions[highlightIdx].id}`
      : undefined;

  return (
    <div
      className={`flex h-full flex-col justify-between gap-4 rounded-card-xl bg-surface p-7 motion-safe:transition-colors motion-safe:duration-350 motion-safe:ease-atelier ${className}`}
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

      <div className="forma-field flex flex-1 flex-col justify-between gap-3 rounded-[24px] bg-bg p-4 focus-within:outline-2 focus-within:outline-accent">
        <textarea
          ref={textareaRef}
          rows={4}
          maxLength={maxLength}
          value={text}
          placeholder={placeholder}
          role="combobox"
          aria-expanded={Boolean(trigger && suggestions.length > 0)}
          aria-controls={listboxId}
          aria-activedescendant={activeOptionId}
          onChange={(e) => {
            const val = e.target.value;
            setText(val);
            setTrigger(detectTrigger(val, e.target.selectionStart ?? val.length));
            setHighlightIdx(0);
          }}
          onClick={(e) => {
            const target = e.currentTarget;
            setTrigger(
              detectTrigger(target.value, target.selectionStart ?? target.value.length),
            );
          }}
          onKeyDown={handleKeyDown}
          className="w-full resize-none bg-transparent text-sm leading-relaxed text-ink placeholder:text-ink-3 outline-none"
        />

        {trigger && suggestions.length > 0 && (
          <div
            id={listboxId}
            role="listbox"
            aria-label={trigger.kind === "@" ? "选择成员" : "选择标签"}
            className="forma-pop-in space-y-1 rounded-2xl border border-surface-3 bg-surface p-1.5"
          >
            {suggestions.slice(0, 5).map((item, idx) => {
              const active = idx === highlightIdx;
              return (
                <button
                  key={item.id}
                  id={`${listboxId}-opt-${item.id}`}
                  type="button"
                  role="option"
                  aria-selected={active}
                  onMouseEnter={() => setHighlightIdx(idx)}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    applySuggestion(item.insert);
                  }}
                  className={`flex w-full forma-action cursor-pointer items-center justify-between gap-2 rounded-full px-3 py-1.5 text-left text-xs ${
                    active
                      ? "bg-accent text-accent-fg"
                      : "text-ink hover:bg-bg"
                  }`}
                >
                  <span className="font-semibold">{item.primary}</span>
                  <span
                    className={`font-mono text-[10px] ${
                      active ? "opacity-85" : "text-ink-3"
                    }`}
                  >
                    {item.secondary}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-surface-2 pt-3">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => insertPrefix("@")}
              className="forma-action cursor-pointer rounded-full bg-surface px-3 py-1 text-[11px] font-semibold text-ink-2 hover:bg-surface-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              @ 提及
            </button>
            {tags.length > 0 && (
              <button
                type="button"
                onClick={() => insertPrefix("#")}
                className="forma-action cursor-pointer rounded-full bg-surface px-3 py-1 text-[11px] font-semibold text-ink-2 hover:bg-surface-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                # 标签
              </button>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <span className="font-mono text-[11px] text-ink-3 tabular-nums">
              {text.length}/{maxLength}
            </span>
            <PillButton
              variant="primary"
              size="sm"
              disabled={!text.trim()}
              onClick={handleSubmit}
            >
              发送
            </PillButton>
          </div>
        </div>
      </div>
    </div>
  );
}
