import { useMemo, useState, type ReactNode } from "react";
import {
  FlatCard,
  FlatQrCode,
  FormaHeading,
  FormaStaggerItem,
  FormaViewTransition,
  PillButton,
  SculptedCornerMotif,
  SegmentedControl,
  StatusBadge,
  type FormaTheme,
} from "../../components/forma";
import {
  IconClash,
  IconHiddify,
  IconKaring,
  IconLoon,
  IconQuantumultX,
  IconShadowrocket,
  IconSingbox,
  IconStash,
  IconSurfboard,
  IconSurge,
  IconV2Box,
  IconV2rayNG,
} from "../components/ClientIcons";
import { LanguageSwitcher } from "../components/LanguageSwitcher";
import {
  IconDownload,
  IconExternal,
  IconMoon,
  IconSun,
} from "../components/XboardIcons";
import { buildClientImportUrl, type ClientImportTarget } from "../format";
import { useI18n, type I18nKey } from "../i18n";
import type {
  DevicePlatform,
  DownloadPageMode,
  GuestConfig,
  UserSubscribe,
  XboardPage,
} from "../types";

export function detectDevicePlatform(): DevicePlatform {
  if (typeof navigator === "undefined") return "windows";
  const ua = navigator.userAgent || "";
  const uaDataPlatform =
    (
      navigator as Navigator & { userAgentData?: { platform?: string } }
    ).userAgentData?.platform?.toLowerCase() || "";
  const platform = (navigator.platform || "").toLowerCase();

  // iPadOS reports MacIntel with touch points > 1
  if (
    /iphone|ipad|ipod/i.test(ua) ||
    (platform === "macintel" && (navigator.maxTouchPoints ?? 0) > 1)
  ) {
    return "ios";
  }
  if (/android/i.test(ua) || uaDataPlatform === "android") {
    return "android";
  }
  if (
    /mac/i.test(uaDataPlatform) ||
    /mac/i.test(platform) ||
    /macintosh|mac os x/i.test(ua)
  ) {
    return "macos";
  }
  if (
    /win/i.test(uaDataPlatform) ||
    /win/i.test(platform) ||
    /windows/i.test(ua)
  ) {
    return "windows";
  }
  if (
    /linux|x11|cros/i.test(uaDataPlatform) ||
    /linux/i.test(platform) ||
    /linux/i.test(ua)
  ) {
    return "linux";
  }
  return "windows";
}

interface ClientAppEntry {
  id: string;
  name: string;
  importTarget: ClientImportTarget;
  downloadUrl: string;
  descKey: I18nKey;
  tagKey: I18nKey;
  protocols: string[];
  recommended?: boolean;
  icon: ReactNode;
}

const PLATFORM_ORDER: DevicePlatform[] = [
  "windows",
  "macos",
  "ios",
  "android",
  "linux",
];

const PLATFORM_LABELS: Record<DevicePlatform, string> = {
  windows: "Windows",
  macos: "macOS",
  ios: "iOS",
  android: "Android",
  linux: "Linux",
};

const PLATFORM_ARCH_KEYS: Record<DevicePlatform, I18nKey> = {
  windows: "download.arch.windows",
  macos: "download.arch.macos",
  ios: "download.arch.ios",
  android: "download.arch.android",
  linux: "download.arch.linux",
};

