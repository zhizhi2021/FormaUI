import { getCurrentLocale, translate } from "./i18n";
import {
  MOCK_COMM_CONFIG,
  MOCK_GUEST_CONFIG,
  MOCK_KNOWLEDGE,
  MOCK_NODES,
  MOCK_NOTICES,
  MOCK_PAYMENT_METHODS,
  MOCK_PLANS,
  MOCK_TRAFFIC_LOGS,
  mockStore,
} from "./mockData";
import type {
  ActiveSessionItem,
  AuthData,
  CaptchaPayload,
  CheckoutResult,
  CommissionLogItem,
  CouponInfo,
  GiftCardCheckResult,
  GiftCardDetailItem,
  GiftCardHistoryItem,
  GiftCardRedeemResult,
  GuestConfig,
  InviteFetchResponse,
  KnowledgeArticle,
  KnowledgeGrouped,
  NoticeItem,
  OrderItem,
  PaymentMethod,
  PlanItem,
  PlanPeriodKey,
  ServerNode,
  TicketItem,
  TrafficLogItem,
  UserCommConfig,
  UserInfo,
  UserStat,
  UserSubscribe,
} from "./types";

const AUTH_STORAGE_KEY = "authorization";
const DEMO_MODE_KEY = "forma_xboard_demo";
const DEMO_EMPTY_KEY = "forma_xboard_demo_empty";
const IS_DEV = Boolean(import.meta.env.DEV);

export class XboardApiError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.name = "XboardApiError";
    this.status = status;
  }
}

