// Xboard V1 User Frontend API Types — aligned 1:1 with cedar2025/Xboard controllers & resources

export type DevicePlatform = "windows" | "macos" | "ios" | "android" | "linux";
export type DownloadPageMode = "auto" | "official" | "third_party";

export interface XboardWindowSettings {
  title?: string;
  api_base?: string;
  assets_path?: string;
  theme?: {
    accent?: "glacier" | "mono";
    mode?: "light" | "dark";
    color?: string;
  };
  version?: string;
  background_url?: string;
  description?: string;
  logo?: string;
  i18n?: string[];
  announcement?: string;
  home_page?: "landing" | "download";
  download_mode?: DownloadPageMode;
  download_app_name?: string;
  download_app_version?: string;
  downloads?: Partial<Record<DevicePlatform, string>>;
}

declare global {
  interface Window {
    settings?: XboardWindowSettings;
    routerBase?: string;
  }
}

export interface GuestConfig {
  tos_url: string | null;
  is_email_verify: number;
  is_invite_force: number;
  email_whitelist_suffix: string[] | 0;
  is_captcha: number;
  captcha_type: string;
  recaptcha_site_key: string | null;
  recaptcha_v3_site_key?: string | null;
  turnstile_site_key: string | null;
  app_description: string | null;
  app_url: string | null;
  logo: string | null;
  is_recaptcha?: number;
}

export interface UserCommConfig {
  is_telegram: number;
  telegram_discuss_link: string | null;
  stripe_pk: string | null;
  withdraw_methods: string[];
  withdraw_close: number;
  currency: string;
  currency_symbol: string;
  commission_distribution_enable: number;
  commission_distribution_l1?: number;
  commission_distribution_l2?: number;
  commission_distribution_l3?: number;
}

export interface AuthData {
  token: string;
  auth_data: string;
  is_admin?: boolean | number;
}

export interface UserInfo {
  email: string;
  transfer_enable: number;
  last_login_at: number | null;
  created_at: number;
  banned: number | boolean;
  remind_expire: number | boolean;
  remind_traffic: number | boolean;
  expired_at: number | null;
  balance: number; // cents
  commission_balance: number; // cents
  plan_id: number | null;
  discount: number | null;
  commission_rate: number | null;
  telegram_id: number | string | null;
  uuid: string;
  avatar_url?: string;
}

export type PlanPeriodKey =
  | "month_price"
  | "quarter_price"
  | "half_year_price"
  | "year_price"
  | "two_year_price"
  | "three_year_price"
  | "onetime_price"
  | "reset_price";

export interface PlanItem {
  id: number;
  group_id: number;
  name: string;
  tags: string[] | null;
  content: string | null;
  month_price: number | null;
  quarter_price: number | null;
  half_year_price: number | null;
  year_price: number | null;
  two_year_price: number | null;
  three_year_price: number | null;
  onetime_price: number | null;
  reset_price: number | null;
  capacity_limit: number | string | null;
  transfer_enable: number; // GB in plan
  speed_limit: number | null; // Mbps
  device_limit: number | null;
  show: boolean;
  sell: boolean;
  renew: boolean;
  reset_traffic_method: number | null;
  sort: number | null;
  created_at: number;
  updated_at: number;
}

export interface UserSubscribe {
  plan_id: number | null;
  token: string;
  expired_at: number | null;
  u: number; // bytes
  d: number; // bytes
  transfer_enable: number; // bytes
  email: string;
  uuid: string;
  device_limit: number | null;
  speed_limit: number | null;
  next_reset_at: number | null;
  plan?: PlanItem | null;
  subscribe_url: string;
  reset_day: number | null;
}

export type UserStat = [
  unpaidOrders: number,
  openTickets: number,
  invitedUsers: number
];

export interface NoticeItem {
  id: number;
  title: string;
  content: string;
  popup?: boolean | number;
  img_url?: string | null;
  tags?: string[] | null;
  created_at: number;
  updated_at: number;
}

export interface ServerNode {
  id: number;
  type: string;
  version: string | number | null;
  name: string;
  rate: string | number;
  tags: string[] | null;
  is_online: number | boolean;
  cache_key?: string;
  last_check_at: number | string | null;
}

export interface TrafficLogItem {
  d: number; // bytes
  u: number; // bytes
  record_at: number; // unix timestamp
  server_rate: string | number;
}

export interface PaymentMethod {
  id: number;
  name: string;
  payment: string;
  icon: string | null;
  handling_fee_fixed: number | null;
  handling_fee_percent: number | null;
}