const CLIENTS_BY_PLATFORM: Record<DevicePlatform, ClientAppEntry[]> = {
  windows: [
    {
      id: "win-clash-verge",
      name: "Clash Verge Rev",
      importTarget: "clash",
      downloadUrl:
        "https://github.com/clash-verge-rev/clash-verge-rev/releases/latest",
      descKey: "download.client.clashVerge",
      tagKey: "download.tag.free",
      protocols: ["Mihomo", "VLESS", "Hysteria2", "AnyTLS"],
      recommended: true,
      icon: <IconClash />,
    },
    {
      id: "win-hiddify",
      name: "Hiddify",
      importTarget: "hiddify",
      downloadUrl: "https://github.com/hiddify/hiddify-app/releases/latest",
      descKey: "download.client.hiddify",
      tagKey: "download.tag.free",
      protocols: ["Sing-box", "VLESS", "TUIC", "Hysteria2"],
      icon: <IconHiddify />,
    },
    {
      id: "win-karing",
      name: "Karing",
      importTarget: "karing",
      downloadUrl: "https://github.com/KaringX/karing/releases/latest",
      descKey: "download.client.karing",
      tagKey: "download.tag.free",
      protocols: ["Clash", "Sing-box", "VLESS", "Trojan"],
      icon: <IconKaring />,
    },
    {
      id: "win-singbox",
      name: "Sing-box",
      importTarget: "singbox",
      downloadUrl: "https://github.com/SagerNet/sing-box/releases/latest",
      descKey: "download.client.singbox",
      tagKey: "download.tag.free",
      protocols: ["Sing-box", "Hysteria2", "TUIC", "AnyTLS"],
      icon: <IconSingbox />,
    },
  ],
  macos: [
    {
      id: "mac-clash-verge",
      name: "Clash Verge Rev",
      importTarget: "clash",
      downloadUrl:
        "https://github.com/clash-verge-rev/clash-verge-rev/releases/latest",
      descKey: "download.client.clashVerge",
      tagKey: "download.tag.free",
      protocols: ["Apple Silicon", "Intel", "Mihomo", "Hysteria2"],
      recommended: true,
      icon: <IconClash />,
    },
    {
      id: "mac-stash",
      name: "Stash",
      importTarget: "stash",
      downloadUrl:
        "https://apps.apple.com/app/stash-rule-based-proxy/id1596063349",
      descKey: "download.client.stash",
      tagKey: "download.tag.paid",
      protocols: ["Native macOS", "Clash", "VLESS", "Trojan"],
      icon: <IconStash />,
    },
    {
      id: "mac-surge",
      name: "Surge",
      importTarget: "surge",
      downloadUrl: "https://nssurge.com/",
      descKey: "download.client.surge",
      tagKey: "download.tag.paid",
      protocols: ["Native macOS", "Rule Engine", "Trojan", "Hysteria2"],
      icon: <IconSurge />,
    },
    {
      id: "mac-singbox",
      name: "Sing-box",
      importTarget: "singbox",
      downloadUrl: "https://apps.apple.com/app/sing-box-vt/id6673731168",
      descKey: "download.client.singbox",
      tagKey: "download.tag.store",
      protocols: ["Sing-box", "VLESS", "TUIC", "AnyTLS"],
      icon: <IconSingbox />,
    },
    {
      id: "mac-hiddify",
      name: "Hiddify",
      importTarget: "hiddify",
      downloadUrl: "https://github.com/hiddify/hiddify-app/releases/latest",
      descKey: "download.client.hiddify",
      tagKey: "download.tag.free",
      protocols: ["Sing-box", "Hysteria2", "TUIC"],
      icon: <IconHiddify />,
    },
    {
      id: "mac-karing",
      name: "Karing",
      importTarget: "karing",
      downloadUrl: "https://github.com/KaringX/karing/releases/latest",
      descKey: "download.client.karing",
      tagKey: "download.tag.free",
      protocols: ["Clash", "Sing-box", "VLESS"],
      icon: <IconKaring />,
    },
  ],
  ios: [
    {
      id: "ios-shadowrocket",
      name: "Shadowrocket",
      importTarget: "shadowrocket",
      downloadUrl: "https://apps.apple.com/app/shadowrocket/id932747118",
      descKey: "download.client.shadowrocket",
      tagKey: "download.tag.paid",
      protocols: ["VLESS", "Trojan", "Hysteria2", "TUIC"],
      recommended: true,
      icon: <IconShadowrocket />,
    },
    {
      id: "ios-stash",
      name: "Stash",
      importTarget: "stash",
      downloadUrl:
        "https://apps.apple.com/app/stash-rule-based-proxy/id1596063349",
      descKey: "download.client.stash",
      tagKey: "download.tag.paid",
      protocols: ["Clash", "VLESS", "Hysteria2"],
      icon: <IconStash />,
    },
    {
      id: "ios-loon",
      name: "Loon",
      importTarget: "loon",
      downloadUrl: "https://apps.apple.com/app/loon/id1373567447",
      descKey: "download.client.loon",
      tagKey: "download.tag.paid",
      protocols: ["Plugins", "VLESS", "Trojan", "Hysteria2"],
      icon: <IconLoon />,
    },
    {
      id: "ios-surge",
      name: "Surge",
      importTarget: "surge",
      downloadUrl: "https://apps.apple.com/app/surge-5/id1442620678",
      descKey: "download.client.surge",
      tagKey: "download.tag.paid",
      protocols: ["Pro Rules", "Trojan", "Hysteria2"],
      icon: <IconSurge />,
    },
    {
      id: "ios-quantumultx",
      name: "Quantumult X",
      importTarget: "quantumultx",
      downloadUrl: "https://apps.apple.com/app/quantumult-x/id1443988620",
      descKey: "download.client.quantumultx",
      tagKey: "download.tag.paid",
      protocols: ["Scripts", "VMess", "Trojan", "SS"],
      icon: <IconQuantumultX />,
    },
    {
      id: "ios-singbox",
      name: "Sing-box",
      importTarget: "singbox",
      downloadUrl: "https://apps.apple.com/app/sing-box-vt/id6673731168",
      descKey: "download.client.singbox",
      tagKey: "download.tag.store",
      protocols: ["Sing-box", "Hysteria2", "TUIC", "AnyTLS"],
      icon: <IconSingbox />,
    },
    {
      id: "ios-v2box",
      name: "V2Box",
      importTarget: "v2box",
      downloadUrl: "https://apps.apple.com/app/v2box-v2ray-client/id6446814690",
      descKey: "download.client.v2box",
      tagKey: "download.tag.store",
      protocols: ["VLESS", "VMess", "Trojan", "Hysteria2"],
      icon: <IconV2Box />,
    },
  ],
  android: [
    {
      id: "and-flclash",
      name: "FlClash",
      importTarget: "clash",
      downloadUrl: "https://github.com/chen08209/FlClash/releases/latest",
      descKey: "download.client.flclash",
      tagKey: "download.tag.free",
      protocols: ["Mihomo", "VLESS", "Hysteria2", "AnyTLS"],
      recommended: true,
      icon: <IconClash />,
    },
    {
      id: "and-hiddify",
      name: "Hiddify",
      importTarget: "hiddify",
      downloadUrl: "https://github.com/hiddify/hiddify-app/releases/latest",
      descKey: "download.client.hiddify",
      tagKey: "download.tag.free",
      protocols: ["Sing-box", "VLESS", "TUIC", "Hysteria2"],
      icon: <IconHiddify />,
    },
    {
      id: "and-v2rayng",
      name: "v2rayNG",
      importTarget: "v2rayng",
      downloadUrl: "https://github.com/2dust/v2rayNG/releases/latest",
      descKey: "download.client.v2rayng",
      tagKey: "download.tag.free",
      protocols: ["Xray", "VLESS", "VMess", "Trojan"],
      icon: <IconV2rayNG />,
    },
    {
      id: "and-singbox",
      name: "Sing-box",
      importTarget: "singbox",
      downloadUrl: "https://github.com/SagerNet/sing-box/releases/latest",
      descKey: "download.client.singbox",
      tagKey: "download.tag.free",
      protocols: ["Sing-box", "Hysteria2", "TUIC"],
      icon: <IconSingbox />,
    },
    {
      id: "and-surfboard",
      name: "Surfboard",
      importTarget: "surfboard",
      downloadUrl: "https://github.com/getsurfboard/surfboard/releases/latest",
      descKey: "download.client.surfboard",
      tagKey: "download.tag.free",
      protocols: ["Surge Profile", "VMess", "Trojan", "SS"],
      icon: <IconSurfboard />,
    },
    {
      id: "and-karing",
      name: "Karing",
      importTarget: "karing",
      downloadUrl: "https://github.com/KaringX/karing/releases/latest",
      descKey: "download.client.karing",
      tagKey: "download.tag.free",
      protocols: ["Clash", "Sing-box", "VLESS"],
      icon: <IconKaring />,
    },
  ],
  linux: [
    {
      id: "lin-clash-verge",
      name: "Clash Verge Rev",
      importTarget: "clash",
      downloadUrl:
        "https://github.com/clash-verge-rev/clash-verge-rev/releases/latest",
      descKey: "download.client.clashVerge",
      tagKey: "download.tag.free",
      protocols: ["AppImage", "DEB / RPM", "Mihomo", "Hysteria2"],
      recommended: true,
      icon: <IconClash />,
    },
    {
      id: "lin-hiddify",
      name: "Hiddify",
      importTarget: "hiddify",
      downloadUrl: "https://github.com/hiddify/hiddify-app/releases/latest",
      descKey: "download.client.hiddify",
      tagKey: "download.tag.free",
      protocols: ["AppImage", "DEB", "Sing-box", "TUIC"],
      icon: <IconHiddify />,
    },
    {
      id: "lin-singbox",
      name: "Sing-box",
      importTarget: "singbox",
      downloadUrl: "https://github.com/SagerNet/sing-box/releases/latest",
      descKey: "download.client.singbox",
      tagKey: "download.tag.free",
      protocols: ["CLI / Daemon", "Hysteria2", "TUIC", "AnyTLS"],
      icon: <IconSingbox />,
    },
  ],
};

