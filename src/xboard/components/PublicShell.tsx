import type { ReactNode } from "react";
import {
  PillButton,
  SegmentedControl,
  type FormaTheme,
} from "../../components/forma";
import { useI18n } from "../i18n";
import type { GuestConfig } from "../types";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { IconMoon, IconSun } from "./XboardIcons";

export interface PublicShellProps {
  siteName: string;
  logo?: string | null;
  guestConfig: GuestConfig;
  theme: FormaTheme;
  activeView: "landing" | "download";
  onChangeView: (next: "landing" | "download") => void;
  onToggleTheme: () => void;
  onOpenAuth: (mode: "login" | "register") => void;
  children: ReactNode;
}

export function PublicShell({
  siteName,
  logo,
  guestConfig,
  theme,
  activeView,
  onChangeView,
  onToggleTheme,
  onOpenAuth,
  children,
}: PublicShellProps) {
  const { t } = useI18n();

  const viewOptions: Array<{ value: "landing" | "download"; label: string }> = [
    { value: "landing", label: t("home.switchLanding") },
    { value: "download", label: t("home.switchDownload") },
  ];

  return (
    <div className="min-h-dvh overflow-x-clip bg-bg text-ink">
      <div className="mx-auto max-w-[1440px] px-3 py-3 sm:px-6 sm:py-5 xl:px-8">
        {/* Persistent floating capsule top bar — zero remount, zero layout shift */}
        <header className="sticky top-3 z-30 flex items-center gap-1.5 rounded-full border border-surface-3/65 bg-surface p-1.5 pr-2 ring-[3px] ring-bg sm:gap-2 sm:p-2">
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-accent text-accent-fg sm:size-9">
            {logo ? (
              <img
                src={logo}
                alt={siteName}
                className="size-5 rounded-full object-contain"
              />
            ) : (
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M3 19 10 5h5L8 19zm8 0 5.5-11L22 19z" />
              </svg>
            )}
          </span>
          <span className="min-w-0 truncate px-1 text-sm font-bold tracking-tight sm:text-base">
            {siteName}
          </span>

          <div className="ml-2 hidden sm:block">
            <SegmentedControl
              size="sm"
              ariaLabel={t("home.switchAria")}
              value={activeView}
              options={viewOptions}
              onChange={onChangeView}
            />
          </div>

          <div className="mr-auto" />

          <LanguageSwitcher align="right" />

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={
              theme === "dark"
                ? t("common.switchToLight")
                : t("common.switchToDark")
            }
            className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-full text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink sm:size-9"
          >
            {theme === "dark" ? <IconSun /> : <IconMoon />}
          </button>

          <PillButton
            size="sm"
            variant="secondary"
            className="shrink-0"
            onClick={() => onOpenAuth("login")}
          >
            {t("landing.login")}
          </PillButton>
          <PillButton
            size="sm"
            variant="primary"
            className="shrink-0"
            onClick={() => onOpenAuth("register")}
          >
            <span className="sm:hidden">{t("landing.startShort")}</span>
            <span className="hidden sm:inline">{t("landing.start")}</span>
          </PillButton>
        </header>

        {/* Persistent mobile mode switcher */}
        <div className="mt-3 flex justify-center sm:hidden">
          <SegmentedControl
            size="sm"
            ariaLabel={t("home.switchAria")}
            value={activeView}
            options={viewOptions}
            onChange={onChangeView}
          />
        </div>

        {children}

        {/* Shared Footer */}
        <footer className="mx-auto mt-14 flex max-w-6xl flex-col items-center justify-between gap-3 border-t border-surface-2 py-6 text-center text-xs text-ink-3 sm:mt-16 sm:flex-row sm:text-left">
          <span>
            © {new Date().getFullYear()} {siteName}
          </span>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={() =>
                onChangeView(activeView === "landing" ? "download" : "landing")
              }
              className="cursor-pointer hover:text-ink"
            >
              {activeView === "landing"
                ? t("nav.download")
                : t("download.switchToLanding")}
            </button>
            {guestConfig.tos_url && (
              <a
                href={guestConfig.tos_url}
                target="_blank"
                rel="noreferrer"
                className="hover:text-ink"
              >
                {t("landing.tos")}
              </a>
            )}
            <button
              type="button"
              onClick={() => onOpenAuth("login")}
              className="cursor-pointer hover:text-ink"
            >
              {t("landing.login")}
            </button>
            <button
              type="button"
              onClick={() => onOpenAuth("register")}
              className="cursor-pointer hover:text-ink"
            >
              {t("landing.register")}
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}