export interface OrderItem {
  id: number;
  invite_user_id: number | null;
  user_id: number;
  plan_id: number;
  coupon_id: number | null;
  payment_id: number | null;
  type: number; // 1 new, 2 renew, 3 upgrade, 4 reset traffic
  period: PlanPeriodKey | string;
  trade_no: string;
  callback_no: string | null;
  total_amount: number; // cents
  handling_amount: number | null;
  discount_amount: number | null;
  surplus_amount: number | null;
  surplus_credit?: number | null;
  refund_amount: number | null;
  balance_amount: number | null;
  status: 0 | 1 | 2 | 3 | 4; // 0 pending, 1 opening, 2 cancelled, 3 completed, 4 discounted
  commission_status: number;
  commission_balance: number;
  paid_at: number | null;
  created_at: number;
  updated_at: number;
  plan?: PlanItem;
  payment?: {
    id: number;
    name: string;
    payment: string;
    icon: string | null;
  } | null;
}

export interface CheckoutResult {
  type: -1 | 0 | 1; // -1 free/balance ok, 0 qrcode url, 1 redirect url
  data: boolean | string;
}

export interface CouponInfo {
  id: number;
  code: string;
  name: string;
  type: 1 | 2; // 1 fixed cents, 2 percentage
  value: number;
  limit_plan_ids: string[] | null;
  limit_period: string[] | null;
}

export interface InviteCodeItem {
  user_id?: number;
  code: string;
  pv: number;
  status: number;
  created_at: number;
  updated_at: number;
}

export interface InviteFetchResponse {
  codes: InviteCodeItem[];
  stat: [
    invitedCount: number,
    validCommission: number,
    pendingCommission: number,
    commissionRate: number,
    availableCommission: number
  ];
}

export interface CommissionLogItem {
  id: number;
  order_amount: number;
  trade_no: string;
  get_amount: number;
  created_at: number;
}

export interface TicketMessageItem {
  id: number;
  ticket_id: number;
  is_me: boolean;
  message: string;
  created_at: number;
  updated_at: number;
}

export interface TicketItem {
  id: number;
  level: 0 | 1 | 2; // 0 low, 1 medium, 2 high
  reply_status: 0 | 1; // 0 waiting support, 1 replied
  status: 0 | 1; // 0 open, 1 closed
  subject: string;
  message: TicketMessageItem[] | null;
  created_at: number;
  updated_at: number;
}

export interface KnowledgeArticle {
  id: number;
  category: string;
  title: string;
  body?: string;
  updated_at: number;
}

export type KnowledgeGrouped = Record<string, KnowledgeArticle[]>;

export interface GiftCardCheckResult {
  code_info: {
    code?: string;
    template?: {
      name?: string;
      description?: string;
      type?: number | string;
      type_name?: string;
      icon?: string;
      theme_color?: string;
    };
    template_name?: string;
    template_type?: string;
    template_type_name?: string;
    description?: string;
    expires_at?: number | null;
    plan_info?: {
      id?: number;
      name?: string;
      transfer_enable?: number;
      speed_limit?: number | null;
      device_limit?: number | null;
    } | null;
  };
  reward_preview: Record<string, unknown>;
  can_redeem: boolean;
  reason?: string | null;
}

export interface GiftCardRedeemResult {
  message: string;
  rewards: Record<string, unknown>;
  invite_rewards?: Record<string, unknown> | null;
  template_name: string;
}

export interface GiftCardHistoryItem {
  id: number;
  code: string;
  template_name: string;
  template_type: string;
  template_type_name: string;
  rewards_given: Record<string, unknown>;
  invite_rewards?: Record<string, unknown> | null;
  multiplier_applied?: number;
  created_at: string | number;
}

export interface GiftCardDetailItem {
  id: number;
  code: string;
  template: {
    name?: string;
    description?: string;
    type?: number | string;
    type_name?: string;
    icon?: string;
    theme_color?: string;
  };
  rewards_given: Record<string, unknown>;
  invite_rewards?: Record<string, unknown> | null;
  multiplier_applied?: number;
  notes?: string | null;
  created_at: string | number;
}

export interface ActiveSessionItem {
  id: number | string;
  name: string;
  last_used_at: string | null;
  created_at: string;
  expires_at?: string | null;
}

export interface CaptchaPayload {
  turnstile_token?: string;
  recaptcha_data?: string;
  recaptcha_v3_token?: string;
}

export type XboardPage =
  | "dashboard"
  | "download"
  | "plan"
  | "node"
  | "traffic"
  | "order"
  | "knowledge"
  | "invite"
  | "gift-card"
  | "ticket"
  | "profile";
