import { getCurrentLocale, translate, type I18nKey } from "./i18n";
import type { PlanPeriodKey } from "./types";

export const PERIOD_LABELS: Record<PlanPeriodKey, string> = {
  month_price: "月付",
  quarter_price: "季付",
  half_year_price: "半年付",
  year_price: "年付",
  two_year_price: "两年付",
  three_year_price: "三年付",
  onetime_price: "一次性",
  reset_price: "流量重置包",
};

export function getPeriodLabel(period: PlanPeriodKey | string): string {
  const key = `period.${period}` as I18nKey;
  const translated = translate(getCurrentLocale(), key);
  return translated === key ? period : translated;
}

export const PERIOD_ORDER: PlanPeriodKey[] = [
  "month_price",
  "quarter_price",
  "half_year_price",
  "year_price",
  "two_year_price",
  "three_year_price",
  "onetime_price",
  "reset_price",
];

export function formatBytes(bytes: number, decimals = 2): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB", "TB", "PB"];
  const idx = Math.min(
    units.length - 1,
    Math.floor(Math.log(bytes) / Math.log(1024))
  );
  const val = bytes / Math.pow(1024, idx);
  return `${val.toFixed(idx === 0 ? 0 : decimals)} ${units[idx]}`;
}

export function formatCurrency(
  cents: number | null | undefined,
  symbol = "¥"
): string {
  const value = typeof cents === "number" && Number.isFinite(cents) ? cents : 0;
  return `${symbol}${(value / 100).toFixed(2)}`;
}

export function formatDateTime(ts: number | string | null | undefined): string {
  if (ts === null || ts === undefined || ts === "") return "—";
  const numeric =
    typeof ts === "number"
      ? ts
      : /^\d+$/.test(ts.trim())
      ? Number(ts.trim())
      : null;
  const date =
    numeric !== null
      ? new Date(numeric > 1e12 ? numeric : numeric * 1000)
      : new Date(ts);
  if (Number.isNaN(date.getTime())) return String(ts);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  const hh = String(date.getHours()).padStart(2, "0");
  const mm = String(date.getMinutes()).padStart(2, "0");
  return `${y}-${m}-${d} ${hh}:${mm}`;
}

