import { useEffect, useState, type ReactNode } from "react";
import {
  FlatCard,
  FormaHeading,
  PillButton,
  SegmentedControl,
  StatusBadge,
  type FormaAccent,
  type FormaTheme,
} from "../../components/forma";
import { isDemoMode, setDemoMode, xboardApi } from "../api";
import { HeroNetworkVisual } from "../components/HeroNetworkVisual";
import { AnimatedPrice } from "../components/AnimatedPrice";
import { LanguageSwitcher } from "../components/LanguageSwitcher";
import { IconMoon, IconSun } from "../components/XboardIcons";
import {
  PERIOD_ORDER,
  getPeriodLabel,
  parsePlanFeatures,
} from "../format";
import { useI18n, type I18nKey } from "../i18n";
import { renderRichContent } from "../markdown";
import type { GuestConfig, PlanItem, PlanPeriodKey } from "../types";

export interface LandingPageProps {
  siteName: string;
  siteDescription: string;
  logo?: string | null;
  guestConfig: GuestConfig;
  accent: FormaAccent;
  theme: FormaTheme;
  onSetAccent: (next: FormaAccent) => void;
  onToggleTheme: () => void;
  onOpenAuth: (mode: "login" | "register") => void;
  onOpenDownload?: () => void;
  onEnterDemo?: () => void;
  hideShell?: boolean;
}

function getFirstPeriod(plan: PlanItem): PlanPeriodKey | null {
  for (const key of PERIOD_ORDER) {
    const v = plan[key];
    if (typeof v === "number" && v >= 0) return key;
  }
  return null;
}

const HIGHLIGHTS: Array<{
  eyebrow: string;
  titleKey: I18nKey;
  descKey: I18nKey;
  icon: ReactNode;
}> = [
  {
    eyebrow: "01 / NETWORK",
    titleKey: "landing.highlight1Title",
    descKey: "landing.highlight1Desc",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18" />
        <path d="M12 3a14 14 0 0 1 0 18 14 14 0 0 1 0-18z" />
      </svg>
    ),
  },
  {
    eyebrow: "02 / CLIENTS",
    titleKey: "landing.highlight2Title",
    descKey: "landing.highlight2Desc",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3" y="4" width="18" height="12" rx="2.5" />
        <path d="M8 20h8M12 16v4" />
      </svg>
    ),
  },
  {
    eyebrow: "03 / SECURITY",
    titleKey: "landing.highlight3Title",
    descKey: "landing.highlight3Desc",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z" />
        <path d="m9.5 12 1.8 1.8 3.4-3.6" />
      </svg>
    ),
  },
];

