import { useEffect, useState } from "react";
import { DEFAULT_SWATCHES } from "../../styles/palette";

export interface FlatColorPickerProps {
  label?: string;
  value: string;
  onChange: (hex: string) => void;
  swatches?: string[];
  className?: string;
}

function normalizeHex(raw: string): string | null {
  const cleaned = raw.trim().replace(/^#/, "");
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) return `#${cleaned.toUpperCase()}`;
  return null;
}

export function FlatColorPicker({
  label,
  value,
  onChange,
  swatches = DEFAULT_SWATCHES,
  className = "",
}: FlatColorPickerProps) {
  const [draft, setDraft] = useState(value.toUpperCase());

  useEffect(() => {
    setDraft(value.toUpperCase());
  }, [value]);

  const commit = (raw: string) => {
    const valid = normalizeHex(raw);
    if (valid) {
      setDraft(valid);
      onChange(valid);
    } else {
      setDraft(value.toUpperCase());
    }
  };

  return (
    <div className={`space-y-3 ${className}`}>
      {label && (
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold tracking-tight text-ink">
            {label}
          </span>
          <span className="font-mono text-[11px] font-semibold text-ink-2">
            {value.toUpperCase()}
          </span>
        </div>
      )}

      <div className="flex items-center gap-2.5 rounded-[22px] bg-bg p-2.5 motion-safe:transition-colors motion-safe:duration-350 motion-safe:ease-atelier">
        <label className="forma-action focus-within:outline-accent relative grid h-9 w-9 shrink-0 cursor-pointer place-items-center overflow-hidden rounded-full outline-2 outline-surface">
          <span
            aria-hidden="true"
            className="h-full w-full"
            style={{ backgroundColor: value }}
          />
          <input
            type="color"
            value={value}
            aria-label="选择自定义颜色"
            onChange={(e) => onChange(e.target.value.toUpperCase())}
            className="absolute inset-0 cursor-pointer opacity-0"
          />
        </label>

        <input
          type="text"
          value={draft}
          maxLength={7}
          aria-label="HEX 色值输入"
          onChange={(e) => setDraft(e.target.value)}
          onBlur={() => commit(draft)}
          onKeyDown={(e) => {
            if (e.key === "Enter") commit(draft);
          }}
          className="forma-field h-9 min-w-0 flex-1 rounded-full bg-surface px-3.5 font-mono text-xs font-semibold text-ink uppercase focus:outline-2 focus:outline-accent"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {swatches.map((hex) => {
          const active = hex.toUpperCase() === value.toUpperCase();
          return (
            <button
              key={hex}
              type="button"
              aria-label={`选择颜色 ${hex}`}
              aria-pressed={active}
              onClick={() => onChange(hex.toUpperCase())}
              style={{ backgroundColor: hex }}
              className={`h-7 w-7 cursor-pointer rounded-full motion-safe:transition-transform motion-safe:duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                active
                  ? "forma-spring-pop outline-2 outline-ink outline-offset-2"
                  : "motion-safe:hover:scale-110 motion-safe:active:scale-95"
              }`}
            />
          );
        })}
      </div>
    </div>
  );
}