export function getStoredAuth(): string | null {
  try {
    return localStorage.getItem(AUTH_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredAuth(authData: string | null): void {
  try {
    if (authData) {
      localStorage.setItem(AUTH_STORAGE_KEY, authData);
    } else {
      localStorage.removeItem(AUTH_STORAGE_KEY);
    }
  } catch {
    // ignore storage quota errors
  }
}

export function isDemoMode(): boolean {
  if (!IS_DEV) return false;
  try {
    return localStorage.getItem(DEMO_MODE_KEY) === "1";
  } catch {
    return false;
  }
}

export function setDemoMode(enabled: boolean): void {
  if (!IS_DEV) return;
  try {
    if (enabled) {
      localStorage.setItem(DEMO_MODE_KEY, "1");
    } else {
      localStorage.removeItem(DEMO_MODE_KEY);
    }
  } catch {
    // ignore
  }
}

export function isDemoEmpty(): boolean {
  if (!IS_DEV) return false;
  try {
    if (typeof window !== "undefined") {
      const qs = new URLSearchParams(window.location.search);
      if (qs.get("empty") === "1") return true;
      if (qs.get("empty") === "0") return false;
    }
    return localStorage.getItem(DEMO_EMPTY_KEY) === "1";
  } catch {
    return false;
  }
}

export function setDemoEmpty(enabled: boolean): void {
  try {
    if (enabled) {
      localStorage.setItem(DEMO_EMPTY_KEY, "1");
    } else {
      localStorage.removeItem(DEMO_EMPTY_KEY);
    }
  } catch {
    // ignore
  }
}

interface RequestOptions {
  method?: "GET" | "POST";
  body?: Record<string, unknown>;
  query?: Record<string, string | number | undefined | null>;
  auth?: boolean;
}

let onUnauthorizedCallback: (() => void) | null = null;
export function registerUnauthorizedHandler(fn: (() => void) | null) {
  onUnauthorizedCallback = fn;
}

async function rawRequest<T>(
  path: string,
  options: RequestOptions = {}
): Promise<T> {
  const { method = "GET", body, query, auth = true } = options;
  const apiBase =
    typeof window !== "undefined" && window.settings?.api_base
      ? window.settings.api_base.replace(/\/+$/, "")
      : "";
  let url = `${apiBase}/api/v1${path}`;
  if (query) {
    const params = new URLSearchParams();
    for (const [k, v] of Object.entries(query)) {
      if (v !== undefined && v !== null && v !== "") {
        params.set(k, String(v));
      }
    }
    const qs = params.toString();
    if (qs) url += `?${qs}`;
  }

  const headers: Record<string, string> = {
    Accept: "application/json",
    "Content-Language": getCurrentLocale(),
  };
  if (body) {
    headers["Content-Type"] = "application/json";
  }
  if (auth) {
    const token = getStoredAuth();
    if (token) {
      headers["Authorization"] = token;
    }
  }

  const res = await fetch(url, {
    method,
    headers,
    cache: "no-store",
    body: body ? JSON.stringify(body) : undefined,
  });

  if (res.status === 401 || res.status === 403) {
    setStoredAuth(null);
    onUnauthorizedCallback?.();
    const loc = getCurrentLocale();
    const expiredMsg =
      loc === "en-US"
        ? "Session expired, please sign in again"
        : loc === "ru-RU"
        ? "Сеанс истёк, войдите снова"
        : loc === "zh-TW"
        ? "登入狀態已失效，請重新登入"
        : "登录状态已失效，请重新登录";
    throw new XboardApiError(expiredMsg, res.status);
  }

  const contentType = res.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) {
    throw new XboardApiError("BACKEND_UNAVAILABLE", res.status || 503);
  }

  const payload = (await res.json()) as {
    status?: string;
    data?: T;
    message?: string;
    errors?: Record<string, string[]>;
    total?: number;
    type?: number;
  };

  if (!res.ok || payload.status === "fail") {
    const firstValidation = payload.errors
      ? Object.values(payload.errors).flat()[0]
      : undefined;
    throw new XboardApiError(
      firstValidation ||
        payload.message ||
        `${translate(getCurrentLocale(), "common.actionFailed")} (${res.status})`,
      res.status
    );
  }

  // Some Xboard endpoints return { data, total } or { type, data } or { data, pagination }
  if ("total" in payload || "type" in payload || "pagination" in payload) {
    return payload as unknown as T;
  }
  return (payload.data !== undefined ? payload.data : payload) as T;
}

// Unified Xboard V1 API client (real /api/v1/* in production; optional local dev demo fallback)
export const xboardApi = {
  // ===== Guest & Passport =====
  async getGuestConfig(): Promise<GuestConfig> {
    if (isDemoMode()) return MOCK_GUEST_CONFIG;
    try {
      return await rawRequest<GuestConfig>("/guest/comm/config", { auth: false });
    } catch (err) {
      if (IS_DEV && err instanceof XboardApiError && err.message === "BACKEND_UNAVAILABLE") {
        setDemoMode(true);
        return MOCK_GUEST_CONFIG;
      }
      throw err;
    }
  },

  async getGuestPlans(): Promise<PlanItem[]> {
    if (isDemoMode()) return MOCK_PLANS;
    try {
      const res = await rawRequest<PlanItem[]>("/guest/plan/fetch", { auth: false });
      return Array.isArray(res) ? res : [];
    } catch {
      return [];
    }
  },

  async trackInvitePv(inviteCode: string): Promise<void> {
    if (isDemoMode() || !inviteCode) return;
    try {
      await rawRequest("/passport/comm/pv", {
        method: "POST",
        body: { invite_code: inviteCode },
        auth: false,
      });
    } catch {
      // non-critical
    }
  },

  async sendEmailVerify(email: string, captcha?: CaptchaPayload): Promise<boolean> {
    if (isDemoMode()) return true;
    return rawRequest<boolean>("/passport/comm/sendEmailVerify", {
      method: "POST",
      body: { email, ...captcha },
      auth: false,
    });
  },

  async login(
    email: string,
    password: string,
    captcha?: CaptchaPayload
  ): Promise<AuthData> {
    if (isDemoMode()) {
      const data = mockStore.login(email);
      setStoredAuth(data.auth_data);
      return data;
    }
    const data = await rawRequest<AuthData>("/passport/auth/login", {
      method: "POST",
      body: { email, password, ...captcha },
      auth: false,
    });
    setStoredAuth(data.auth_data);
    return data;
  },

  async register(params: {
    email: string;
    password: string;
    invite_code?: string;
    email_code?: string;
  } & CaptchaPayload): Promise<AuthData> {
    if (isDemoMode()) {
      const data = mockStore.login(params.email);
      setStoredAuth(data.auth_data);
      return data;
    }
    const data = await rawRequest<AuthData>("/passport/auth/register", {
      method: "POST",
      body: { ...params },
      auth: false,
    });
    setStoredAuth(data.auth_data);
    return data;
  },

  async forgetPassword(params: {
    email: string;
    email_code: string;
    password: string;
  } & CaptchaPayload): Promise<boolean> {
    if (isDemoMode()) return true;
    return rawRequest<boolean>("/passport/auth/forget", {
      method: "POST",
      body: { ...params },
      auth: false,
    });
  },

  async loginWithMailLink(
    email: string,
    redirect?: string,
    captcha?: CaptchaPayload
  ): Promise<boolean> {
    if (isDemoMode()) return true;
    return rawRequest<boolean>("/passport/auth/loginWithMailLink", {
      method: "POST",
      body: { email, redirect, ...captcha },
      auth: false,
    });
  },

  async token2Login(verify: string): Promise<AuthData> {
    if (isDemoMode()) {
      const data = mockStore.login("alex@forma.network");
      setStoredAuth(data.auth_data);
      return data;
    }
    const data = await rawRequest<AuthData>("/passport/auth/token2Login", {
      query: { verify },
      auth: false,
    });
    setStoredAuth(data.auth_data);
    return data;
  },

  // ===== User & Comm =====
  async getUserCommConfig(): Promise<UserCommConfig> {
    if (isDemoMode()) return MOCK_COMM_CONFIG;
    return rawRequest<UserCommConfig>("/user/comm/config");
  },

  async getUserInfo(): Promise<UserInfo> {
    if (isDemoMode()) {
      if (isDemoEmpty()) {
        return {
          ...mockStore.user,
          plan_id: null,
          expired_at: null,
          transfer_enable: 0,
          balance: 0,
          commission_balance: 0,
        };
      }
      return { ...mockStore.user };
    }
    return rawRequest<UserInfo>("/user/info");
  },

  async getSubscribe(): Promise<UserSubscribe> {
    if (isDemoMode()) {
      if (isDemoEmpty()) {
        return {
          ...mockStore.subscribe,
          plan_id: null,
          plan: null,
          expired_at: null,
          u: 0,
          d: 0,
          transfer_enable: 0,
          device_limit: null,
          speed_limit: null,
          next_reset_at: null,
          reset_day: null,
        };
      }
      return { ...mockStore.subscribe };
    }
    return rawRequest<UserSubscribe>("/user/getSubscribe");
  },

  async getStat(): Promise<UserStat> {
    if (isDemoMode()) return isDemoEmpty() ? [0, 0, 0] : mockStore.getStat();
    return rawRequest<UserStat>("/user/getStat");
  },

  async updateUser(data: {
    remind_expire?: 0 | 1;
    remind_traffic?: 0 | 1;
  }): Promise<boolean> {
    if (isDemoMode()) {
      if (data.remind_expire !== undefined) mockStore.user.remind_expire = data.remind_expire;
      if (data.remind_traffic !== undefined) mockStore.user.remind_traffic = data.remind_traffic;
      return true;
    }
    return rawRequest<boolean>("/user/update", { method: "POST", body: data });
  },

  async changePassword(old_password: string, new_password: string): Promise<boolean> {
    if (isDemoMode()) return true;
    return rawRequest<boolean>("/user/changePassword", {
      method: "POST",
      body: { old_password, new_password },
    });
  },

  async resetSecurity(): Promise<string> {
    if (isDemoMode()) {
      const nextToken = `forma_${Math.random().toString(36).slice(2, 12)}`;
      mockStore.subscribe.token = nextToken;
      mockStore.subscribe.subscribe_url = `https://sub.forma.network/api/v1/client/subscribe?token=${nextToken}`;
      return mockStore.subscribe.subscribe_url;
    }
    return rawRequest<string>("/user/resetSecurity");
  },

  async transferCommission(transfer_amount: number): Promise<boolean> {
    if (isDemoMode()) {
      if (transfer_amount <= 0 || transfer_amount > mockStore.user.commission_balance) {
        throw new XboardApiError("划转金额无效或佣金余额不足");
      }
      mockStore.user.commission_balance -= transfer_amount;
      mockStore.user.balance += transfer_amount;
      return true;
    }
    return rawRequest<boolean>("/user/transfer", {
      method: "POST",
      body: { transfer_amount },
    });
  },

  async getActiveSessions(): Promise<ActiveSessionItem[]> {
    if (isDemoMode()) return [...mockStore.sessions];
    const res = await rawRequest<ActiveSessionItem[] | Record<string, ActiveSessionItem>>(
      "/user/getActiveSession"
    );
    return Array.isArray(res) ? res : Object.values(res ?? {});
  },

  async removeActiveSession(session_id: number | string): Promise<boolean> {
    if (isDemoMode()) {
      mockStore.sessions = mockStore.sessions.filter((s) => s.id !== session_id);
      return true;
    }
    return rawRequest<boolean>("/user/removeActiveSession", {
      method: "POST",
      body: { session_id },
    });
  },

  async getTelegramBotInfo(): Promise<{ username: string }> {
    if (isDemoMode()) return { username: "FormaNetworkBot" };
    return rawRequest<{ username: string }>("/user/telegram/getBotInfo");
  },

  // ===== Notices =====
  async getNotices(current = 1): Promise<{ data: NoticeItem[]; total: number }> {
    if (isDemoMode()) {
      return { data: MOCK_NOTICES, total: MOCK_NOTICES.length };
    }
    return rawRequest<{ data: NoticeItem[]; total: number }>("/user/notice/fetch", {
      query: { current },
    });
  },

  // ===== Plans =====
  async getPlans(): Promise<PlanItem[]> {
    if (isDemoMode()) return MOCK_PLANS;
    return rawRequest<PlanItem[]>("/user/plan/fetch");
  },

  async getPlanById(id: number): Promise<PlanItem | null> {
    if (isDemoMode()) return MOCK_PLANS.find((p) => p.id === id) ?? null;
    return rawRequest<PlanItem>("/user/plan/fetch", { query: { id } });
  },

  async checkCoupon(
    code: string,
    plan_id: number,
    period: PlanPeriodKey
  ): Promise<CouponInfo> {
    if (isDemoMode()) return mockStore.checkCoupon(code);
    return rawRequest<CouponInfo>("/user/coupon/check", {
      method: "POST",
      body: { code, plan_id, period },
    });
  },

  // ===== Orders =====
  async getOrders(status?: number): Promise<OrderItem[]> {
    if (isDemoMode()) {
      if (isDemoEmpty()) return [];
      return status === undefined
        ? [...mockStore.orders]
        : mockStore.orders.filter((o) => o.status === status);
    }
    return rawRequest<OrderItem[]>("/user/order/fetch", {
      query: status !== undefined ? { status } : undefined,
    });
  },

  async getOrderDetail(trade_no: string): Promise<OrderItem> {
    if (isDemoMode()) {
      const found = mockStore.orders.find((o) => o.trade_no === trade_no);
      if (!found) throw new XboardApiError("订单不存在");
      return { ...found };
    }
    return rawRequest<OrderItem>("/user/order/detail", { query: { trade_no } });
  },

  async saveOrder(params: {
    plan_id: number;
    period: PlanPeriodKey;
    coupon_code?: string;
  }): Promise<string> {
    if (isDemoMode()) {
      return mockStore.createOrder(params.plan_id, params.period, params.coupon_code);
    }
    return rawRequest<string>("/user/order/save", { method: "POST", body: params });
  },

  async getPaymentMethods(): Promise<PaymentMethod[]> {
    if (isDemoMode()) return MOCK_PAYMENT_METHODS;
    return rawRequest<PaymentMethod[]>("/user/order/getPaymentMethod");
  },

  async checkoutOrder(
    trade_no: string,
    method: number,
    token?: string
  ): Promise<CheckoutResult> {
    if (isDemoMode()) return mockStore.checkoutOrder(trade_no, method);
    return rawRequest<CheckoutResult>("/user/order/checkout", {
      method: "POST",
      body: token ? { trade_no, method, token } : { trade_no, method },
    });
  },

  async checkOrderStatus(trade_no: string): Promise<number> {
    if (isDemoMode()) {
      const found = mockStore.orders.find((o) => o.trade_no === trade_no);
      return found ? found.status : 2;
    }
    return rawRequest<number>("/user/order/check", { query: { trade_no } });
  },

  async cancelOrder(trade_no: string): Promise<boolean> {
    if (isDemoMode()) {
      const found = mockStore.orders.find((o) => o.trade_no === trade_no);
      if (found && found.status === 0) found.status = 2;
      return true;
    }
    return rawRequest<boolean>("/user/order/cancel", {
      method: "POST",
      body: { trade_no },
    });
  },

  // ===== Servers & Traffic =====
  async getServers(): Promise<ServerNode[]> {
    if (isDemoMode()) return isDemoEmpty() ? [] : MOCK_NODES;
    return rawRequest<ServerNode[]>("/user/server/fetch");
  },

  async getTrafficLog(): Promise<TrafficLogItem[]> {
    if (isDemoMode()) return isDemoEmpty() ? [] : MOCK_TRAFFIC_LOGS;
    return rawRequest<TrafficLogItem[]>("/user/stat/getTrafficLog");
  },

  // ===== Knowledge =====
  async getKnowledgeList(
    language: string = getCurrentLocale(),
    keyword?: string
  ): Promise<KnowledgeGrouped> {
    if (isDemoMode()) {
      if (!keyword?.trim()) return MOCK_KNOWLEDGE;
      const q = keyword.trim().toLowerCase();
      const filtered: KnowledgeGrouped = {};
      for (const [cat, items] of Object.entries(MOCK_KNOWLEDGE)) {
        const hit = items.filter(
          (i) =>
            i.title.toLowerCase().includes(q) ||
            (i.body ?? "").toLowerCase().includes(q)
        );
        if (hit.length) filtered[cat] = hit;
      }
      return filtered;
    }
    const res = await rawRequest<KnowledgeGrouped | unknown[]>("/user/knowledge/fetch", {
      query: { language, keyword },
    });
    return Array.isArray(res) ? {} : (res ?? {});
  },

  async getKnowledgeDetail(id: number): Promise<KnowledgeArticle> {
    if (isDemoMode()) {
      for (const items of Object.values(MOCK_KNOWLEDGE)) {
        const hit = items.find((i) => i.id === id);
        if (hit) return hit;
      }
      throw new XboardApiError("文档不存在");
    }
    return rawRequest<KnowledgeArticle>("/user/knowledge/fetch", {
      query: { id },
    });
  },

  // ===== Invite =====
  async getInviteInfo(): Promise<InviteFetchResponse> {
    if (isDemoMode()) {
      if (isDemoEmpty()) return { codes: [], stat: [0, 0, 0, 20, 0] };
      return mockStore.getInviteFetch();
    }
    return rawRequest<InviteFetchResponse>("/user/invite/fetch");
  },

  async generateInviteCode(): Promise<boolean> {
    if (isDemoMode()) {
      if (mockStore.inviteCodes.length >= 5) {
        throw new XboardApiError("已达到最大邀请码创建上限（5个）");
      }
      mockStore.inviteCodes.unshift({
        code: Math.random().toString(36).slice(2, 10).toUpperCase(),
        pv: 0,
        status: 0,
        created_at: Math.floor(Date.now() / 1000),
        updated_at: Math.floor(Date.now() / 1000),
      });
      return true;
    }
    return rawRequest<boolean>("/user/invite/save");
  },

  async getCommissionDetails(
    current = 1,
    page_size = 10
  ): Promise<{ data: CommissionLogItem[]; total: number }> {
    if (isDemoMode()) {
      if (isDemoEmpty()) return { data: [], total: 0 };
      return {
        data: mockStore.commissionLogs,
        total: mockStore.commissionLogs.length,
      };
    }
    return rawRequest<{ data: CommissionLogItem[]; total: number }>(
      "/user/invite/details",
      { query: { current, page_size } }
    );
  },

  // ===== Tickets =====
  async getTickets(): Promise<TicketItem[]> {
    if (isDemoMode()) return isDemoEmpty() ? [] : [...mockStore.tickets];
    return rawRequest<TicketItem[]>("/user/ticket/fetch");
  },

  async getTicketDetail(id: number): Promise<TicketItem> {
    if (isDemoMode()) {
      const found = mockStore.tickets.find((t) => t.id === id);
      if (!found) throw new XboardApiError("工单不存在");
      return { ...found, message: [...(found.message ?? [])] };
    }
    return rawRequest<TicketItem>("/user/ticket/fetch", { query: { id } });
  },

  async createTicket(params: {
    subject: string;
    level: 0 | 1 | 2;
    message: string;
  }): Promise<boolean> {
    if (isDemoMode()) {
      const ts = Math.floor(Date.now() / 1000);
      mockStore.tickets.unshift({
        id: Math.floor(400 + Math.random() * 500),
        subject: params.subject,
        level: params.level,
        reply_status: 0,
        status: 0,
        created_at: ts,
        updated_at: ts,
        message: [
          {
            id: Date.now(),
            ticket_id: 0,
            is_me: true,
            message: params.message,
            created_at: ts,
            updated_at: ts,
          },
        ],
      });
      return true;
    }
    return rawRequest<boolean>("/user/ticket/save", { method: "POST", body: params });
  },

  async replyTicket(id: number, message: string): Promise<boolean> {
    if (isDemoMode()) {
      const found = mockStore.tickets.find((t) => t.id === id);
      if (!found) throw new XboardApiError("工单不存在");
      const ts = Math.floor(Date.now() / 1000);
      found.message = [
        ...(found.message ?? []),
        { id: Date.now(), ticket_id: id, is_me: true, message, created_at: ts, updated_at: ts },
      ];
      found.reply_status = 0;
      found.updated_at = ts;
      return true;
    }
    return rawRequest<boolean>("/user/ticket/reply", {
      method: "POST",
      body: { id, message },
    });
  },

  async closeTicket(id: number): Promise<boolean> {
    if (isDemoMode()) {
      const found = mockStore.tickets.find((t) => t.id === id);
      if (found) found.status = 1;
      return true;
    }
    return rawRequest<boolean>("/user/ticket/close", {
      method: "POST",
      body: { id },
    });
  },

  async withdrawCommission(
    withdraw_method: string,
    withdraw_account: string
  ): Promise<boolean> {
    if (isDemoMode()) {
      await this.createTicket({
        subject: "[佣金提现申请] 系统自动创建工单",
        level: 2,
        message: `提现方式：${withdraw_method}\n提现账号：${withdraw_account}`,
      });
      return true;
    }
    return rawRequest<boolean>("/user/ticket/withdraw", {
      method: "POST",
      body: { withdraw_method, withdraw_account },
    });
  },

  // ===== Gift Cards =====
  async checkGiftCard(code: string): Promise<GiftCardCheckResult> {
    if (isDemoMode()) return mockStore.checkGiftCard(code);
    return rawRequest<GiftCardCheckResult>("/user/gift-card/check", {
      method: "POST",
      body: { code },
    });
  },

  async redeemGiftCard(code: string): Promise<GiftCardRedeemResult> {
    if (isDemoMode()) return mockStore.redeemGiftCard(code);
    return rawRequest<GiftCardRedeemResult>("/user/gift-card/redeem", {
      method: "POST",
      body: { code },
    });
  },

  async getGiftCardHistory(
    page = 1,
    per_page = 15
  ): Promise<{
    data: GiftCardHistoryItem[];
    pagination: { current_page: number; last_page: number; per_page: number; total: number };
  }> {
    if (isDemoMode()) {
      if (isDemoEmpty()) {
        return {
          data: [],
          pagination: { current_page: 1, last_page: 1, per_page, total: 0 },
        };
      }
      return {
        data: [...mockStore.giftCardHistory],
        pagination: {
          current_page: 1,
          last_page: 1,
          per_page,
          total: mockStore.giftCardHistory.length,
        },
      };
    }
    return rawRequest("/user/gift-card/history", { query: { page, per_page } });
  },

  async getGiftCardDetail(id: number): Promise<GiftCardDetailItem> {
    if (isDemoMode()) {
      const found = mockStore.giftCardHistory.find((h) => h.id === id);
      return {
        id,
        code: found?.code ?? "FORMA-GIFT",
        template: {
          name: found?.template_name ?? "礼品卡",
          type: found?.template_type ?? "general",
          type_name: found?.template_type_name ?? "通用礼品卡",
        },
        rewards_given: found?.rewards_given ?? {},
        multiplier_applied: found?.multiplier_applied ?? 1,
        created_at: found?.created_at ?? Math.floor(Date.now() / 1000),
      };
    }
    return rawRequest<GiftCardDetailItem>("/user/gift-card/detail", {
      query: { id },
    });
  },

  async getGiftCardTypes(): Promise<Record<string, string>> {
    if (isDemoMode()) return { "1": "通用礼品卡", "2": "套餐礼品卡", "3": "盲盒礼品卡" };
    return rawRequest<Record<string, string>>("/user/gift-card/types");
  },

  async checkLogin(): Promise<{ is_login: boolean; is_admin?: boolean }> {
    if (isDemoMode()) return { is_login: Boolean(getStoredAuth()), is_admin: false };
    return rawRequest<{ is_login: boolean; is_admin?: boolean }>("/user/checkLogin");
  },

  async getQuickLoginUrl(redirect?: string): Promise<string> {
    if (isDemoMode()) return `${window.location.origin}/#/dashboard`;
    return rawRequest<string>("/user/getQuickLoginUrl", {
      method: "POST",
      body: { redirect },
    });
  },

  async getStripePublicKey(id: number): Promise<string> {
    if (isDemoMode()) return "";
    return rawRequest<string>("/user/comm/getStripePublicKey", {
      method: "POST",
      body: { id },
    });
  },

  async getKnowledgeCategories(): Promise<string[]> {
    if (isDemoMode()) return Object.keys(MOCK_KNOWLEDGE);
    return rawRequest<string[]>("/user/knowledge/getCategory");
  },
};
