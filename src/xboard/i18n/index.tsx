import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { enUS } from "./en-US";
import { ruRU } from "./ru-RU";
import { zhCN, type I18nDict, type I18nKey } from "./zh-CN";
import { zhTW } from "./zh-TW";

export type Locale = "zh-CN" | "zh-TW" | "en-US" | "ru-RU";
export type { I18nKey };

export interface LocaleOption {
  value: Locale;
  label: string;
  short: string;
}

export const LOCALE_OPTIONS: LocaleOption[] = [
  { value: "zh-CN", label: "简体中文", short: "简" },
  { value: "zh-TW", label: "繁體中文", short: "繁" },
  { value: "en-US", label: "English", short: "EN" },
  { value: "ru-RU", label: "Русский", short: "RU" },
];

const DICTS: Record<Locale, I18nDict> = {
  "zh-CN": zhCN,
  "zh-TW": zhTW,
  "en-US": enUS,
  "ru-RU": ruRU,
};

const STORAGE_KEY = "forma_xboard_locale";

function normalizeLocale(raw: string | null | undefined): Locale | null {
  if (!raw) return null;
  const lower = raw.trim().toLowerCase();
  if (lower === "zh-cn" || lower === "zh_cn" || lower === "zh-hans") return "zh-CN";
  if (
    lower === "zh-tw" ||
    lower === "zh_tw" ||
    lower === "zh-hk" ||
    lower === "zh-mo" ||
    lower === "zh-hant"
  ) {
    return "zh-TW";
  }
  if (lower.startsWith("zh")) return "zh-CN";
  if (lower.startsWith("ru")) return "ru-RU";
  if (lower.startsWith("en")) return "en-US";
  return null;
}

function detectInitialLocale(): Locale {
  if (typeof window !== "undefined") {
    try {
      const saved = normalizeLocale(window.localStorage.getItem(STORAGE_KEY));
      if (saved) return saved;
    } catch {
      // ignore storage access errors
    }
    const winI18n = window.settings?.i18n;
    if (Array.isArray(winI18n) && winI18n.length > 0) {
      const first = normalizeLocale(winI18n[0]);
      if (first) return first;
    }
    const nav = normalizeLocale(navigator.language);
    if (nav) return nav;
  }
  return "zh-CN";
}

let activeLocale: Locale = detectInitialLocale();

export function getCurrentLocale(): Locale {
  return activeLocale;
}

export function translate(
  locale: Locale,
  key: I18nKey,
  vars?: Record<string, string | number>
): string {
  const dict = DICTS[locale] ?? zhCN;
  let text = dict[key] ?? zhCN[key] ?? key;
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      text = text.replaceAll(`{${k}}`, String(v));
    }
  }
  return text;
}

export interface I18nContextValue {
  locale: Locale;
  setLocale: (next: Locale) => void;
  t: (key: I18nKey, vars?: Record<string, string | number>) => string;
}

const I18nContext = createContext<I18nContextValue>({
  locale: "zh-CN",
  setLocale: () => {},
  t: (key, vars) => translate("zh-CN", key, vars),
});

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(() => detectInitialLocale());

  const setLocale = useCallback((next: Locale) => {
    activeLocale = next;
    setLocaleState(next);
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // ignore storage errors
      }
    }
    if (typeof document !== "undefined") {
      document.documentElement.lang = next;
    }
  }, []);

  useEffect(() => {
    activeLocale = locale;
    if (typeof document !== "undefined") {
      document.documentElement.lang = locale;
    }
  }, [locale]);

  const t = useCallback(
    (key: I18nKey, vars?: Record<string, string | number>) =>
      translate(locale, key, vars),
    [locale]
  );

  const value = useMemo(
    () => ({ locale, setLocale, t }),
    [locale, setLocale, t]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  return useContext(I18nContext);
}
