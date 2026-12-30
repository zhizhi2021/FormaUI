import {
  Component,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ErrorInfo,
  type ReactNode,
} from "react";
import {
  FlatAlertBanner,
  FlatBackToTop,
  FlatDrawer,
  FlatModal,
  FlatPopoverMenu,
  FlatSidebarNav,
  FlatToastViewport,
  FormaLoader,
  FormaViewTransition,
  PillButton,
  SculptedNotificationCenter,
  StatusBadge,
  useFormaTheme,
  useFormaToast,
  type NotificationItem,
  type SidebarNavItem,
} from "../components/forma";
import {
  getStoredAuth,
  isDemoEmpty,
  isDemoMode,
  registerUnauthorizedHandler,
  setDemoEmpty,
  setDemoMode,
  setStoredAuth,
  xboardApi,
} from "./api";
import {
  IconDashboard,
  IconDownload,
  IconGift,
  IconInvite,
  IconKnowledge,
  IconLogout,
  IconMoon,
  IconNodes,
  IconOrder,
  IconPlan,
  IconProfile,
  IconSun,
  IconTicket,
  IconTraffic,
} from "./components/XboardIcons";
import { LanguageSwitcher } from "./components/LanguageSwitcher";
import { PublicShell } from "./components/PublicShell";
import { formatBytes, formatCurrency, formatDate, formatDateTime } from "./format";
import { I18nProvider, useI18n, type I18nKey } from "./i18n";
import { renderRichContent } from "./markdown";
import { AuthPage } from "./pages/AuthPage";
import { DashboardPage } from "./pages/DashboardPage";
import { DownloadPage } from "./pages/DownloadPage";
import { GiftCardPage } from "./pages/GiftCardPage";
import { InvitePage } from "./pages/InvitePage";
import { KnowledgePage } from "./pages/KnowledgePage";
import { LandingPage } from "./pages/LandingPage";
import { NodesPage } from "./pages/NodesPage";
import { OrdersPage } from "./pages/OrdersPage";
import { PlansPage } from "./pages/PlansPage";
import { ProfilePage } from "./pages/ProfilePage";
import { TicketsPage } from "./pages/TicketsPage";
import { TrafficPage } from "./pages/TrafficPage";
import type {
  GuestConfig,
  NoticeItem,
  OrderItem,
  UserCommConfig,
  UserInfo,
  UserStat,
  UserSubscribe,
  XboardPage,
} from "./types";

const VALID_PAGES: XboardPage[] = [
  "dashboard",
  "download",
  "plan",
  "node",
  "traffic",
  "order",
  "knowledge",
  "invite",
  "gift-card",
  "ticket",
  "profile",
];

const PAGE_TITLE_KEYS: Record<XboardPage, I18nKey> = {
  dashboard: "nav.dashboard",
  download: "nav.download",
  knowledge: "nav.knowledge",
  plan: "nav.plan",
  node: "nav.node",
  traffic: "nav.traffic",
  order: "nav.order",
  invite: "nav.invite",
  "gift-card": "nav.giftCard",
  ticket: "nav.ticket",
  profile: "nav.profile",
};

function parseHashRoute(): { page: XboardPage; tradeNo: string | null } {
  const raw = window.location.hash.replace(/^#\/?/, "").split("?")[0];
  const [segment, subId] = raw.split("/");
  if (segment === "order" && subId) {
    return { page: "order", tradeNo: decodeURIComponent(subId) };
  }
  if (VALID_PAGES.includes(segment as XboardPage)) {
    return { page: segment as XboardPage, tradeNo: null };
  }
  return { page: "dashboard", tradeNo: null };
}

function IconButton({
  label,
  children,
  onClick,
}: {
  label: string;
  children: ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={onClick}
      className="relative grid size-9 shrink-0 cursor-pointer place-items-center rounded-full text-ink-2 motion-safe:transition-colors motion-safe:duration-200 motion-safe:ease-atelier hover:bg-surface-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      {children}
    </button>
  );
}

function IconBell() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 10a7 7 0 0 1 14 0v3l2 4H3l2-4z" />
      <path d="M10 20q2 3 4 0" />
    </svg>
  );
}

function IconMenu() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 6h18M3 12h18M3 18h18" />
    </svg>
  );
}

const NOTICE_SEEN_KEY = "forma_xboard_seen_notice";

function getNoticeFingerprint(n: NoticeItem): string {
  return `${n.id}:${n.updated_at || n.created_at}`;
}

function readSeenNotice(): string | null {
  try {
    return window.localStorage.getItem(NOTICE_SEEN_KEY);
  } catch {
    return null;
  }
}

