import { FlatPopoverMenu } from "../../components/forma";
import { LOCALE_OPTIONS, useI18n } from "../i18n";

export function LanguageSwitcher({
  align = "right",
  compact = false,
}: {
  align?: "left" | "right";
  compact?: boolean;
}) {
  const { locale, setLocale, t } = useI18n();
  const active = LOCALE_OPTIONS.find((o) => o.value === locale) ?? LOCALE_OPTIONS[0];

  return (
    <FlatPopoverMenu
      align={align}
      triggerLabel={t("common.switchLanguage")}
      trigger={
        <span
          className={`inline-flex cursor-pointer items-center justify-center gap-1 rounded-full text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink ${
            compact ? "h-8 px-2.5 text-xs" : "h-8 px-2.5 text-xs sm:h-9"
          }`}
        >
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="9" />
            <path d="M3 12h18" />
            <path d="M12 3a14 14 0 0 1 0 18 14 14 0 0 1 0-18z" />
          </svg>
          <span className="font-mono text-[11px] font-semibold">{active.short}</span>
        </span>
      }
      items={LOCALE_OPTIONS.map((opt) => ({
        id: opt.value,
        label: opt.label,
        icon:
          opt.value === locale ? (
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-accent"
              aria-hidden="true"
            >
              <path d="M20 6 9 17l-5-5" />
            </svg>
          ) : (
            <span className="font-mono text-[10px] font-semibold text-ink-3">
              {opt.short}
            </span>
          ),
        onSelect: () => setLocale(opt.value),
      }))}
    />
  );
}
