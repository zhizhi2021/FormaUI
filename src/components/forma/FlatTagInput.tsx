import { useId, useState, type KeyboardEvent } from "react";

export interface FlatTagInputProps {
  tags?: string[];
  defaultTags?: string[];
  onChange?: (next: string[]) => void;
  label?: string;
  placeholder?: string;
  suggestions?: string[];
  maxTags?: number;
  surface?: "bg" | "surface";
  className?: string;
}

export function FlatTagInput({
  tags: controlledTags,
  defaultTags = [],
  onChange,
  label,
  placeholder = "添加标签…",
  suggestions = [],
  maxTags = 8,
  surface = "bg",
  className = "",
}: FlatTagInputProps) {
  const [internalTags, setInternalTags] = useState<string[]>(defaultTags);
  const [draft, setDraft] = useState("");
  const inputId = useId();

  const isControlled = controlledTags !== undefined;
  const currentTags = isControlled ? controlledTags : internalTags;

  const updateTags = (next: string[]) => {
    if (!isControlled) setInternalTags(next);
    onChange?.(next);
  };

  const addTag = (raw: string) => {
    const clean = raw.trim().replace(/,+$/, "");
    if (!clean) return;
    if (currentTags.length >= maxTags) return;
    if (currentTags.some((t) => t.toLowerCase() === clean.toLowerCase())) {
      setDraft("");
      return;
    }
    updateTags([...currentTags, clean]);
    setDraft("");
  };

  const removeTag = (tag: string) => {
    updateTags(currentTags.filter((item) => item !== tag));
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addTag(draft);
    } else if (e.key === "Backspace" && !draft && currentTags.length > 0) {
      removeTag(currentTags[currentTags.length - 1]);
    }
  };

  const availableSuggestions = suggestions.filter(
    (s) => !currentTags.some((t) => t.toLowerCase() === s.toLowerCase())
  );
  const atLimit = currentTags.length >= maxTags;

  return (
    <div className={`space-y-2 ${className}`}>
      <div className="flex items-center justify-between gap-2">
        {label ? (
          <label htmlFor={inputId} className="text-xs font-medium text-ink-2">
            {label}
          </label>
        ) : (
          <span />
        )}
        <span className="font-mono text-[10px] text-ink-3 tabular-nums">
          {currentTags.length} / {maxTags}
        </span>
      </div>

      <div
        className={[
          "forma-field flex min-h-[48px] flex-wrap items-center gap-2 rounded-2xl p-2",
          "focus-within:outline-2 focus-within:outline-offset-0 focus-within:outline-accent",
          surface === "surface" ? "bg-surface" : "bg-bg",
        ].join(" ")}
      >
        {currentTags.map((tag) => (
          <span
            key={tag}
            className="forma-pop-in inline-flex items-center gap-1.5 rounded-full bg-surface px-3 py-1 text-xs font-semibold text-ink"
          >
            <span>{tag}</span>
            <button
              type="button"
              aria-label={`移除标签 ${tag}`}
              onClick={() => removeTag(tag)}
              className="grid h-4 w-4 forma-action cursor-pointer place-items-center rounded-full bg-surface-2 text-ink-2 hover:bg-surface-3 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent"
            >
              <svg
                width="9"
                height="9"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>
          </span>
        ))}

        <input
          id={inputId}
          type="text"
          value={draft}
          disabled={atLimit}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={() => {
            if (draft.trim()) addTag(draft);
          }}
          placeholder={atLimit ? "已达标签上限" : placeholder}
          className="h-7 min-w-[88px] flex-1 bg-transparent px-2 text-[13px] text-ink placeholder:text-ink-3 focus:outline-none disabled:cursor-not-allowed"
        />
      </div>

      {availableSuggestions.length > 0 && !atLimit && (
        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
          {availableSuggestions.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => addTag(s)}
              className="inline-flex forma-action cursor-pointer items-center gap-1 rounded-full bg-surface-2 px-2.5 py-0.5 text-[11px] font-medium text-ink-2 hover:bg-surface-3 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <span aria-hidden="true">+</span>
              <span>{s}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