function OsIcon({ platform }: { platform: DevicePlatform }) {
  switch (platform) {
    case "windows":
      return (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="3" width="8" height="8" rx="1.5" />
          <rect x="13" y="3" width="8" height="8" rx="1.5" />
          <rect x="3" y="13" width="8" height="8" rx="1.5" />
          <rect x="13" y="13" width="8" height="8" rx="1.5" />
        </svg>
      );
    case "macos":
      return (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="4" width="18" height="12" rx="2.5" />
          <path d="M2 20h20" />
        </svg>
      );
    case "ios":
      return (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="6" y="2.5" width="12" height="19" rx="3" />
          <path d="M10.5 6h3" />
          <circle cx="12" cy="18" r="0.6" fill="currentColor" />
        </svg>
      );
    case "android":
      return (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M6 12a6 6 0 0 1 12 0v6a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-6Z" />
          <path d="M6 12h12" />
          <path d="m8.5 4.5 1.3 2.1M15.5 4.5l-1.3 2.1" />
          <circle cx="9.8" cy="9.4" r="0.6" fill="currentColor" />
          <circle cx="14.2" cy="9.4" r="0.6" fill="currentColor" />
        </svg>
      );
    case "linux":
      return (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="4" width="18" height="16" rx="3" />
          <path d="m7.5 9.5 3 2.5-3 2.5" />
          <path d="M12.5 14.5h4" />
        </svg>
      );
  }
}

