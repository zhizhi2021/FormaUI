import type {
  ActiveSessionItem,
  AuthData,
  CheckoutResult,
  CommissionLogItem,
  CouponInfo,
  GiftCardCheckResult,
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

const now = Math.floor(Date.now() / 1000);
const day = 86400;

export const MOCK_GUEST_CONFIG: GuestConfig = {
  tos_url: "https://example.com/tos",
  is_email_verify: 1,
  is_invite_force: 0,
  email_whitelist_suffix: 0,
  is_captcha: 0,
  captcha_type: "recaptcha",
  recaptcha_site_key: null,
  turnstile_site_key: null,
  app_description: "高速、稳定、零日志的全球边缘加密网络服务",
  app_url: typeof window !== "undefined" ? window.location.origin : "https://vpn.forma.network",
  logo: null,
};

export const MOCK_COMM_CONFIG: UserCommConfig = {
  is_telegram: 1,
  telegram_discuss_link: "https://t.me/forma_network",
  stripe_pk: null,
  withdraw_methods: ["支付宝", "USDT (TRC20)", "PayPal"],
  withdraw_close: 0,
  currency: "CNY",
  currency_symbol: "¥",
  commission_distribution_enable: 1,
  commission_distribution_l1: 20,
};

export const MOCK_PLANS: PlanItem[] = [
  {
    id: 1,
    group_id: 1,
    name: "Glacier Lite · 轻量版",
    tags: ["入门首选", "流媒体解锁"],
    content: JSON.stringify([
      { feature: "每月 150 GB 高速 BGP 流量", support: true },
      { feature: "最高 300 Mbps 峰值速率", support: true },
      { feature: "支持 3 台设备同时在线", support: true },
      { feature: "覆盖日本 / 新加坡 / 香港基础节点", support: true },
      { feature: "IEPL 专线低延迟游戏节点", support: false },
    ]),
    month_price: 1800,
    quarter_price: 4900,
    half_year_price: 9200,
    year_price: 16800,
    two_year_price: null,
    three_year_price: null,
    onetime_price: null,
    reset_price: 1200,
    capacity_limit: 120,
    transfer_enable: 150,
    speed_limit: 300,
    device_limit: 3,
    show: true,
    sell: true,
    renew: true,
    reset_traffic_method: 0,
    sort: 1,
    created_at: now - 90 * day,
    updated_at: now - 2 * day,
  },
  {
    id: 2,
    group_id: 2,
    name: "Glacier Pro · 旗舰专线",
    tags: ["推荐方案", "IEPL 专线", "AI 全解锁"],
    content: JSON.stringify([
      { feature: "每月 500 GB IEPL / IPLC 专线流量", support: true },
      { feature: "峰值 1000 Mbps 不限速通道", support: true },
      { feature: "支持 6 台设备同时在线", support: true },
      { feature: "全解锁 ChatGPT / Claude / Netflix / Disney+", support: true },
      { feature: "7×24 优先工单技术支持", support: true },
    ]),
    month_price: 3800,
    quarter_price: 10500,
    half_year_price: 19800,
    year_price: 36800,
    two_year_price: 68000,
    three_year_price: null,
    onetime_price: null,
    reset_price: 2200,
    capacity_limit: 38,
    transfer_enable: 500,
    speed_limit: 1000,
    device_limit: 6,
    show: true,
    sell: true,
    renew: true,
    reset_traffic_method: 0,
    sort: 2,
    created_at: now - 90 * day,
    updated_at: now - 1 * day,
  },
  {
    id: 3,
    group_id: 3,
    name: "Mono One · 不限时流量包",
    tags: ["永不过期", "按量计费"],
    content: JSON.stringify([
      { feature: "一次性 300 GB 永久有效流量", support: true },
      { feature: "全节点可用（含 IEPL 专线）", support: true },
      { feature: "支持 5 台设备同时在线", support: true },
      { feature: "用完为止，无月度过期焦虑", support: true },
    ]),
    month_price: null,
    quarter_price: null,
    half_year_price: null,
    year_price: null,
    two_year_price: null,
    three_year_price: null,
    onetime_price: 9800,
    reset_price: null,
    capacity_limit: null,
    transfer_enable: 300,
    speed_limit: 500,
    device_limit: 5,
    show: true,
    sell: true,
    renew: true,
    reset_traffic_method: null,
    sort: 3,
    created_at: now - 60 * day,
    updated_at: now - 3 * day,
  },
];

export const MOCK_NODES: ServerNode[] = [
  { id: 101, type: "vless", version: "2026.4", name: "🇭🇰 香港 IEPL 01 · 原生", rate: "1.0", tags: ["IEPL", "Netflix", "AI"], is_online: 1, last_check_at: now - 15 },
  { id: 102, type: "vless", version: "2026.4", name: "🇭🇰 香港 IEPL 02 · 低延迟", rate: "1.0", tags: ["IEPL", "游戏"], is_online: 1, last_check_at: now - 22 },
  { id: 103, type: "trojan", version: "2026.4", name: "🇯🇵 东京 BGP 01 · 动漫解锁", rate: "1.0", tags: ["BGP", "AI", "流媒体"], is_online: 1, last_check_at: now - 12 },
  { id: 104, type: "hysteria", version: "2.6", name: "🇸🇬 新加坡 Hysteria2 · 极速", rate: "1.2", tags: ["HY2", "AI", "4K"], is_online: 1, last_check_at: now - 18 },
  { id: 105, type: "vless", version: "2026.4", name: "🇺🇸 硅谷 CN2 GIA · 住宅 IP", rate: "1.5", tags: ["GIA", "ChatGPT", "Claude"], is_online: 1, last_check_at: now - 30 },
  { id: 106, type: "shadowsocks", version: "2022", name: "🇹🇼 台北直连 01 · 巴哈姆特", rate: "1.0", tags: ["SS2022", "流媒体"], is_online: 1, last_check_at: now - 27 },
  { id: 107, type: "tuic", version: "5.0", name: "🇬🇧 伦敦边缘 01 · BBC/AI", rate: "0.5", tags: ["TUIC", "低倍率"], is_online: 1, last_check_at: now - 40 },
  { id: 108, type: "vmess", version: "2026.3", name: "🇩🇪 法兰克福 02 · 维护中", rate: "0.5", tags: ["欧洲", "低倍率"], is_online: 0, last_check_at: now - 900 },
];

export const MOCK_NOTICES: NoticeItem[] = [
  {
    id: 12,
    title: "香港 / 东京 IEPL 专线完成 10Gbps 扩容",
    content:
      "晚高峰 20:00–23:30 延迟已进一步降低至 26ms 以内。建议在客户端中刷新一次订阅以获取最新 VLESS Reality 与 Hysteria2 节点配置。",
    tags: ["线路升级", "重要"],
    created_at: now - 6 * 3600,
    updated_at: now - 6 * 3600,
  },
  {
    id: 11,
    title: "关于客户端版本升级提醒（Clash Verge / Sing-box）",
    content:
      "为获得最佳的加密握手速度与 DNS 防泄露体验，请升级至 Clash Verge Rev 2.2+ 或 Sing-box 1.11+，并在「使用文档」中查看一键导入教程。",
    tags: ["客户端"],
    created_at: now - 3 * day,
    updated_at: now - 3 * day,
  },
  {
    id: 10,
    title: "年末好友邀请返利升级至 20%",
    content:
      "即日起通过专属邀请码注册并完成首单的好友，您将获得实付金额 20% 的循环佣金奖励，支持一键划转至账户余额或申请提现。",
    tags: ["活动"],
    created_at: now - 9 * day,
    updated_at: now - 9 * day,
  },
];

export const MOCK_TRAFFIC_LOGS: TrafficLogItem[] = Array.from({ length: 14 }, (_, idx) => {
  const daysAgo = idx;
  const seed = (idx * 37 + 19) % 23;
  const d = Math.round((2.4 + seed * 0.68) * 1024 * 1024 * 1024);
  const u = Math.round((0.35 + (seed % 7) * 0.14) * 1024 * 1024 * 1024);
  return {
    record_at: now - daysAgo * day,
    d,
    u,
    server_rate: idx % 4 === 0 ? "1.2" : "1.0",
  };
});

export const MOCK_KNOWLEDGE: KnowledgeGrouped = {
  快速入门: [
    {
      id: 1,
      category: "快速入门",
      title: "3 分钟完成订阅导入与全局加速",
      updated_at: now - 2 * day,
      body: `<h3>第一步：获取专属订阅地址</h3>
<p>在「仪表盘」中点击 <strong>一键导入</strong> 按钮，或直接复制您的通用订阅链接。</p>
<h3>第二步：选择对应平台客户端</h3>
<ul>
  <li><strong>Windows / macOS / Linux</strong>：推荐使用 Clash Verge Rev 或 FlClash</li>
  <li><strong>iOS / iPadOS</strong>：推荐使用 Shadowrocket 或 Stash</li>
  <li><strong>Android</strong>：推荐使用 Clash Meta for Android 或 Sing-box</li>
</ul>
<h3>第三步：开启系统代理</h3>
<p>导入订阅后，选择「规则模式（Rule）」，并启用延迟最低的香港或日本 IEPL 节点即可畅享高速连接。</p>`,
    },
    {
      id: 2,
      category: "快速入门",
      title: "如何重置订阅链接与保障账号安全",
      updated_at: now - 5 * day,
      body: `<p>如果您怀疑订阅链接已泄露或被他人使用，请立即前往「个人中心」或「仪表盘」点击 <strong>重置订阅信息</strong>。</p>
<p>重置后系统将自动签发新的 UUID 与订阅 Token，旧链接会立即失效。随后请在您的所有设备上重新导入最新订阅链接。</p>`,
    },
  ],
  客户端教程: [
    {
      id: 3,
      category: "客户端教程",
      title: "Clash Verge Rev（Windows / macOS）配置指南",
      updated_at: now - 1 * day,
      body: `<ol>
  <li>下载并安装最新版本的 <strong>Clash Verge Rev</strong>。</li>
  <li>回到本面板仪表盘，点击「导入到 Clash」，浏览器会唤起客户端并自动拉取节点。</li>
  <li>在左侧菜单切换到「代理」，建议选择「自动选择」或手动挑选延迟最低的专线节点。</li>
  <li>打开「系统代理」开关，测试访问目标网站即可。</li>
</ol>`,
    },
    {
      id: 4,
      category: "客户端教程",
      title: "Shadowrocket（iOS）扫码导入教程",
      updated_at: now - 4 * day,
      body: `<ol>
  <li>在 App Store 登录海外 Apple ID 安装 Shadowrocket。</li>
  <li>打开仪表盘中的「订阅二维码」弹窗，使用 Shadowrocket 左上角扫一扫即可完成添加。</li>
  <li>在设置 → 订阅中开启「打开时自动更新」，保持节点列表实时同步。</li>
</ol>`,
    },
  ],
  常见问题: [
    {
      id: 5,
      category: "常见问题",
      title: "节点倍率与流量计算说明",
      updated_at: now - 8 * day,
      body: `<p>实际扣除流量 = (上传流量 + 下载流量) × 节点倍率。例如 0.5x 低倍率节点使用 2GB 仅扣除 1GB 套餐流量，1.5x 住宅 IP 节点使用 1GB 扣除 1.5GB。</p>`,
    },
  ],
};

export const MOCK_PAYMENT_METHODS: PaymentMethod[] = [
  { id: 1, name: "支付宝当面付", payment: "AlipayF2F", icon: null, handling_fee_fixed: 0, handling_fee_percent: 0 },
  { id: 2, name: "微信支付", payment: "WechatPay", icon: null, handling_fee_fixed: 0, handling_fee_percent: 1.5 },
  { id: 3, name: "USDT (TRC20)", payment: "Epusdt", icon: null, handling_fee_fixed: 0, handling_fee_percent: 0 },
];

// Stateful in-memory mock store for rich local interactive preview
export class MockXboardStore {
  user: UserInfo = {
    email: "alex@forma.network",
    transfer_enable: 500 * 1024 * 1024 * 1024,
    last_login_at: now - 1200,
    created_at: now - 120 * day,
    banned: 0,
    remind_expire: 1,
    remind_traffic: 1,
    expired_at: now + 26 * day,
    balance: 4500,
    commission_balance: 12800,
    plan_id: 2,
    discount: null,
    commission_rate: 20,
    telegram_id: null,
    uuid: "9f4b2c10-6c7a-4b18-9d2e-7a5c8f310e42",
  };

  subscribe: UserSubscribe = {
    plan_id: 2,
    token: "forma_demo_sub_8x92k1p4",
    expired_at: now + 26 * day,
    u: 48 * 1024 * 1024 * 1024,
    d: 142 * 1024 * 1024 * 1024,
    transfer_enable: 500 * 1024 * 1024 * 1024,
    email: "alex@forma.network",
    uuid: "9f4b2c10-6c7a-4b18-9d2e-7a5c8f310e42",
    device_limit: 6,
    speed_limit: 1000,
    next_reset_at: now + 11 * day,
    plan: MOCK_PLANS[1],
    subscribe_url: "https://sub.forma.network/api/v1/client/subscribe?token=forma_demo_sub_8x92k1p4",
    reset_day: 11,
  };

  orders: OrderItem[] = [
    {
      id: 204,
      invite_user_id: null,
      user_id: 1,
      plan_id: 2,
      coupon_id: null,
      payment_id: 1,
      type: 2,
      period: "quarter_price",
      trade_no: "202612181042188931",
      callback_no: "ALI20261218000192",
      total_amount: 10500,
      handling_amount: 0,
      discount_amount: 0,
      surplus_amount: 0,
      refund_amount: 0,
      balance_amount: 0,
      status: 3,
      commission_status: 2,
      commission_balance: 2100,
      paid_at: now - 6 * day,
      created_at: now - 6 * day,
      updated_at: now - 6 * day,
      plan: MOCK_PLANS[1],
      payment: { id: 1, name: "支付宝当面付", payment: "AlipayF2F", icon: null },
    },
    {
      id: 201,
      invite_user_id: null,
      user_id: 1,
      plan_id: 1,
      coupon_id: null,
      payment_id: 2,
      type: 1,
      period: "month_price",
      trade_no: "202611150912445102",
      callback_no: "WX20261115008271",
      total_amount: 1800,
      handling_amount: 27,
      discount_amount: 0,
      surplus_amount: 0,
      refund_amount: 0,
      balance_amount: 0,
      status: 3,
      commission_status: 2,
      commission_balance: 360,
      paid_at: now - 39 * day,
      created_at: now - 39 * day,
      updated_at: now - 39 * day,
      plan: MOCK_PLANS[0],
      payment: { id: 2, name: "微信支付", payment: "WechatPay", icon: null },
    },
  ];

  inviteCodes = [
    { code: "FORMA888", pv: 42, status: 0, created_at: now - 40 * day, updated_at: now - 40 * day },
    { code: "GLACIER26", pv: 19, status: 0, created_at: now - 12 * day, updated_at: now - 12 * day },
  ];

  commissionLogs: CommissionLogItem[] = [
    { id: 1, order_amount: 36800, trade_no: "2026122011223344", get_amount: 7360, created_at: now - 4 * day },
    { id: 2, order_amount: 10500, trade_no: "2026121419082211", get_amount: 2100, created_at: now - 10 * day },
    { id: 3, order_amount: 16800, trade_no: "2026120208159902", get_amount: 3360, created_at: now - 22 * day },
  ];

  tickets: TicketItem[] = [
    {
      id: 308,
      level: 1,
      reply_status: 1,
      status: 0,
      subject: "东京节点解锁 ChatGPT 咨询",
      created_at: now - 2 * day,
      updated_at: now - 4 * 3600,
      message: [
        {
          id: 1,
          ticket_id: 308,
          is_me: true,
          message: "您好，请问目前东京 BGP 01 和硅谷 CN2 GIA 哪个访问 Claude 和 ChatGPT 更稳定？",
          created_at: now - 2 * day,
          updated_at: now - 2 * day,
        },
        {
          id: 2,
          ticket_id: 308,
          is_me: false,
          message: "您好！两个节点均支持原生 AI 解锁。如果您需要低延迟体验推荐东京 BGP 01；如需住宅 IP 避免风控校验，推荐硅谷 CN2 GIA。",
          created_at: now - 4 * 3600,
          updated_at: now - 4 * 3600,
        },
      ],
    },
  ];

  giftCardHistory: GiftCardHistoryItem[] = [
    {
      id: 91,
      code: "FORMA202****",
      template_name: "新用户专享 50GB 流量包",
      template_type: "traffic",
      template_type_name: "流量礼品卡",
      rewards_given: { transfer_enable: "50 GB" },
      created_at: now - 18 * day,
    },
  ];

  sessions: ActiveSessionItem[] = [
    { id: 1, name: "Chrome · Windows 11 (当前会话)", last_used_at: new Date().toISOString(), created_at: new Date(Date.now() - 2 * day * 1000).toISOString() },
    { id: 2, name: "Safari · iPhone 16 Pro", last_used_at: new Date(Date.now() - 5 * 3600 * 1000).toISOString(), created_at: new Date(Date.now() - 14 * day * 1000).toISOString() },
  ];

  login(email: string): AuthData {
    this.user.email = email || this.user.email;
    this.subscribe.email = this.user.email;
    return {
      token: this.subscribe.token,
      auth_data: "Bearer forma_demo_sanctum_token",
      is_admin: false,
    };
  }

  getStat(): UserStat {
    const unpaid = this.orders.filter((o) => o.status === 0).length;
    const openTickets = this.tickets.filter((t) => t.status === 0).length;
    return [unpaid, openTickets, 8];
  }

  getInviteFetch(): InviteFetchResponse {
    return {
      codes: [...this.inviteCodes],
      stat: [8, 12820, 2100, 20, this.user.commission_balance],
    };
  }

  checkCoupon(code: string): CouponInfo {
    const upper = code.trim().toUpperCase();
    if (upper === "FORMA20" || upper === "VIP20") {
      return { id: 1, code: upper, name: "Forma 8 折专属券", type: 2, value: 20, limit_plan_ids: null, limit_period: null };
    }
    if (upper === "MINUS10") {
      return { id: 2, code: upper, name: "立减 ¥10 体验券", type: 1, value: 1000, limit_plan_ids: null, limit_period: null };
    }
    throw new Error("优惠券无效（演示模式可输入 FORMA20 或 MINUS10）");
  }

  createOrder(planId: number, period: PlanPeriodKey, couponCode?: string): string {
    const pending = this.orders.find((o) => o.status === 0);
    if (pending) {
      throw new Error("您有未支付的订单，请先完成支付或取消后再下单");
    }
    const plan = MOCK_PLANS.find((p) => p.id === planId);
    if (!plan) throw new Error("套餐不存在");
    const basePrice = plan[period];
    if (basePrice === null || basePrice === undefined) throw new Error("该套餐不支持所选周期");
    let discount = 0;
    if (couponCode) {
      const c = this.checkCoupon(couponCode);
      discount = c.type === 2 ? Math.round((basePrice * c.value) / 100) : Math.min(basePrice, c.value);
    }
    const afterDiscount = Math.max(0, basePrice - discount);
    const balanceUsed = Math.min(this.user.balance, afterDiscount);
    const total = Math.max(0, afterDiscount - balanceUsed);
    const tradeNo = `${Date.now()}${Math.floor(1000 + Math.random() * 9000)}`;
    this.orders.unshift({
      id: Date.now(),
      invite_user_id: null,
      user_id: 1,
      plan_id: plan.id,
      coupon_id: couponCode ? 1 : null,
      payment_id: null,
      type: 1,
      period,
      trade_no: tradeNo,
      callback_no: null,
      total_amount: total,
      handling_amount: 0,
      discount_amount: discount,
      surplus_amount: 0,
      refund_amount: 0,
      balance_amount: balanceUsed,
      status: 0,
      commission_status: 0,
      commission_balance: 0,
      paid_at: null,
      created_at: Math.floor(Date.now() / 1000),
      updated_at: Math.floor(Date.now() / 1000),
      plan,
      payment: null,
    });
    return tradeNo;
  }

  checkoutOrder(tradeNo: string, methodId: number): CheckoutResult {
    const order = this.orders.find((o) => o.trade_no === tradeNo);
    if (!order) throw new Error("订单不存在");
    const method = MOCK_PAYMENT_METHODS.find((m) => m.id === methodId);
    order.payment_id = methodId;
    if (method) {
      order.payment = { id: method.id, name: method.name, payment: method.payment, icon: method.icon };
    }
    if (order.total_amount <= 0) {
      this.user.balance = Math.max(0, this.user.balance - (order.balance_amount ?? 0));
      order.status = 3;
      order.paid_at = Math.floor(Date.now() / 1000);
      return { type: -1, data: true };
    }
    // Simulate payment completing after 3 seconds for demo
    setTimeout(() => {
      if (order.status === 0) {
        order.status = 3;
        order.paid_at = Math.floor(Date.now() / 1000);
      }
    }, 3000);
    return {
      type: 0,
      data: `https://pay.forma.network/qr?trade_no=${tradeNo}&amount=${order.total_amount}`,
    };
  }

  checkGiftCard(code: string): GiftCardCheckResult {
    const upper = code.trim().toUpperCase();
    if (!upper || upper.length < 4) throw new Error("请输入有效的礼品卡兑换码");
    if (upper === "FORMA-GIFT-100G" || upper === "FORMA50") {
      return {
        code_info: {
          code: upper,
          template_name: "Forma 专属 100GB 流量加赠卡",
          template_type: "traffic",
          template_type_name: "流量礼品卡",
          description: "兑换后立即增加 100 GB 套餐流量并延长 7 天有效期",
          expires_at: now + 30 * day,
        },
        reward_preview: { traffic: "+100 GB", extend_days: "+7 天" },
        can_redeem: true,
      };
    }
    return {
      code_info: {
        code: upper,
        template_name: "通用余额充值卡",
        template_type: "balance",
        template_type_name: "余额礼品卡",
        description: "兑换后立即充值 ¥20.00 至账户余额",
        expires_at: now + 60 * day,
      },
      reward_preview: { balance: "+¥20.00" },
      can_redeem: true,
    };
  }

  redeemGiftCard(code: string): GiftCardRedeemResult {
    const preview = this.checkGiftCard(code);
    const upper = code.trim().toUpperCase();
    if (upper === "FORMA-GIFT-100G" || upper === "FORMA50") {
      this.subscribe.transfer_enable += 100 * 1024 * 1024 * 1024;
    } else {
      this.user.balance += 2000;
    }
    this.giftCardHistory.unshift({
      id: Date.now(),
      code: `${upper.slice(0, 8)}****`,
      template_name: preview.code_info.template_name ?? "礼品卡",
      template_type: preview.code_info.template_type ?? "balance",
      template_type_name: preview.code_info.template_type_name ?? "礼品卡",
      rewards_given: preview.reward_preview,
      created_at: Math.floor(Date.now() / 1000),
    });
    return {
      message: "兑换成功！奖励已即时发放到您的账户。",
      rewards: preview.reward_preview,
      template_name: preview.code_info.template_name ?? "礼品卡",
    };
  }
}

export const mockStore = new MockXboardStore();