function markNoticeSeen(n: NoticeItem): void {
  try {
    window.localStorage.setItem(NOTICE_SEEN_KEY, getNoticeFingerprint(n));
  } catch {
    // ignore storage errors
  }
}

export interface XboardAppProps {
  embedded?: boolean;
  onExitEmbedded?: () => void;
}

class XboardErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean; message: string }
> {
  state = { hasError: false, message: "" };

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error?.message || "" };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Error captured cleanly by recovery UI
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    const lang = typeof document !== "undefined" ? document.documentElement.lang : "zh-CN";
    const title =
      lang === "en-US"
        ? "Something went wrong"
        : lang === "ru-RU"
        ? "Произошла ошибка"
        : lang === "zh-TW"
        ? "頁面發生異常"
        : "页面渲染异常";
    const reloadLabel =
      lang === "en-US"
        ? "Reload Page"
        : lang === "ru-RU"
        ? "Перезагрузить"
        : lang === "zh-TW"
        ? "重新載入"
        : "重新加载";

    return (
      <div className="grid min-h-dvh place-items-center bg-bg p-6 text-ink">
        <div className="w-full max-w-md space-y-4 rounded-card-xl bg-surface p-7 text-center">
          <h2 className="text-lg font-bold text-ink">{title}</h2>
          {this.state.message && (
            <p className="break-words rounded-[14px] bg-bg px-3.5 py-2.5 font-mono text-xs text-ink-3">
              {this.state.message}
            </p>
          )}
          <PillButton
            variant="primary"
            size="sm"
            onClick={() => window.location.reload()}
          >
            {reloadLabel}
          </PillButton>
        </div>
      </div>
    );
  }
}

export function XboardApp(props: XboardAppProps) {
  return (
    <XboardErrorBoundary>
      <I18nProvider>
        <XboardAppInner {...props} />
      </I18nProvider>
    </XboardErrorBoundary>
  );
}