export function formatDate(ts: number | string | null | undefined): string {
  if (ts === null || ts === undefined || ts === "") {
    return translate(getCurrentLocale(), "common.forever");
  }
  const numeric =
    typeof ts === "number"
      ? ts
      : /^\d+$/.test(ts.trim())
      ? Number(ts.trim())
      : null;
  const date =
    numeric !== null
      ? new Date(numeric > 1e12 ? numeric : numeric * 1000)
      : new Date(ts);
  if (Number.isNaN(date.getTime())) return String(ts);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function formatGiftReward(
  key: string,
  value: unknown,
  symbol = "¥",
  planName?: string
): string | null {
  if (key === "random_rewards" || key === "weight" || value === null || value === undefined) {
    return null;
  }
  const loc = getCurrentLocale();
  const isEn = loc === "en-US";
  const isRu = loc === "ru-RU";
  const isTw = loc === "zh-TW";
  const num = typeof value === "number" ? value : Number(value);

  if (key === "balance" && Number.isFinite(num)) {
    const label = isEn ? "Balance" : isRu ? "Баланс" : isTw ? "帳戶餘額" : "账户余额";
    return `${label} +${formatCurrency(num, symbol)}`;
  }
  if (key === "transfer_enable" && Number.isFinite(num)) {
    const label = isEn ? "Traffic" : isRu ? "Трафик" : isTw ? "流量" : "流量";
    const formatted = num >= 1024 * 1024 ? formatBytes(num) : `${num} GB`;
    return `${label} +${formatted}`;
  }
  if ((key === "expire_days" || key === "plan_validity_days") && Number.isFinite(num)) {
    const label = isEn ? "Validity" : isRu ? "Срок" : isTw ? "有效期" : "有效期";
    const unit = isEn ? "d" : isRu ? " дн." : " 天";
    return `${label} +${num}${unit}`;
  }
  if (key === "device_limit" && Number.isFinite(num)) {
    const label = isEn ? "Devices" : isRu ? "Устройства" : isTw ? "裝置數" : "设备数";
    return `${label} +${num}`;
  }
  if (key === "plan_id") {
    const label = isEn ? "Plan" : isRu ? "Тариф" : isTw ? "套餐" : "套餐";
    return `${label}: ${planName || `#${String(value)}`}`;
  }
  if (key === "reset_package" || key === "reset_traffic") {
    if (value === false || value === 0) return null;
    return isEn ? "Traffic Reset" : isRu ? "Сброс трафика" : isTw ? "重置流量" : "重置当月流量";
  }
  if (typeof value === "object") return null;
  return `${key}: ${String(value)}`;
}

export function daysUntil(ts: number | null | undefined): number | null {
  if (!ts) return null;
  const ms = (ts > 1e12 ? ts : ts * 1000) - Date.now();
  return Math.ceil(ms / 86_400_000);
}

export function getOrderStatusMeta(status: number): {
  label: string;
  tone: "warn" | "accent" | "neutral" | "ok" | "danger";
} {
  const loc = getCurrentLocale();
  switch (status) {
    case 0:
      return { label: translate(loc, "orderStatus.0"), tone: "warn" };
    case 1:
      return { label: translate(loc, "orderStatus.1"), tone: "accent" };
    case 2:
      return { label: translate(loc, "orderStatus.2"), tone: "neutral" };
    case 3:
      return { label: translate(loc, "orderStatus.3"), tone: "ok" };
    case 4:
      return { label: translate(loc, "orderStatus.4"), tone: "neutral" };
    default:
      return { label: translate(loc, "orderStatus.unknown"), tone: "neutral" };
  }
}

export function getOrderTypeLabel(type: number): string {
  const loc = getCurrentLocale();
  switch (type) {
    case 1:
      return translate(loc, "orderType.1");
    case 2:
      return translate(loc, "orderType.2");
    case 3:
      return translate(loc, "orderType.3");
    case 4:
      return translate(loc, "orderType.4");
    default:
      return translate(loc, "orderType.default");
  }
}

export function getTicketLevelMeta(level: number): {
  label: string;
  tone: "neutral" | "warn" | "danger";
} {
  const loc = getCurrentLocale();
  switch (level) {
    case 2:
      return { label: translate(loc, "ticketLevel.2"), tone: "danger" };
    case 1:
      return { label: translate(loc, "ticketLevel.1"), tone: "warn" };
    default:
      return { label: translate(loc, "ticketLevel.0"), tone: "neutral" };
  }
}

const PROTOCOL_LABELS: Record<string, string> = {
  shadowsocks: "Shadowsocks",
  vmess: "VMess",
  vless: "VLESS",
  trojan: "Trojan",
  hysteria: "Hysteria",
  hysteria2: "Hysteria2",
  tuic: "TUIC",
  anytls: "AnyTLS",
  naive: "Naive",
  mieru: "Mieru",
  socks: "SOCKS",
  http: "HTTP",
};

export function getCanonicalProtocolKey(
  type: string,
  version?: string | number | null
): string {
  const lower = type.toLowerCase();
  if (lower === "hysteria" && version && Number(version) === 2) {
    return "hysteria2";
  }
  return lower;
}

export function formatProtocolLabel(
  type: string,
  version?: string | number | null
): string {
  const key = getCanonicalProtocolKey(type, version);
  return PROTOCOL_LABELS[key] ?? type.toUpperCase();
}

export type ClientImportTarget =
  | "clash"
  | "singbox"
  | "hiddify"
  | "karing"
  | "shadowrocket"
  | "surge"
  | "stash"
  | "loon"
  | "quantumultx"
  | "v2box"
  | "surfboard"
  | "v2rayng";

export function buildClientImportUrl(
  client: ClientImportTarget,
  subscribeUrl: string,
  siteName: string
): string {
  const encoded = encodeURIComponent(subscribeUrl);
  const nameEncoded = encodeURIComponent(siteName);
  switch (client) {
    case "clash":
      return `clash://install-config?url=${encoded}&name=${nameEncoded}`;
    case "singbox":
      return `sing-box://import-remote-profile?url=${encoded}#${nameEncoded}`;
    case "hiddify":
      return `hiddify://import/${encoded}#${nameEncoded}`;
    case "karing":
      return `karing://install-config?url=${encoded}&name=${nameEncoded}`;
    case "shadowrocket": {
      const bytes = new TextEncoder().encode(subscribeUrl);
      let binary = "";
      bytes.forEach((b) => {
        binary += String.fromCharCode(b);
      });
      const b64 = btoa(binary);
      return `shadowrocket://add/sub://${b64}?remark=${nameEncoded}`;
    }
    case "surge":
      return `surge:///install-config?url=${encoded}`;
    case "stash":
      return `stash://install-config?url=${encoded}&name=${nameEncoded}`;
    case "loon":
      return `loon://import?nodelist=${encoded}&name=${nameEncoded}`;
    case "quantumultx": {
      const payload = JSON.stringify({
        server_remote: [`${subscribeUrl}, tag=${siteName}`],
      });
      return `quantumult-x:///update-configuration?remote-resource=${encodeURIComponent(payload)}`;
    }
    case "v2box":
      return `v2box://install-sub?url=${encoded}&name=${nameEncoded}`;
    case "surfboard":
      return `surfboard:///install-config?url=${encoded}`;
    case "v2rayng":
      return `v2rayng://install-sub?url=${encoded}&name=${nameEncoded}`;
  }
}

export function parsePlanFeatures(content: string | null): {
  features: { label: string; supported: boolean }[];
  rawHtml: string | null;
} {
  if (!content) return { features: [], rawHtml: null };
  const trimmed = content.trim();
  // Xboard often stores JSON array like [{"feature":"...","support":true}]
  if (trimmed.startsWith("[")) {
    try {
      const parsed = JSON.parse(trimmed) as Array<{
        feature?: string;
        support?: boolean;
      }>;
      if (Array.isArray(parsed)) {
        return {
          features: parsed
            .filter((item) => item && typeof item.feature === "string")
            .map((item) => ({
              label: item.feature as string,
              supported: item.support !== false,
            })),
          rawHtml: null,
        };
      }
    } catch {
      // fall through
    }
  }
  return { features: [], rawHtml: trimmed };
}
