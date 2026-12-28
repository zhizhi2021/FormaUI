import { useId, useState } from "react";

export interface FlatPasswordInputProps {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  showStrength?: boolean;
  hint?: string;
  error?: string;
  disabled?: boolean;
  className?: string;
}

function scorePassword(pwd: string): 0 | 1 | 2 | 3 | 4 {
  if (!pwd) return 0;
  let score = 0;
  if (pwd.length >= 6) score += 1;
  if (pwd.length >= 10) score += 1;
  if (/[A-Z]/.test(pwd) && /[a-z]/.test(pwd)) score += 1;
  if (/\d/.test(pwd) && /[^A-Za-z0-9]/.test(pwd)) score += 1;
  return Math.min(4, Math.max(1, score)) as 1 | 2 | 3 | 4;
}

function getPasswordUi() {
  const lang = typeof document !== "undefined" ? document.documentElement.lang : "zh-CN";
  if (lang === "en-US") {
    return {
      labels: ["Empty", "Weak", "Fair", "Good", "Strong"] as const,
      placeholder: "Enter password…",
      show: "Show password",
      hide: "Hide password",
    };
  }
  if (lang === "ru-RU") {
    return {
      labels: ["Не введён", "Слабый", "Средний", "Хороший", "Надёжный"] as const,
      placeholder: "Введите пароль…",
      show: "Показать пароль",
      hide: "Скрыть пароль",
    };
  }
  if (lang === "zh-TW") {
    return {
      labels: ["未輸入", "較弱", "一般", "良好", "很強"] as const,
      placeholder: "輸入密碼…",
      show: "顯示密碼",
      hide: "隱藏密碼",
    };
  }
  return {
    labels: ["未输入", "较弱", "一般", "良好", "很强"] as const,
    placeholder: "输入密码…",
    show: "显示密码",
    hide: "隐藏密码",
  };
}

const STRENGTH_STYLE: Record<0 | 1 | 2 | 3 | 4, { bar: string; text: string }> = {
  0: { bar: "bg-surface-2", text: "text-ink-3" },
  1: { bar: "bg-danger", text: "text-danger" },
  2: { bar: "bg-warn", text: "text-warn" },
  3: { bar: "bg-accent", text: "text-accent" },
  4: { bar: "bg-ok", text: "text-ok" },
};

export function FlatPasswordInput({
  label,
  value,
  onChange,
  placeholder,
  showStrength = true,
  hint,
  error,
  disabled = false,
  className = "",
}: FlatPasswordInputProps) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  const strength = scorePassword(value);
  const ui = getPasswordUi();
  const meta = { ...STRENGTH_STYLE[strength], label: ui.labels[strength] };
  const resolvedPlaceholder = placeholder ?? ui.placeholder;

  return (
    <div className={`space-y-2 ${className}`}>
      {label && (
        <label
          htmlFor={id}
          className="block text-xs font-semibold tracking-tight text-ink"
        >
          {label}
        </label>
      )}

      <div
        className={[
          "forma-field flex h-12 items-center gap-2 rounded-full bg-surface-2 pr-2 pl-4 focus-within:bg-bg focus-within:outline-2",
          error
            ? "outline-2 outline-danger focus-within:outline-danger"
            : "focus-within:outline-accent",
          disabled ? "opacity-50" : "",
        ].join(" ")}
      >
        <input
          id={id}
          type={visible ? "text" : "password"}
          disabled={disabled}
          value={value}
          placeholder={resolvedPlaceholder}
          aria-invalid={Boolean(error)}
          onChange={(e) => onChange(e.target.value)}
          className="w-full min-w-0 bg-transparent text-sm text-ink placeholder:text-ink-3 outline-none"
        />

        <button
          type="button"
          disabled={disabled}
          aria-label={visible ? ui.hide : ui.show}
          aria-pressed={visible}
          onClick={() => setVisible((v) => !v)}
          className="grid h-8 w-8 shrink-0 forma-action cursor-pointer place-items-center rounded-full bg-surface text-ink-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed"
        >
          {visible ? (
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a21.8 21.8 0 0 1 5.06-5.94" />
              <path d="M9.9 4.24A10.94 10.94 0 0 1 12 4c7 0 11 8 11 8a21.8 21.8 0 0 1-2.16 3.19" />
              <path d="M1 1l22 22" />
            </svg>
          ) : (
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          )}
        </button>
      </div>

      {showStrength && (
        <div className="flex items-center gap-2 pt-0.5">
          <div className="flex flex-1 items-center gap-1.5" aria-hidden="true">
            {[1, 2, 3, 4].map((step) => (
              <span
                key={step}
                className={`h-1.5 flex-1 rounded-full motion-safe:transition-colors motion-safe:duration-250 motion-safe:ease-atelier ${
                  strength >= step ? meta.bar : "bg-surface-2"
                }`}
              />
            ))}
          </div>
          <span className={`font-mono text-[10px] font-semibold ${meta.text}`}>
            {meta.label}
          </span>
        </div>
      )}

      {error ? (
        <p className="text-[11px] font-medium text-danger">{error}</p>
      ) : (
        hint && <p className="text-[11px] text-ink-3">{hint}</p>
      )}
    </div>
  );
}