export interface DownloadPageProps {
  siteName: string;
  logo?: string | null;
  mode: "standalone" | "embedded";
  // Standalone (guest/homepage) props
  guestConfig?: GuestConfig;
  theme?: FormaTheme;
  onToggleTheme?: () => void;
  onSwitchHome?: () => void;
  onOpenAuth?: (mode: "login" | "register") => void;
  hideShell?: boolean;
  // Embedded (authenticated) props
  subscribe?: UserSubscribe | null;
  onNavigate?: (page: XboardPage) => void;
  onNotify?: (
    title: string,
    description?: string,
    tone?: "ok" | "danger" | "warn" | "accent"
  ) => void;
}

export function DownloadPage({
  siteName,
  logo,
  mode,
  guestConfig,
  theme = "light",
  onToggleTheme,
  onSwitchHome,
  onOpenAuth,
  hideShell = false,
  subscribe,
  onNavigate,
  onNotify,
}: DownloadPageProps) {
  const { t } = useI18n();
  const detectedPlatform = useMemo(() => detectDevicePlatform(), []);
  const [copied, setCopied] = useState(false);

  const winSettings =
    typeof window !== "undefined" ? window.settings : undefined;
  const customDownloads = winSettings?.downloads;

  const urlModeParam =
    typeof window !== "undefined"
      ? (new URLSearchParams(window.location.search).get(
          "download_mode"
        ) as DownloadPageMode | null)
      : null;

  const configuredMode: DownloadPageMode =
    urlModeParam === "official" ||
    urlModeParam === "third_party" ||
    urlModeParam === "auto"
      ? urlModeParam
      : winSettings?.download_mode === "official" ||
        winSettings?.download_mode === "third_party"
      ? winSettings.download_mode
      : "auto";

  const configuredPlatforms = useMemo(
    () =>
      PLATFORM_ORDER.filter((p) => Boolean(customDownloads?.[p]?.trim())),
    [customDownloads]
  );

  const isOfficialMode =
    configuredMode === "official" ||
    (configuredMode === "auto" && configuredPlatforms.length > 0);

  const availablePlatforms = useMemo<DevicePlatform[]>(() => {
    if (!isOfficialMode) return PLATFORM_ORDER;
    if (configuredPlatforms.length > 0) return configuredPlatforms;
    return ["windows", "macos", "ios", "android"];
  }, [isOfficialMode, configuredPlatforms]);

  const [selectedPlatform, setSelectedPlatform] = useState<DevicePlatform>(() =>
    availablePlatforms.includes(detectedPlatform)
      ? detectedPlatform
      : availablePlatforms[0]
  );

  const activePlatform = availablePlatforms.includes(selectedPlatform)
    ? selectedPlatform
    : availablePlatforms[0];

  const customUrl = customDownloads?.[activePlatform]?.trim() || "";
  const officialAppName =
    winSettings?.download_app_name?.trim() ||
    t("download.officialAppTitle", { site: siteName });
  const officialAppVersion = winSettings?.download_app_version?.trim() || "";

  const clients = CLIENTS_BY_PLATFORM[activePlatform];
  const recommendedClient =
    clients.find((c) => c.recommended) ?? clients[0];
  const secondaryClients = clients.filter(
    (c) => c.id !== recommendedClient.id
  );

  const isCurrentDevice = activePlatform === detectedPlatform;
  const isMobileTarget =
    activePlatform === "ios" || activePlatform === "android";

  const primaryDownloadUrl = isOfficialMode
    ? customUrl
    : customUrl || recommendedClient.downloadUrl;
  const primaryTitle =
    isOfficialMode || customUrl ? officialAppName : recommendedClient.name;
  const qrValue =
    primaryDownloadUrl ||
    (typeof window !== "undefined" ? window.location.href : "");

  const subUrl = subscribe?.subscribe_url || "";

  const handleImport = (target: ClientImportTarget, clientName: string) => {
    if (!subUrl) {
      if (mode === "embedded" && onNavigate) {
        onNavigate("plan");
      } else if (onOpenAuth) {
        onOpenAuth("login");
      }
      return;
    }
    const url = buildClientImportUrl(target, subUrl, siteName);
    window.location.href = url;
    onNotify?.(
      t("download.importSent", { client: clientName }),
      t("download.importSentDesc"),
      "accent"
    );
  };

  const handleCopySub = async () => {
    if (!subUrl) return;
    try {
      await navigator.clipboard.writeText(subUrl);
      setCopied(true);
      onNotify?.(t("common.copied"), undefined, "ok");
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      onNotify?.(t("common.actionFailed"), undefined, "danger");
    }
  };

  const content = (
    <div className="space-y-6">
      {/* Header & Platform Switcher */}
      <div
        className={
          mode === "standalone"
            ? "flex flex-col items-center gap-4 pt-6 text-center sm:pt-12"
            : "flex flex-col gap-3.5 sm:flex-row sm:items-center sm:justify-between"
        }
      >
        {mode === "standalone" ? (
          <div className="space-y-3">
            <div className="flex justify-center">
              <StatusBadge tone="ok" dot pulse>
                {t("download.detectedBadge", {
                  device: PLATFORM_LABELS[detectedPlatform],
                })}
              </StatusBadge>
            </div>
            <h1 className="text-3xl font-bold tracking-tight leading-[1.14] text-ink sm:text-5xl">
              {isOfficialMode ? officialAppName : t("download.title")}
            </h1>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-3">
            <FormaHeading>
              {isOfficialMode ? officialAppName : t("download.title")}
            </FormaHeading>
            <StatusBadge tone="ok" dot pulse size="sm">
              {t("download.detectedBadge", {
                device: PLATFORM_LABELS[detectedPlatform],
              })}
            </StatusBadge>
          </div>
        )}

        {/* Adaptive Platform Pill Switcher */}
        <div
          role="tablist"
          aria-label={t("download.platformAria")}
          className="flex max-w-full flex-wrap items-center justify-center gap-1.5 rounded-[22px] bg-surface p-1.5 sm:rounded-full"
        >
          {availablePlatforms.map((platform) => {
            const active = activePlatform === platform;
            const isDetected = detectedPlatform === platform;
            return (
              <button
                key={platform}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedPlatform(platform)}
                className={`relative inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold motion-safe:transition-all motion-safe:duration-200 motion-safe:ease-atelier active:scale-[0.97] sm:px-4 sm:text-[13px] ${
                  active
                    ? "bg-accent text-accent-fg"
                    : "text-ink-2 hover:bg-surface-2 hover:text-ink"
                }`}
              >
                <OsIcon platform={platform} />
                <span>{PLATFORM_LABELS[platform]}</span>
                {isDetected && (
                  <span
                    title={t("download.currentDeviceTag")}
                    className={`size-1.5 rounded-full ${
                      active ? "bg-accent-fg/85" : "bg-ok"
                    }`}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Animated Platform View */}
      <FormaViewTransition
        viewKey={`${isOfficialMode ? "official" : "third"}-${activePlatform}`}
        direction="fade"
        className="space-y-5"
      >
        {/* Focused Primary Download Card */}
        <FlatCard
          padding="lg"
          className={`relative overflow-hidden ${
            isOfficialMode && mode === "standalone" ? "mx-auto max-w-2xl" : ""
          }`}
        >
          <SculptedCornerMotif variant="dot-orbit" featured />

          <div className="relative z-10 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0 flex-1 space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                {isCurrentDevice && (
                  <StatusBadge tone="accent" dot size="sm">
                    {t("download.currentDeviceTag")}
                  </StatusBadge>
                )}
                {!isOfficialMode && !isCurrentDevice && (
                  <StatusBadge tone="accent" size="sm">
                    {t("download.recommendedBadge")}
                  </StatusBadge>
                )}
                {isOfficialMode && officialAppVersion && (
                  <span className="rounded-full bg-bg px-2.5 py-0.5 font-mono text-[11px] font-semibold text-ink-2">
                    {officialAppVersion}
                  </span>
                )}
                <span className="rounded-full bg-bg px-2.5 py-0.5 font-mono text-[11px] text-ink-3">
                  {t(PLATFORM_ARCH_KEYS[activePlatform])}
                </span>
              </div>

              <div className="flex items-center gap-3.5">
                {isOfficialMode ? (
                  <div className="grid size-13 shrink-0 place-items-center rounded-[18px] bg-accent text-accent-fg">
                    {logo ? (
                      <img
                        src={logo}
                        alt={siteName}
                        className="size-7 rounded-md object-contain"
                      />
                    ) : (
                      <svg
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        aria-hidden="true"
                      >
                        <path d="M3 19 10 5h5L8 19zm8 0 5.5-11L22 19z" />
                      </svg>
                    )}
                  </div>
                ) : (
                  <div className="grid size-13 shrink-0 place-items-center rounded-[18px] bg-accent-soft text-accent [&_svg]:size-6">
                    {recommendedClient.icon}
                  </div>
                )}

                <div className="min-w-0">
                  <h2 className="truncate text-xl font-bold tracking-tight text-ink sm:text-2xl">
                    {primaryTitle}
                  </h2>
                  {isOfficialMode ? (
                    <p className="mt-0.5 text-xs text-ink-3">
                      {t("download.officialLoginHint")}
                    </p>
                  ) : (
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                      {recommendedClient.protocols.map((proto) => (
                        <span
                          key={proto}
                          className="rounded-full bg-bg px-2 py-0.5 font-mono text-[10px] text-ink-3"
                        >
                          {proto}
                        </span>
                      ))}
                      <span className="rounded-full bg-bg px-2 py-0.5 text-[10px] text-ink-3">
                        {t(recommendedClient.tagKey)}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Action Row */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {primaryDownloadUrl ? (
                  <a
                    href={primaryDownloadUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-full bg-accent px-6 text-sm font-semibold text-accent-fg motion-safe:transition-all motion-safe:duration-200 motion-safe:ease-atelier hover:opacity-92 active:scale-[0.98]"
                  >
                    <IconDownload />
                    <span>
                      {isOfficialMode
                        ? t("download.downloadPlatformBtn", {
                            platform: PLATFORM_LABELS[activePlatform],
                          })
                        : t("download.downloadFor", {
                            name: customUrl
                              ? PLATFORM_LABELS[activePlatform]
                              : recommendedClient.name,
                          })}
                    </span>
                  </a>
                ) : (
                  <span className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-surface-2 px-6 text-sm font-semibold text-ink-3">
                    <IconDownload />
                    <span>{t("download.officialComingSoon")}</span>
                  </span>
                )}

                {isOfficialMode ? (
                  mode === "standalone" && onOpenAuth ? (
                    <PillButton
                      variant="secondary"
                      size="md"
                      onClick={() => onOpenAuth("login")}
                    >
                      {t("landing.login")}
                    </PillButton>
                  ) : null
                ) : mode === "embedded" ? (
                  subUrl ? (
                    <>
                      <PillButton
                        variant="secondary"
                        size="md"
                        onClick={() =>
                          handleImport(
                            recommendedClient.importTarget,
                            recommendedClient.name
                          )
                        }
                      >
                        {t("download.importSub")}
                      </PillButton>
                      <PillButton
                        variant="ghost"
                        size="md"
                        onClick={handleCopySub}
                      >
                        {copied ? t("common.copied") : t("download.copySub")}
                      </PillButton>
                    </>
                  ) : (
                    <PillButton
                      variant="secondary"
                      size="md"
                      onClick={() => onNavigate?.("plan")}
                    >
                      {t("download.needSub")}
                    </PillButton>
                  )
                ) : (
                  <PillButton
                    variant="secondary"
                    size="md"
                    onClick={() => onOpenAuth?.("login")}
                  >
                    {t("landing.login")}
                  </PillButton>
                )}
              </div>
            </div>

            {/* Inline Compact QR Code for Mobile OS */}
            {isMobileTarget && (
              <div className="flex shrink-0 flex-col items-center gap-2 self-center sm:border-l sm:border-surface-2 sm:pl-6">
                <div className="rounded-[18px] bg-bg p-2.5">
                  <FlatQrCode value={qrValue} size={116} hideCopy />
                </div>
                <span className="text-[11px] font-medium text-ink-3">
                  {t("download.scanShort")}
                </span>
              </div>
            )}
          </div>
        </FlatCard>

        {/* Secondary Compatible Clients (Third-Party Mode Only, No Duplicate of Recommended) */}
        {!isOfficialMode && secondaryClients.length > 0 && (
          <section className="space-y-3">
            <div className="flex items-center justify-between px-0.5">
              <h3 className="text-sm font-bold text-ink-2">
                {t("download.otherClientsTitle")}
              </h3>
              <span className="font-mono text-[11px] text-ink-3">
                {secondaryClients.length}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {secondaryClients.map((client, idx) => (
                <FormaStaggerItem key={client.id} index={idx}>
                  <FlatCard
                    padding="md"
                    className="flex h-full flex-col justify-between gap-3.5 transition-colors duration-200 hover:bg-surface-2/40"
                  >
                    <div className="flex items-center gap-3">
                      <div className="grid size-10 shrink-0 place-items-center rounded-[14px] bg-bg text-accent">
                        {client.icon}
                      </div>
                      <div className="min-w-0 flex-1">
                        <h4 className="truncate text-sm font-bold text-ink">
                          {client.name}
                        </h4>
                        <p className="truncate text-[11px] text-ink-3">
                          {t(client.tagKey)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <a
                        href={client.downloadUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex h-8 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-bg px-3.5 text-xs font-semibold text-ink transition-colors hover:bg-surface-2 active:scale-[0.98]"
                      >
                        <span>{t("download.downloadNow")}</span>
                        <IconExternal />
                      </a>

                      {mode === "embedded" && subUrl && (
                        <PillButton
                          size="sm"
                          variant="primary"
                          onClick={() =>
                            handleImport(client.importTarget, client.name)
                          }
                          className="shrink-0"
                        >
                          {t("download.importShort")}
                        </PillButton>
                      )}
                    </div>
                  </FlatCard>
                </FormaStaggerItem>
              ))}
            </div>
          </section>
        )}
      </FormaViewTransition>
    </div>
  );

  if (mode === "embedded") {
    return content;
  }

  if (hideShell) {
    return <main className="mx-auto mt-4 max-w-6xl">{content}</main>;
  }

  // Standalone (Guest / Homepage Mode) with matching Forma floating capsule top bar
  return (
    <div className="min-h-dvh overflow-x-clip bg-bg text-ink">
      <div className="mx-auto max-w-[1440px] px-3 py-3 sm:px-6 sm:py-5 xl:px-8">
        <header className="sticky top-3 z-30 flex items-center gap-1.5 rounded-full border border-surface-3/65 bg-surface p-1.5 pr-2 ring-[3px] ring-bg sm:gap-2 sm:p-2">
          <button
            type="button"
            onClick={onSwitchHome}
            className="flex min-w-0 cursor-pointer items-center gap-2 text-left"
          >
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
            <span className="min-w-0 truncate px-0.5 text-sm font-bold tracking-tight sm:text-base">
              {siteName}
            </span>
          </button>

          {/* Desktop homepage switcher pill */}
          {onSwitchHome && (
            <div className="ml-2 hidden sm:block">
              <SegmentedControl
                size="sm"
                ariaLabel={t("home.switchAria")}
                value="download"
                options={[
                  { value: "landing", label: t("home.switchLanding") },
                  { value: "download", label: t("home.switchDownload") },
                ]}
                onChange={(next) => {
                  if (next === "landing") onSwitchHome();
                }}
              />
            </div>
          )}

          <div className="mr-auto" />

          <LanguageSwitcher align="right" />

          {onToggleTheme && (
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
          )}

          {onOpenAuth && (
            <>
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
            </>
          )}
        </header>

        {/* Mobile compact homepage mode switcher */}
        {onSwitchHome && (
          <div className="mt-3 flex justify-center sm:hidden">
            <SegmentedControl
              size="sm"
              ariaLabel={t("home.switchAria")}
              value="download"
              options={[
                { value: "landing", label: t("home.switchLanding") },
                { value: "download", label: t("home.switchDownload") },
              ]}
              onChange={(next) => {
                if (next === "landing") onSwitchHome();
              }}
            />
          </div>
        )}

        <main className="mx-auto mt-4 max-w-6xl">{content}</main>

        {/* Footer */}
        <footer className="mx-auto mt-14 flex max-w-6xl flex-col items-center justify-between gap-3 border-t border-surface-2 py-6 text-center text-xs text-ink-3 sm:mt-16 sm:flex-row sm:text-left">
          <span>
            © {new Date().getFullYear()} {siteName}
          </span>
          <div className="flex flex-wrap items-center justify-center gap-4">
            {onSwitchHome && (
              <button
                type="button"
                onClick={onSwitchHome}
                className="cursor-pointer hover:text-ink"
              >
                {t("download.switchToLanding")}
              </button>
            )}
            {guestConfig?.tos_url && (
              <a
                href={guestConfig.tos_url}
                target="_blank"
                rel="noreferrer"
                className="hover:text-ink"
              >
                {t("landing.tos")}
              </a>
            )}
            {onOpenAuth && (
              <>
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
              </>
            )}
          </div>
        </footer>
      </div>
    </div>
  );
}