export function LandingPage({
  siteName,
  siteDescription,
  logo,
  guestConfig,
  theme,
  onToggleTheme,
  onOpenAuth,
  onOpenDownload,
  onEnterDemo,
  hideShell = false,
}: LandingPageProps) {
  const { locale, t } = useI18n();
  const [plans, setPlans] = useState<PlanItem[]>([]);

  useEffect(() => {
    xboardApi
      .getGuestPlans()
      .then((res) => setPlans(Array.isArray(res) ? res.slice(0, 3) : []))
      .catch(() => setPlans([]));
  }, [locale]);

  const tagline =
    locale === "zh-CN" && siteDescription
      ? siteDescription
      : t("landing.defaultTagline");

  const body = (
    <>
      {/* Grand Cardless Hero with Full-Width Dotted World Map Background */}
      <section className="relative mx-auto mt-4 flex min-h-[380px] max-w-7xl flex-col items-center justify-center overflow-hidden py-12 sm:mt-6 sm:min-h-[480px] sm:py-16 lg:min-h-[560px] lg:py-20">
          {/* Dotted World Map + Nodes as Open Background */}
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-95">
            <HeroNetworkVisual className="h-full min-w-[860px] sm:h-auto sm:min-w-0 sm:w-full sm:max-w-7xl" />
          </div>

          {/* Foreground Centered Hero Copy & CTAs */}
          <div className="relative z-10 mx-auto max-w-3xl space-y-5 px-2 text-center sm:px-4">
            <div className="flex justify-center">
              <StatusBadge tone="ok" dot pulse>
                {t("landing.heroBadge")}
              </StatusBadge>
            </div>
            <h1 className="text-3xl font-bold tracking-tight leading-[1.12] text-ink sm:text-5xl lg:text-[58px]">
              <span className="whitespace-nowrap">{t("landing.heroTitle1")}</span>
              <span className="mt-1.5 block text-accent">{t("landing.heroTitle2")}</span>
            </h1>
            <p className="mx-auto max-w-lg text-sm leading-relaxed text-ink-2 sm:text-base">
              {tagline}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
              <PillButton
                size="md"
                variant="primary"
                className="px-7"
                onClick={() => onOpenAuth("register")}
              >
                {t("landing.start")}
              </PillButton>
              {isDemoMode() && onEnterDemo && (
                <PillButton
                  size="md"
                  variant="ghost"
                  onClick={() => {
                    setDemoMode(true);
                    onEnterDemo();
                  }}
                >
                  {t("common.demoPreview")}
                </PillButton>
              )}
            </div>

            {/* Subtle inline metrics pill */}
            <div className="pt-3">
              <div className="inline-flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 rounded-full bg-surface px-5 py-2 text-xs text-ink-2">
                <span>
                  <strong className="font-mono text-ink">&lt; 26ms</strong> {t("landing.metricLatency")}
                </span>
                <span className="hidden h-3 w-px bg-surface-3 sm:inline-block" />
                <span>
                  <strong className="font-mono text-ink">10 Gbps</strong> {t("landing.metricBandwidth")}
                </span>
                <span className="hidden h-3 w-px bg-surface-3 sm:inline-block" />
                <span>
                  <strong className="font-mono text-ink">{t("landing.metricPlatforms")}</strong>
                  {t("landing.metricPlatformsSuffix")}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Core Highlights */}
        <section id="features" className="mx-auto mt-6 max-w-6xl sm:mt-8">
          <div className="grid gap-4 sm:grid-cols-3">
            {HIGHLIGHTS.map((item) => (
              <FlatCard
                key={item.eyebrow}
                variant="surface"
                radius="xl"
                padding="md"
                className="flex flex-col gap-3"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-2xl bg-bg text-accent">
                    {item.icon}
                  </span>
                  <h3 className="text-base font-bold text-ink">{t(item.titleKey)}</h3>
                </div>
                <p className="text-xs leading-relaxed text-ink-2">{t(item.descKey)}</p>
              </FlatCard>
            ))}
          </div>
        </section>

        {/* Guest Plans Preview */}
        {plans.length > 0 && (
          <section id="pricing" className="mx-auto mt-14 max-w-6xl space-y-6 sm:mt-16">
            <div className="text-center">
              <div className="font-mono text-[10px] tracking-widest text-ink-3 uppercase">
                {t("landing.pricingEyebrow")}
              </div>
              <FormaHeading level="h2" className="mt-1">
                {t("landing.pricingTitle")}
              </FormaHeading>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-5">
              {plans.map((plan, idx) => {
                const firstPeriod = getFirstPeriod(plan);
                const price = firstPeriod ? plan[firstPeriod] ?? 0 : 0;
                const parsed = parsePlanFeatures(plan.content);
                const featured = idx === 1;
                const isLastOrphanOnMd = plans.length === 3 && idx === 2;

                return (
                  <FlatCard
                    key={plan.id}
                    variant="surface"
                    radius="xl"
                    padding="lg"
                    className={`flex flex-col justify-between gap-6 ${
                      featured ? "ring-2 ring-accent" : ""
                    } ${isLastOrphanOnMd ? "md:col-span-2 lg:col-span-1" : ""}`}
                  >
                    <div className="space-y-4">
                      <div className="flex flex-wrap gap-1.5">
                        {(plan.tags ?? []).map((t) => (
                          <StatusBadge
                            key={t}
                            tone={featured ? "accent" : "neutral"}
                            size="sm"
                          >
                            {t}
                          </StatusBadge>
                        ))}
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-ink">{plan.name}</h3>
                        <div className="mt-2 flex items-baseline gap-1.5">
                          <AnimatedPrice
                            cents={price}
                            symbol="¥"
                            delayMs={idx * 70}
                            className="text-3xl font-bold text-ink"
                          />
                          {firstPeriod && (
                            <span className="text-xs text-ink-3">
                              / {getPeriodLabel(firstPeriod)}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Key plan specs */}
                      <div className="grid grid-cols-3 gap-2 rounded-[18px] bg-bg p-3 text-center">
                        <div>
                          <div className="font-mono text-xs font-bold text-ink sm:text-sm">
                            {plan.transfer_enable} GB
                          </div>
                          <div className="text-[10px] text-ink-3">{t("plan.specTraffic")}</div>
                        </div>
                        <div>
                          <div className="font-mono text-xs font-bold text-ink sm:text-sm">
                            {plan.speed_limit ? `${plan.speed_limit}M` : t("common.unlimited")}
                          </div>
                          <div className="text-[10px] text-ink-3">{t("plan.specSpeed")}</div>
                        </div>
                        <div>
                          <div className="font-mono text-xs font-bold text-ink sm:text-sm">
                            {plan.device_limit ? t("common.devicesUnit", { count: plan.device_limit }) : t("common.unlimited")}
                          </div>
                          <div className="text-[10px] text-ink-3">{t("plan.specDevices")}</div>
                        </div>
                      </div>

                      {parsed.features.length > 0 ? (
                        <ul className="space-y-2 text-xs">
                          {parsed.features.slice(0, 4).map((f) => (
                            <li
                              key={f.label}
                              className={`flex items-start gap-2 ${
                                f.supported ? "text-ink-2" : "text-ink-3 line-through"
                              }`}
                            >
                              <span
                                className={`mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                                  f.supported
                                    ? "bg-ok-soft text-ok"
                                    : "bg-surface-2 text-ink-3"
                                }`}
                              >
                                {f.supported ? "✓" : "×"}
                              </span>
                              <span>{f.label}</span>
                            </li>
                          ))}
                        </ul>
                      ) : parsed.rawHtml ? (
                        <div
                          className="text-xs leading-relaxed text-ink-2 [&_li]:mb-1 [&_ul]:list-disc [&_ul]:pl-4"
                          dangerouslySetInnerHTML={{ __html: renderRichContent(parsed.rawHtml) }}
                        />
                      ) : null}
                    </div>

                    <PillButton
                      variant={featured ? "primary" : "secondary"}
                      size="md"
                      onClick={() => onOpenAuth("register")}
                      className="w-full justify-center"
                    >
                      {t("landing.choosePlan")}
                    </PillButton>
                  </FlatCard>
                );
              })}
            </div>
          </section>
        )}
    </>
  );

  if (hideShell) {
    return body;
  }

  return (
    <div className="min-h-dvh overflow-x-clip bg-bg text-ink">
      <div className="mx-auto max-w-[1440px] px-3 py-3 sm:px-6 sm:py-5 xl:px-8">
        <header className="sticky top-3 z-30 flex items-center gap-1.5 rounded-full border border-surface-3/65 bg-surface p-1.5 pr-2 ring-[3px] ring-bg sm:gap-2 sm:p-2">
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-accent text-accent-fg sm:size-9">
            {logo ? (
              <img src={logo} alt={siteName} className="size-5 rounded-full object-contain" />
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M3 19 10 5h5L8 19zm8 0 5.5-11L22 19z" />
              </svg>
            )}
          </span>
          <span className="min-w-0 truncate px-1 text-sm font-bold tracking-tight sm:text-base">
            {siteName}
          </span>

          {onOpenDownload && (
            <div className="ml-2 hidden sm:block">
              <SegmentedControl
                size="sm"
                ariaLabel={t("home.switchAria")}
                value="landing"
                options={[
                  { value: "landing", label: t("home.switchLanding") },
                  { value: "download", label: t("home.switchDownload") },
                ]}
                onChange={(next) => {
                  if (next === "download") onOpenDownload();
                }}
              />
            </div>
          )}

          <div className="mr-auto" />

          <LanguageSwitcher align="right" />

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === "dark" ? t("common.switchToLight") : t("common.switchToDark")}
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

        {body}

        {/* Footer */}
        <footer className="mx-auto mt-14 flex max-w-6xl flex-col items-center justify-between gap-3 border-t border-surface-2 py-6 text-center text-xs text-ink-3 sm:mt-16 sm:flex-row sm:text-left">
          <span>© {new Date().getFullYear()} {siteName}</span>
          <div className="flex flex-wrap items-center justify-center gap-4">
            {onOpenDownload && (
              <button
                type="button"
                onClick={onOpenDownload}
                className="cursor-pointer hover:text-ink"
              >
                {t("nav.download")}
              </button>
            )}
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