function XboardAppInner({ embedded = false, onExitEmbedded }: XboardAppProps) {
  const { t } = useI18n();
  const winSettings = typeof window !== "undefined" ? window.settings : undefined;
  const defaultAccent =
    winSettings?.theme?.accent === "mono" ? "mono" : "glacier";
  const defaultTheme =
    winSettings?.theme?.mode === "dark" ? "dark" : "light";

  const { accent, theme, setAccent, setTheme, toggleTheme } = useFormaTheme(
    defaultTheme,
    defaultAccent
  );
  const { toasts, push, dismiss } = useFormaToast();

  const urlHomeParam =
    typeof window !== "undefined"
      ? new URLSearchParams(window.location.search).get("home")
      : null;
  const defaultHomeView: "landing" | "download" =
    urlHomeParam === "download"
      ? "download"
      : urlHomeParam === "landing"
      ? "landing"
      : winSettings?.home_page === "download"
      ? "download"
      : "landing";

  const [booting, setBooting] = useState(true);
  const [authed, setAuthed] = useState<boolean>(() => Boolean(getStoredAuth()));
  const [guestView, setGuestView] = useState<
    "landing" | "download" | "login" | "register"
  >(() => {
    const raw = window.location.hash.replace(/^#\/?/, "");
    const path = raw.split("?")[0];
    const hasTokenOrInvite =
      raw.includes("verify=") ||
      raw.includes("code=") ||
      window.location.search.includes("verify=") ||
      window.location.search.includes("code=");
    if (path === "register" || raw.includes("code=") || window.location.search.includes("code=")) {
      return "register";
    }
    if (path === "login" || path === "forget" || hasTokenOrInvite) {
      return "login";
    }
    if (path === "download") {
      return "download";
    }
    if (path === "landing" || path === "home") {
      return "landing";
    }
    return defaultHomeView;
  });
  const initialRoute = embedded
    ? { page: "dashboard" as XboardPage, tradeNo: null }
    : parseHashRoute();
  const [page, setPage] = useState<XboardPage>(initialRoute.page);
  const [overlay, setOverlay] = useState<"nav" | "inbox" | null>(null);

  const [guestConfig, setGuestConfig] = useState<GuestConfig | null>(null);
  const [commConfig, setCommConfig] = useState<UserCommConfig | null>(null);
  const [user, setUser] = useState<UserInfo | null>(null);
  const [subscribe, setSubscribe] = useState<UserSubscribe | null>(null);
  const [stat, setStat] = useState<UserStat>([0, 0, 0]);
  const [notices, setNotices] = useState<NoticeItem[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [activeNotice, setActiveNotice] = useState<NoticeItem | null>(null);
  const [bannerModalOpen, setBannerModalOpen] = useState(false);
  const [pendingTradeNo, setPendingTradeNo] = useState<string | null>(
    initialRoute.tradeNo
  );
  const [pendingOrder, setPendingOrder] = useState<OrderItem | null>(null);

  const siteName = winSettings?.title || "Forma VPN";
  const siteDescription =
    winSettings?.description || guestConfig?.app_description || "";
  const logo = winSettings?.logo || guestConfig?.logo || null;

  useEffect(() => {
    if (embedded || typeof document === "undefined") return;
    if (!authed) {
      document.title =
        guestView === "landing"
          ? siteName
          : guestView === "download"
          ? `${t("nav.download")} · ${siteName}`
          : `${t(guestView === "register" ? "auth.tabRegister" : "auth.tabLogin")} · ${siteName}`;
      return;
    }
    document.title = `${t(PAGE_TITLE_KEYS[page])} · ${siteName}`;
  }, [embedded, authed, guestView, page, siteName, t]);

  const notify = useCallback(
    (
      title: string,
      description?: string,
      tone: "ok" | "danger" | "warn" | "accent" = "accent"
    ) => {
      push({ title, description, tone });
    },
    [push]
  );

  const closeOverlay = useCallback(() => setOverlay(null), []);

  const navigate = useCallback(
    (next: XboardPage) => {
      setPage(next);
      setOverlay(null);
      if (!embedded) {
        window.location.hash = `#/${next}`;
      }
      window.scrollTo({ top: 0, behavior: "auto" });
    },
    [embedded]
  );

  useEffect(() => {
    if (embedded) return;
    const onHash = () => {
      const next = parseHashRoute();
      setPage(next.page);
      if (next.tradeNo) setPendingTradeNo(next.tradeNo);

      const raw = window.location.hash.replace(/^#\/?/, "");
      const path = raw.split("?")[0];
      if (path === "register" || raw.includes("code=")) {
        setGuestView("register");
      } else if (path === "login" || path === "forget" || raw.includes("verify=")) {
        setGuestView("login");
      } else if (path === "download") {
        setGuestView("download");
      } else if (path === "landing" || path === "home") {
        setGuestView("landing");
      } else if (path === "" || path === "/") {
        setGuestView(defaultHomeView);
      }
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, [embedded, defaultHomeView]);

  useEffect(() => {
    registerUnauthorizedHandler(() => {
      setAuthed(false);
      setUser(null);
      setSubscribe(null);
    });
    return () => registerUnauthorizedHandler(null);
  }, []);

  const loadCoreData = useCallback(async () => {
    const [infoRes, subRes, statRes, commRes, noticeRes] = await Promise.all([
      xboardApi.getUserInfo(),
      xboardApi.getSubscribe(),
      xboardApi.getStat(),
      xboardApi.getUserCommConfig(),
      xboardApi.getNotices(1).catch(() => ({ data: [], total: 0 })),
    ]);
    setUser(infoRes);
    setSubscribe(subRes);
    setStat(Array.isArray(statRes) ? (statRes as UserStat) : [0, 0, 0]);
    setCommConfig(commRes);
    let list = Array.isArray(noticeRes.data) ? [...noticeRes.data] : [];
    if (noticeRes.total > list.length && list.length > 0) {
      const page2 = await xboardApi.getNotices(2).catch(() => ({ data: [], total: noticeRes.total }));
      if (Array.isArray(page2.data) && page2.data.length > 0) {
        list = [...list, ...page2.data];
      }
    }
    setNotices(list);
    const seenKey = readSeenNotice();
    setNotifications(
      list.map((n, idx) => ({
        id: String(n.id),
        title: n.title,
        body: n.content.replace(/<[^>]+>/g, ""),
        time: formatDate(n.created_at),
        tag: n.tags?.[0] ?? t("header.demoBanner"),
        tone: idx === 0 ? "accent" : "neutral",
        read: idx > 0 || seenKey === getNoticeFingerprint(n),
      }))
    );

    if (list.length > 0) {
      const explicitPopup = list.find((n) => n.popup === true || n.popup === 1);
      const hasPopupField = list.some((n) => n.popup !== undefined && n.popup !== null);
      const popupTarget = explicitPopup ?? (!hasPopupField ? list[0] : null);
      if (popupTarget && seenKey !== getNoticeFingerprint(popupTarget)) {
        setActiveNotice(popupTarget);
      }
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const gConf = await xboardApi.getGuestConfig();
        if (!active) return;
        setGuestConfig(gConf);

        if (embedded && isDemoMode() && !getStoredAuth()) {
          await xboardApi.login("alex@forma.network", "demo123456");
          if (active) setAuthed(true);
        }

        if (getStoredAuth()) {
          await loadCoreData();
          if (active) setAuthed(true);
        }
      } catch {
        if (active) setAuthed(false);
      } finally {
        if (active) setBooting(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [embedded, loadCoreData]);

  const handleAuthenticated = useCallback(async (redirectPage?: string) => {
    setBooting(true);
    try {
      await loadCoreData();
      setAuthed(true);
      const target =
        redirectPage && VALID_PAGES.includes(redirectPage as XboardPage)
          ? (redirectPage as XboardPage)
          : "dashboard";
      navigate(target);
    } catch (err) {
      notify(t("common.loadAccountFailed"), err instanceof Error ? err.message : undefined, "danger");
    } finally {
      setBooting(false);
    }
  }, [loadCoreData, navigate, notify, t]);

  const handleLogout = useCallback(() => {
    setStoredAuth(null);
    setAuthed(false);
    setUser(null);
    setSubscribe(null);
    setGuestView(defaultHomeView);
    notify(t("common.logoutSuccess"), undefined, "accent");
  }, [defaultHomeView, notify, t]);

  const navItems: SidebarNavItem[] = useMemo(
    () => [
      { id: "dashboard", label: t("nav.dashboard"), icon: <IconDashboard />, group: t("nav.group.overview") },
      { id: "download", label: t("nav.download"), icon: <IconDownload />, group: t("nav.group.overview") },
      { id: "knowledge", label: t("nav.knowledge"), icon: <IconKnowledge />, group: t("nav.group.overview") },
      { id: "plan", label: t("nav.plan"), icon: <IconPlan />, group: t("nav.group.subscription") },
      { id: "node", label: t("nav.node"), icon: <IconNodes />, group: t("nav.group.subscription") },
      { id: "traffic", label: t("nav.traffic"), icon: <IconTraffic />, group: t("nav.group.subscription") },
      {
        id: "order",
        label: t("nav.order"),
        icon: <IconOrder />,
        badge: stat[0] > 0 ? stat[0] : undefined,
        group: t("nav.group.finance"),
      },
      { id: "invite", label: t("nav.invite"), icon: <IconInvite />, group: t("nav.group.finance") },
      { id: "gift-card", label: t("nav.giftCard"), icon: <IconGift />, group: t("nav.group.finance") },
      {
        id: "ticket",
        label: t("nav.ticket"),
        icon: <IconTicket />,
        badge: stat[1] > 0 ? stat[1] : undefined,
        group: t("nav.group.support"),
      },
      { id: "profile", label: t("nav.profile"), icon: <IconProfile />, group: t("nav.group.support") },
    ],
    [stat, t]
  );

  const unread = notifications.filter((n) => !n.read).length;

  const sidebar = (
    <FlatSidebarNav
      brand={siteName}
      items={navItems}
      activeId={page}
      onChange={(id) => navigate(id as XboardPage)}
      className="bg-surface! [&_nav_button]:py-2.5! [&_nav_button]:text-sm!"
    />
  );

  if (booting) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-bg text-ink">
        <FormaLoader size="lg" />
        <p className="text-xs font-medium text-ink-3">{t("common.loading")}</p>
      </div>
    );
  }

  if (!authed) {
    const fallbackGuest: GuestConfig = guestConfig ?? {
      tos_url: null,
      is_email_verify: 0,
      is_invite_force: 0,
      email_whitelist_suffix: 0,
      is_captcha: 0,
      captcha_type: "recaptcha",
      recaptcha_site_key: null,
      turnstile_site_key: null,
      app_description: siteDescription,
      app_url: null,
      logo: null,
    };

    return (
      <>
        {guestView === "landing" || guestView === "download" ? (
          <PublicShell
            siteName={siteName}
            logo={logo}
            guestConfig={fallbackGuest}
            theme={theme}
            activeView={guestView}
            onChangeView={(next) => {
              setGuestView(next);
              if (!embedded) {
                window.location.hash = next === "download" ? "#/download" : "#/landing";
              }
              window.scrollTo({ top: 0, behavior: "auto" });
            }}
            onToggleTheme={toggleTheme}
            onOpenAuth={(mode) => {
              setGuestView(mode);
              if (!embedded) window.location.hash = `#/${mode}`;
              window.scrollTo({ top: 0, behavior: "auto" });
            }}
          >
            <FormaViewTransition viewKey={guestView} direction="fade">
              {guestView === "landing" ? (
                <LandingPage
                  siteName={siteName}
                  siteDescription={siteDescription}
                  logo={logo}
                  guestConfig={fallbackGuest}
                  accent={accent}
                  theme={theme}
                  hideShell
                  onSetAccent={setAccent}
                  onToggleTheme={toggleTheme}
                  onOpenDownload={() => {
                    setGuestView("download");
                    if (!embedded) window.location.hash = "#/download";
                    window.scrollTo({ top: 0, behavior: "auto" });
                  }}
                  onOpenAuth={(mode) => {
                    setGuestView(mode);
                    if (!embedded) window.location.hash = `#/${mode}`;
                    window.scrollTo({ top: 0, behavior: "auto" });
                  }}
                  onEnterDemo={async () => {
                    await xboardApi.login("alex@forma.network", "demo123456");
                    await handleAuthenticated();
                  }}
                />
              ) : (
                <DownloadPage
                  siteName={siteName}
                  logo={logo}
                  mode="standalone"
                  hideShell
                  guestConfig={fallbackGuest}
                  theme={theme}
                  onToggleTheme={toggleTheme}
                  onSwitchHome={() => {
                    setGuestView("landing");
                    if (!embedded) window.location.hash = "#/landing";
                    window.scrollTo({ top: 0, behavior: "auto" });
                  }}
                  onOpenAuth={(mode) => {
                    setGuestView(mode);
                    if (!embedded) window.location.hash = `#/${mode}`;
                    window.scrollTo({ top: 0, behavior: "auto" });
                  }}
                  onNotify={notify}
                />
              )}
            </FormaViewTransition>
          </PublicShell>
        ) : (
          <AuthPage
            siteName={siteName}
            siteDescription={siteDescription}
            logo={logo}
            guestConfig={fallbackGuest}
            accent={accent}
            theme={theme}
            initialMode={guestView === "register" ? "register" : "login"}
            onSetAccent={setAccent}
            onToggleTheme={toggleTheme}
            onBackHome={() => {
              setGuestView(defaultHomeView);
              if (!embedded) window.location.hash = "#/";
              window.scrollTo({ top: 0, behavior: "auto" });
            }}
            onAuthenticated={handleAuthenticated}
            onNotify={notify}
          />
        )}
        <FlatToastViewport toasts={toasts} onDismiss={dismiss} />
      </>
    );
  }

  return (
    <div className="min-h-dvh overflow-x-clip bg-bg text-ink">
      <div className="mx-auto max-w-[1680px] px-3 py-3 sm:px-6 sm:py-5 xl:px-8">
        {/* Clean, minimal floating capsule top bar */}
        <header className="sticky top-3 z-30 flex items-center gap-1.5 rounded-full border border-surface-3/65 bg-surface p-1.5 pr-2 ring-[3px] ring-bg sm:gap-2 sm:p-2">
          <div className="lg:hidden">
            <IconButton label={t("common.openNav")} onClick={() => setOverlay("nav")}>
              <IconMenu />
            </IconButton>
          </div>

          <button
            type="button"
            onClick={() => navigate("dashboard")}
            className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-full bg-accent text-accent-fg sm:size-9"
            aria-label={siteName}
          >
            {logo ? (
              <img src={logo} alt={siteName} className="size-5 rounded-full object-contain" />
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M3 19 10 5h5L8 19zm8 0 5.5-11L22 19z" />
              </svg>
            )}
          </button>

          <div className="mr-auto flex min-w-0 items-center gap-2.5 px-1">
            <span className="hidden text-base font-bold tracking-tight sm:inline">
              {siteName}
            </span>
            <span className="hidden h-4 w-px bg-surface-3 sm:block" />
            <h1 className="truncate text-sm font-semibold text-ink">
              {t(PAGE_TITLE_KEYS[page])}
            </h1>
          </div>

          <LanguageSwitcher align="right" />

          <IconButton
            label={theme === "light" ? t("common.switchToDark") : t("common.switchToLight")}
            onClick={toggleTheme}
          >
            {theme === "light" ? <IconMoon /> : <IconSun />}
          </IconButton>

          <IconButton
            label={t("header.unreadAria", { count: unread })}
            onClick={() => setOverlay("inbox")}
          >
            <IconBell />
            {unread > 0 && (
              <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-danger" />
            )}
          </IconButton>

          {embedded && onExitEmbedded && (
            <div className="hidden xl:block">
              <PillButton size="sm" variant="secondary" onClick={onExitEmbedded}>
                {t("header.exitPreview")}
              </PillButton>
            </div>
          )}

          {/* Xboard-style user dropdown menu */}
          <FlatPopoverMenu
            align="right"
            trigger={
              <span className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-full bg-bg px-2 text-xs font-medium text-ink transition-colors hover:bg-surface-2 sm:px-3">
                <span className="grid size-5 shrink-0 place-items-center rounded-full bg-accent text-[10px] font-bold text-accent-fg">
                  {(user?.email ?? "U").slice(0, 1).toUpperCase()}
                </span>
                <span className="hidden max-w-[140px] truncate sm:inline">
                  {user?.email}
                </span>
              </span>
            }
            items={[
              {
                id: "profile",
                label: t("nav.profile"),
                icon: <IconProfile />,
                onSelect: () => navigate("profile"),
              },
              {
                id: "order",
                label: t("nav.order"),
                icon: <IconOrder />,
                onSelect: () => navigate("order"),
              },
              {
                id: "logout",
                label: t("common.logout"),
                icon: <IconLogout />,
                tone: "danger",
                separatorBefore: true,
                onSelect: handleLogout,
              },
            ]}
          />
        </header>

        {/* Body: Sticky Sidebar + Main Content (no duplicated page header) */}
        <div className="mt-5 flex items-start gap-5">
          <div className="sticky top-22 hidden shrink-0 lg:block">{sidebar}</div>

          <main className="min-w-0 flex-1 space-y-4">
            {winSettings?.announcement && (
              <button
                type="button"
                onClick={() => setBannerModalOpen(true)}
                className="block w-full cursor-pointer rounded-[20px] text-left transition-transform duration-200 ease-atelier active:scale-[0.995] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <FlatAlertBanner
                  tone="accent"
                  badgeLabel={t("header.demoBanner")}
                  title={winSettings.announcement}
                />
              </button>
            )}

            <div key={page} className="forma-panel-in">
              {page === "dashboard" && (
                <DashboardPage
                  siteName={siteName}
                  user={user}
                  subscribe={subscribe}
                  stat={stat}
                  commConfig={commConfig}
                  notices={notices}
                  onOpenNotice={(notice) => {
                    if (notice) {
                      setActiveNotice(notice);
                      setNotifications((prev) =>
                        prev.map((item) =>
                          item.id === String(notice.id) ? { ...item, read: true } : item
                        )
                      );
                    } else {
                      setOverlay("inbox");
                    }
                  }}
                  onNavigate={navigate}
                  onRefreshCore={loadCoreData}
                  onNotify={notify}
                />
              )}

              {page === "download" && (
                <DownloadPage
                  siteName={siteName}
                  logo={logo}
                  mode="embedded"
                  subscribe={subscribe}
                  onNavigate={navigate}
                  onNotify={notify}
                />
              )}

              {page === "plan" && (
                <PlansPage
                  user={user}
                  subscribe={subscribe}
                  commConfig={commConfig}
                  onOrderCreated={(tradeNo, preloadedOrder) => {
                    setPendingTradeNo(tradeNo);
                    setPendingOrder(preloadedOrder ?? null);
                    setPage("order");
                    window.location.hash = `#/order/${encodeURIComponent(tradeNo)}`;
                    void loadCoreData();
                    window.scrollTo({ top: 0, behavior: "auto" });
                  }}
                  onOpenOrder={() => {
                    setPendingTradeNo(null);
                    setPendingOrder(null);
                    navigate("order");
                  }}
                  onNotify={notify}
                />
              )}

              {page === "node" && <NodesPage />}
              {page === "traffic" && <TrafficPage />}
              {page === "knowledge" && <KnowledgePage />}

              {page === "order" && (
                <OrdersPage
                  commConfig={commConfig}
                  initialTradeNo={pendingTradeNo}
                  initialOrder={pendingOrder}
                  onClearInitialTradeNo={() => {
                    setPendingTradeNo(null);
                    setPendingOrder(null);
                  }}
                  onRefreshCore={loadCoreData}
                  onNotify={notify}
                />
              )}

              {page === "invite" && (
                <InvitePage
                  commConfig={commConfig}
                  onRefreshCore={loadCoreData}
                  onNotify={notify}
                />
              )}

              {page === "gift-card" && (
                <GiftCardPage commConfig={commConfig} onRefreshCore={loadCoreData} onNotify={notify} />
              )}

              {page === "ticket" && (
                <TicketsPage onRefreshCore={loadCoreData} onNotify={notify} />
              )}

              {page === "profile" && (
                <ProfilePage
                  user={user}
                  subscribe={subscribe}
                  commConfig={commConfig}
                  accent={accent}
                  theme={theme}
                  onSetAccent={setAccent}
                  onSetTheme={setTheme}
                  onRefreshCore={loadCoreData}
                  onLogout={handleLogout}
                  onNotify={notify}
                />
              )}
            </div>

            {isDemoMode() && (
              <footer className="flex flex-wrap items-center justify-between gap-2 px-1 pt-2 text-[11px] text-ink-3">
                <span>
                  {t("common.demoBarTitle")}
                </span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      const next = !isDemoEmpty();
                      setDemoEmpty(next);
                      const url = new URL(window.location.href);
                      url.searchParams.delete("empty");
                      window.location.href = url.toString();
                    }}
                    className="cursor-pointer text-ink-2 hover:text-ink"
                  >
                    {isDemoEmpty() ? t("common.demoSwitchSubscribed") : t("common.demoSwitchEmpty")}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDemoMode(false);
                      setDemoEmpty(false);
                      window.location.reload();
                    }}
                    className="cursor-pointer text-ink-2 hover:text-ink"
                  >
                    {t("common.demoConnectReal")}
                  </button>
                </div>
              </footer>
            )}
          </main>
        </div>
      </div>

      {/* Bespoke Mobile Navigation Drawer (no desktop sidebar nesting or duplicate header) */}
      <FlatDrawer
        open={overlay === "nav"}
        onClose={closeOverlay}
        title={siteName}
        subtitle={user?.email}
        side="left"
        className="w-[min(20rem,84vw)]!"
        footer={
          <div className="flex w-full items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-bg px-3 py-2 text-xs font-semibold text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink active:scale-[0.98]"
            >
              {theme === "light" ? <IconMoon /> : <IconSun />}
              <span>{theme === "light" ? t("common.darkMode") : t("common.lightMode")}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                closeOverlay();
                handleLogout();
              }}
              className="flex cursor-pointer items-center justify-center gap-1.5 rounded-full bg-danger-soft px-3.5 py-2 text-xs font-semibold text-danger transition-opacity hover:opacity-85 active:scale-[0.98]"
            >
              <IconLogout />
              <span>{t("common.logoutShort")}</span>
            </button>
          </div>
        }
      >
        <div className="space-y-5">
          {/* Compact subscription & wallet status card */}
          <button
            type="button"
            onClick={() => navigate(subscribe?.plan ? "dashboard" : "plan")}
            className="w-full cursor-pointer rounded-[20px] bg-bg p-3.5 text-left transition-colors hover:bg-surface-2 active:scale-[0.99]"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="truncate text-xs font-bold text-ink">
                {subscribe?.plan?.name ?? t("drawer.noSubTitle")}
              </span>
              <StatusBadge tone={subscribe?.plan ? "ok" : "accent"} dot={Boolean(subscribe?.plan)} size="sm">
                {subscribe?.plan ? t("drawer.activeBadge") : t("drawer.buyBadge")}
              </StatusBadge>
            </div>
            <div className="mt-2 flex items-center justify-between gap-2 font-mono text-[11px] text-ink-3">
              {subscribe?.plan ? (
                <span>
                  {t("drawer.usedOf", {
                    used: formatBytes((subscribe.u ?? 0) + (subscribe.d ?? 0)),
                    total: formatBytes(subscribe.transfer_enable ?? 0),
                  })}
                </span>
              ) : (
                <span>{t("drawer.subPrompt")}</span>
              )}
              <span className="shrink-0 font-semibold text-ink-2">
                {formatCurrency(user?.balance, commConfig?.currency_symbol || "¥")}
              </span>
            </div>
          </button>

          {/* Touch-friendly grouped mobile navigation */}
          <nav aria-label={t("drawer.mobileNavAria")} className="space-y-4">
            {Array.from(new Set(navItems.map((i) => i.group ?? ""))).map((grp) => (
              <div key={grp || "default"} className="space-y-1">
                {grp && (
                  <div className="px-3 pb-0.5 font-mono text-[10px] tracking-widest text-ink-3 uppercase">
                    {grp}
                  </div>
                )}
                {navItems
                  .filter((i) => (i.group ?? "") === grp)
                  .map((item) => {
                    const active = item.id === page;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        aria-current={active ? "page" : undefined}
                        onClick={() => navigate(item.id as XboardPage)}
                        className={[
                          "flex w-full cursor-pointer items-center justify-between gap-3 rounded-full px-3.5 py-2.5 text-[13px] font-semibold transition-[background-color,color,transform] duration-200 ease-atelier active:scale-[0.98]",
                          active
                            ? "bg-accent text-accent-fg"
                            : "text-ink-2 hover:bg-bg hover:text-ink",
                        ].join(" ")}
                      >
                        <span className="flex min-w-0 items-center gap-3">
                          <span className="grid size-4 shrink-0 place-items-center">
                            {item.icon}
                          </span>
                          <span className="truncate">{item.label}</span>
                        </span>
                        {item.badge !== undefined && (
                          <span
                            className={`rounded-full px-2 py-0.5 font-mono text-[10px] tabular-nums ${
                              active
                                ? "bg-accent-fg/20 text-accent-fg"
                                : "bg-bg text-ink-2"
                            }`}
                          >
                            {item.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
              </div>
            ))}
          </nav>
        </div>
      </FlatDrawer>

      {/* Announcements List Modal (Top-Bar Bell) */}
      <FlatModal
        open={overlay === "inbox"}
        onClose={closeOverlay}
        title={t("header.announcements")}
        description={t("header.unreadCount", { count: unread })}
        size="md"
      >
        <SculptedNotificationCenter
          items={notifications}
          onToggleRead={(id) =>
            setNotifications((prev) =>
              prev.map((item) =>
                item.id === id ? { ...item, read: !item.read } : item
              )
            )
          }
          onRemove={(id) =>
            setNotifications((prev) => prev.filter((item) => item.id !== id))
          }
          onMarkAllRead={() =>
            setNotifications((prev) => prev.map((item) => ({ ...item, read: true })))
          }
        />
      </FlatModal>

      {/* Notice Detail Modal (Auto-Popup for Unseen Notice + Top Announcement Bar) */}
      <FlatModal
        open={Boolean(activeNotice)}
        onClose={() => {
          if (activeNotice) {
            markNoticeSeen(activeNotice);
            setNotifications((prev) =>
              prev.map((item) =>
                item.id === String(activeNotice.id) ? { ...item, read: true } : item
              )
            );
          }
          setActiveNotice(null);
        }}
        title={activeNotice?.title ?? t("dash.noticeDetail")}
        description={
          activeNotice
            ? t("dash.publishedAt", { date: formatDateTime(activeNotice.created_at) })
            : undefined
        }
        size="md"
        footer={
          <div className="flex w-full items-center justify-between gap-2">
            {notices.length > 1 ? (
              <PillButton
                variant="secondary"
                size="sm"
                onClick={() => {
                  if (activeNotice) {
                    markNoticeSeen(activeNotice);
                    setNotifications((prev) =>
                      prev.map((item) =>
                        item.id === String(activeNotice.id) ? { ...item, read: true } : item
                      )
                    );
                  }
                  setActiveNotice(null);
                  setOverlay("inbox");
                }}
              >
                {t("common.all")} ({notices.length})
              </PillButton>
            ) : (
              <span />
            )}
            <PillButton
              variant="primary"
              onClick={() => {
                if (activeNotice) {
                  markNoticeSeen(activeNotice);
                  setNotifications((prev) =>
                    prev.map((item) =>
                      item.id === String(activeNotice.id) ? { ...item, read: true } : item
                    )
                  );
                }
                setActiveNotice(null);
              }}
            >
              {t("common.close")}
            </PillButton>
          </div>
        }
      >
        {activeNotice && (
          <div className="space-y-3 text-sm leading-relaxed text-ink-2">
            {activeNotice.img_url && (
              <img
                src={activeNotice.img_url}
                alt={activeNotice.title}
                className="w-full rounded-[16px] object-cover"
              />
            )}
            <div
              className="space-y-2.5 [&_a]:text-accent [&_a]:underline [&_code]:rounded [&_code]:bg-bg [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-xs [&_li]:ml-4 [&_ol]:list-decimal [&_strong]:text-ink [&_ul]:list-disc"
              dangerouslySetInnerHTML={{ __html: renderRichContent(activeNotice.content) }}
            />
          </div>
        )}
      </FlatModal>

      {/* Theme-Config Global Announcement Banner Detail Modal */}
      {winSettings?.announcement && (
        <FlatModal
          open={bannerModalOpen}
          onClose={() => setBannerModalOpen(false)}
          title={t("header.announcements")}
          size="md"
          footer={
            <PillButton variant="primary" onClick={() => setBannerModalOpen(false)}>
              {t("common.close")}
            </PillButton>
          }
        >
          <div
            className="space-y-2.5 text-sm leading-relaxed text-ink-2 [&_a]:text-accent [&_a]:underline [&_strong]:text-ink"
            dangerouslySetInnerHTML={{ __html: renderRichContent(winSettings.announcement) }}
          />
        </FlatModal>
      )}

      <FlatBackToTop />
      <FlatToastViewport toasts={toasts} onDismiss={dismiss} />
    </div>
  );
}

export default XboardApp;
