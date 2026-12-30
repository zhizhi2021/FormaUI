#!/usr/bin/env node
/**
 * Local Xboard V1 HTTP API & Theme Server (port 7001)
 * Implements cedar2025/Xboard V1 endpoints with exact ApiResponse envelopes,
 * Bearer token authentication, stateful persistence in memory, and serves
 * the compiled production theme from dist-xboard/Forma/ with real Blade-style
 * window.settings injection (zero frontend mock mode).
 */
import http from "node:http";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const PORT = Number(process.env.XBOARD_PORT || 7001);
const HOST = process.env.XBOARD_HOST || "127.0.0.1";
const THEME_DIR = path.resolve(process.cwd(), "dist-xboard/Forma");

const nowSec = () => Math.floor(Date.now() / 1000);
const DAY = 86400;

// ===== Stateful Xboard Store =====
const plans = [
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
    created_at: nowSec() - 90 * DAY,
    updated_at: nowSec() - 2 * DAY,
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
    created_at: nowSec() - 90 * DAY,
    updated_at: nowSec() - DAY,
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
    created_at: nowSec() - 60 * DAY,
    updated_at: nowSec() - 3 * DAY,
  },
];

const servers = [
  { id: 101, type: "vless", version: "2026.4", name: "🇭🇰 香港 IEPL 01 · 原生", rate: "1.0", tags: ["IEPL", "Netflix", "AI"], is_online: 1, cache_key: "n101", last_check_at: nowSec() - 12 },
  { id: 102, type: "vless", version: "2026.4", name: "🇭🇰 香港 IEPL 02 · 低延迟", rate: "1.0", tags: ["IEPL", "游戏"], is_online: 1, cache_key: "n102", last_check_at: nowSec() - 19 },
  { id: 103, type: "trojan", version: "2026.4", name: "🇯🇵 东京 BGP 01 · 动漫解锁", rate: "1.0", tags: ["BGP", "AI", "流媒体"], is_online: 1, cache_key: "n103", last_check_at: nowSec() - 14 },
  { id: 104, type: "hysteria", version: "2.6", name: "🇸🇬 新加坡 Hysteria2 · 极速", rate: "1.2", tags: ["HY2", "AI", "4K"], is_online: 1, cache_key: "n104", last_check_at: nowSec() - 21 },
  { id: 105, type: "vless", version: "2026.4", name: "🇺🇸 硅谷 CN2 GIA · 住宅 IP", rate: "1.5", tags: ["GIA", "ChatGPT", "Claude"], is_online: 1, cache_key: "n105", last_check_at: nowSec() - 26 },
  { id: 106, type: "shadowsocks", version: "2022", name: "🇹🇼 台北直连 01 · 巴哈姆特", rate: "1.0", tags: ["SS2022", "流媒体"], is_online: 1, cache_key: "n106", last_check_at: nowSec() - 30 },
  { id: 107, type: "tuic", version: "5.0", name: "🇬🇧 伦敦边缘 01 · BBC/AI", rate: "0.5", tags: ["TUIC", "低倍率"], is_online: 1, cache_key: "n107", last_check_at: nowSec() - 35 },
  { id: 108, type: "vmess", version: "2026.3", name: "🇩🇪 法兰克福 02 · 维护中", rate: "0.5", tags: ["欧洲", "低倍率"], is_online: 0, cache_key: "n108", last_check_at: nowSec() - 900 },
];

const notices = [
  {
    id: 12,
    title: "香港 / 东京 IEPL 专线完成 10Gbps 扩容",
    content: "晚高峰 20:00–23:30 延迟已进一步降低至 26ms 以内。建议在客户端中刷新一次订阅以获取最新 VLESS Reality 与 Hysteria2 节点配置。",
    tags: ["线路升级", "重要"],
    created_at: nowSec() - 6 * 3600,
    updated_at: nowSec() - 6 * 3600,
  },
  {
    id: 11,
    title: "关于客户端版本升级提醒（Clash Verge / Sing-box）",
    content: "为获得最佳的加密握手速度与 DNS 防泄露体验，请升级至 Clash Verge Rev 2.2+ 或 Sing-box 1.11+。",
    tags: ["客户端"],
    created_at: nowSec() - 3 * DAY,
    updated_at: nowSec() - 3 * DAY,
  },
  {
    id: 10,
    title: "年末好友邀请返利升级至 20%",
    content: "通过专属邀请码注册并完成首单的好友，您将获得实付金额 20% 的循环佣金奖励。",
    tags: ["活动"],
    created_at: nowSec() - 9 * DAY,
    updated_at: nowSec() - 9 * DAY,
  },
];

const paymentMethods = [
  { id: 1, name: "支付宝当面付", payment: "AlipayF2F", icon: null, handling_fee_fixed: 0, handling_fee_percent: 0 },
  { id: 2, name: "微信支付", payment: "WechatPay", icon: null, handling_fee_fixed: 0, handling_fee_percent: 1.5 },
  { id: 3, name: "USDT (TRC20)", payment: "Epusdt", icon: null, handling_fee_fixed: 0, handling_fee_percent: 0 },
];

const knowledge = [
  {
    id: 1,
    category: "快速入门",
    title: "3 分钟完成订阅导入与全局加速",
    updated_at: nowSec() - 2 * DAY,
    body: "<h3>第一步：复制订阅地址</h3><p>您的专属订阅地址为 <code>{{subscribeUrl}}</code>。</p><h3>第二步：一键导入客户端</h3><p>在仪表盘点击「一键导入」，选择您安装的客户端即可自动拉取全部节点。</p>",
  },
  {
    id: 2,
    category: "客户端教程",
    title: "Clash Verge Rev 配置指南",
    updated_at: nowSec() - DAY,
    body: "<ol><li>安装最新版 Clash Verge Rev。</li><li>回到仪表盘点击「一键导入 → Clash Verge」。</li><li>开启系统代理并选择低延迟专线节点。</li></ol>",
  },
  {
    id: 3,
    category: "常见问题",
    title: "节点倍率与流量计算说明",
    updated_at: nowSec() - 5 * DAY,
    body: "<p>实际扣减流量 = (上传 + 下载) × 节点倍率。例如 0.5x 节点消耗 2GB 仅扣减 1GB 套餐流量。</p>",
  },
];

const coupons = {
  FORMA20: { id: 1, code: "FORMA20", name: "Forma 8 折专属券", type: 2, value: 20, limit_plan_ids: null, limit_period: null },
  MINUS10: { id: 2, code: "MINUS10", name: "立减 ¥10 体验券", type: 1, value: 1000, limit_plan_ids: null, limit_period: null },
};

// Seed two users: 1) subscribed test user, 2) brand-new unsubscribed user
const users = new Map();
let nextUserId = 3;

function createUserRecord({ id, email, password, subscribed = false }) {
  const token = crypto.randomBytes(12).toString("hex");
  const uuid = crypto.randomUUID();
  return {
    id,
    email: email.toLowerCase(),
    password,
    token,
    uuid,
    is_admin: id === 1 ? 1 : 0,
    banned: 0,
    remind_expire: 1,
    remind_traffic: 1,
    plan_id: subscribed ? 2 : null,
    transfer_enable: subscribed ? 500 * 1024 * 1024 * 1024 : 0,
    u: subscribed ? 48 * 1024 * 1024 * 1024 : 0,
    d: subscribed ? 142 * 1024 * 1024 * 1024 : 0,
    expired_at: subscribed ? nowSec() + 26 * DAY : null,
    next_reset_at: subscribed ? nowSec() + 11 * DAY : null,
    reset_day: subscribed ? 11 : null,
    device_limit: subscribed ? 6 : null,
    speed_limit: subscribed ? 1000 : null,
    balance: subscribed ? 4500 : 0,
    commission_balance: subscribed ? 12800 : 0,
    commission_rate: 20,
    discount: null,
    telegram_id: null,
    last_login_at: nowSec() - 1200,
    created_at: nowSec() - 60 * DAY,
    orders: subscribed
      ? [
          {
            id: 204,
            invite_user_id: null,
            user_id: id,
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
            paid_at: nowSec() - 6 * DAY,
            created_at: nowSec() - 6 * DAY,
            updated_at: nowSec() - 6 * DAY,
          },
        ]
      : [],
    inviteCodes: subscribed
      ? [
          { user_id: id, code: "FORMA888", pv: 42, status: 0, created_at: nowSec() - 40 * DAY, updated_at: nowSec() - 40 * DAY },
          { user_id: id, code: "GLACIER26", pv: 19, status: 0, created_at: nowSec() - 12 * DAY, updated_at: nowSec() - 12 * DAY },
        ]
      : [],
    commissionLogs: subscribed
      ? [
          { id: 1, order_amount: 36800, trade_no: "2026122011223344", get_amount: 7360, created_at: nowSec() - 4 * DAY },
          { id: 2, order_amount: 10500, trade_no: "2026121419082211", get_amount: 2100, created_at: nowSec() - 10 * DAY },
        ]
      : [],
    tickets: subscribed
      ? [
          {
            id: 308,
            user_id: id,
            level: 1,
            reply_status: 1,
            status: 0,
            subject: "东京节点解锁 ChatGPT 咨询",
            created_at: nowSec() - 2 * DAY,
            updated_at: nowSec() - 4 * 3600,
            messages: [
              { id: 1, ticket_id: 308, is_me: true, message: "请问东京 BGP 01 和硅谷 CN2 GIA 哪个更稳定？", created_at: nowSec() - 2 * DAY, updated_at: nowSec() - 2 * DAY },
              { id: 2, ticket_id: 308, is_me: false, message: "两个节点均原生支持 AI 解锁，低延迟优先推荐东京 BGP 01。", created_at: nowSec() - 4 * 3600, updated_at: nowSec() - 4 * 3600 },
            ],
          },
        ]
      : [],
    giftCardHistory: subscribed
      ? [
          {
            id: 91,
            code: "FORMA202****",
            template_name: "新用户专享 50GB 流量包",
            template_type: "traffic",
            template_type_name: "流量礼品卡",
            rewards_given: { transfer_enable: "50 GB" },
            created_at: nowSec() - 18 * DAY,
          },
        ]
      : [],
    trafficLogs: subscribed
      ? Array.from({ length: 14 }, (_, idx) => {
          const seed = (idx * 37 + 19) % 23;
          return {
            record_at: nowSec() - idx * DAY,
            d: Math.round((2.4 + seed * 0.68) * 1024 * 1024 * 1024),
            u: Math.round((0.35 + (seed % 7) * 0.14) * 1024 * 1024 * 1024),
            server_rate: idx % 4 === 0 ? "1.2" : "1.0",
          };
        })
      : [],
  };
}

users.set("test@xboard.local", createUserRecord({ id: 1, email: "test@xboard.local", password: "password123", subscribed: true }));
users.set("empty@xboard.local", createUserRecord({ id: 2, email: "empty@xboard.local", password: "password123", subscribed: false }));

// Sanctum-style personal access tokens: tokenString -> { id, userId, name, created_at, last_used_at }
const sessions = new Map();
const emailVerifyCodes = new Map(); // email -> { code, expiresAt }
const mailLoginTokens = new Map(); // verifyToken -> userId
let nextSessionId = 1;

function issueSession(user, ua = "Web Browser") {
  const raw = crypto.randomBytes(24).toString("hex");
  const session = {
    id: nextSessionId++,
    userId: user.id,
    token: raw,
    name: ua.slice(0, 60),
    created_at: new Date().toISOString(),
    last_used_at: new Date().toISOString(),
  };
  sessions.set(raw, session);
  return {
    token: user.token,
    auth_data: `Bearer ${raw}`,
    is_admin: Boolean(user.is_admin),
  };
}

function findUserByAuthHeader(header) {
  if (!header || typeof header !== "string") return null;
  const raw = header.replace(/^Bearer\s+/i, "").trim();
  const sess = sessions.get(raw);
  if (!sess) return null;
  sess.last_used_at = new Date().toISOString();
  for (const u of users.values()) {
    if (u.id === sess.userId) return u;
  }
  return null;
}

function getSubscribeUrl(user) {
  return `http://${HOST}:${PORT}/s/${user.token}`;
}

function ok(res, data, status = 200) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify({ status: "success", message: "操作成功", data, error: null }));
}

function fail(res, message, status = 400) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify({ status: "fail", message, data: null, error: null }));
}

function rawJson(res, payload, status = 200, extraHeaders = {}) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", ...extraHeaders });
  res.end(JSON.stringify(payload));
}

function readBody(req) {
  return new Promise((resolve) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
      if (raw.length > 1_000_000) req.destroy();
    });
    req.on("end", () => {
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        const params = new URLSearchParams(raw);
        resolve(Object.fromEntries(params.entries()));
      }
    });
  });
}

function renderBladeTheme(res) {
  const bust = Date.now();
  const html = `<!doctype html>
<html lang="zh-CN" data-accent="glacier" data-theme="light">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Forma Xboard Local</title>
  <link rel="stylesheet" href="/theme/Forma/assets/forma-xboard.css?v=${bust}" />
  <script type="module" crossorigin src="/theme/Forma/assets/forma-xboard.js?v=${bust}"></script>
</head>
<body>
  <script>
    window.routerBase = "/";
    window.settings = {
      title: "Forma VPN",
      assets_path: "/theme/Forma/assets",
      theme: { accent: "glacier", mode: "light" },
      version: "local-dev",
      description: "高速、稳定、零日志的全球边缘加密网络服务",
      announcement: "",
      logo: ""
    };
  </script>
  <div id="app"></div>
</body>
</html>`;
  res.writeHead(200, {
    "Content-Type": "text/html; charset=utf-8",
    "Cache-Control": "no-store",
  });
  res.end(html);
}

const MIME = {
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".html": "text/html; charset=utf-8",
};

const server = http.createServer(async (req, res) => {
  const urlObj = new URL(req.url || "/", `http://${HOST}:${PORT}`);
  const pathname = urlObj.pathname;
  const method = (req.method || "GET").toUpperCase();

  // CORS for Vite dev server
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Authorization,Content-Type,Content-Language,Accept");
  if (method === "OPTIONS") {
    res.writeHead(204);
    return res.end();
  }

  // Log API calls cleanly
  if (pathname.startsWith("/api/")) {
    const start = Date.now();
    res.on("finish", () => {
      console.log(`[Xboard API] ${method} ${pathname}${urlObj.search} -> ${res.statusCode} (${Date.now() - start}ms)`);
    });
  }

  // ===== Serve Production Built Theme =====
  if (pathname === "/" || pathname === "/index.html") {
    return renderBladeTheme(res);
  }
  if (pathname.startsWith("/theme/Forma/")) {
    const rel = pathname.replace("/theme/Forma/", "");
    const filePath = path.join(THEME_DIR, rel);
    if (filePath.startsWith(THEME_DIR) && fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
      const ext = path.extname(filePath);
      res.writeHead(200, {
        "Content-Type": MIME[ext] || "application/octet-stream",
        "Cache-Control": "no-store",
      });
      return fs.createReadStream(filePath).pipe(res);
    }
    res.writeHead(404);
    return res.end("Not found");
  }

  // Subscribe URL endpoint
  if (pathname.startsWith("/s/")) {
    const token = pathname.slice(3);
    const user = [...users.values()].find((u) => u.token === token);
    if (!user) {
      res.writeHead(403);
      return res.end("Invalid subscribe token");
    }
    res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" });
    return res.end(Buffer.from(`vless://${user.uuid}@hkg.forma.local:443#HKG-IEPL-01\n`).toString("base64"));
  }

  // ===== Guest APIs =====
  if (pathname === "/api/v1/guest/comm/config" && method === "GET") {
    return ok(res, {
      tos_url: "https://example.com/tos",
      is_email_verify: 0,
      is_invite_force: 0,
      email_whitelist_suffix: 0,
      is_captcha: 0,
      captcha_type: "recaptcha",
      recaptcha_site_key: null,
      turnstile_site_key: null,
      app_description: "高速、稳定、零日志的全球边缘加密网络服务",
      app_url: `http://${HOST}:${PORT}`,
      logo: null,
      is_recaptcha: 0,
    });
  }

  if (pathname === "/api/v1/guest/plan/fetch" && method === "GET") {
    return ok(res, plans.filter((p) => p.show));
  }

  // ===== Passport APIs =====
  if (pathname === "/api/v1/passport/comm/pv" && method === "POST") {
    const body = await readBody(req);
    for (const u of users.values()) {
      const found = u.inviteCodes.find((c) => c.code === body.invite_code);
      if (found) found.pv += 1;
    }
    return ok(res, true);
  }

  if (pathname === "/api/v1/passport/comm/sendEmailVerify" && method === "POST") {
    const body = await readBody(req);
    const email = String(body.email || "").trim().toLowerCase();
    if (!email || !email.includes("@")) return fail(res, "邮箱格式不正确", 422);
    const code = "123456";
    emailVerifyCodes.set(email, { code, expiresAt: Date.now() + 300_000 });
    console.log(`[Xboard Mail] Verification code for ${email}: ${code}`);
    return ok(res, true);
  }

  if (pathname === "/api/v1/passport/auth/login" && method === "POST") {
    const body = await readBody(req);
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    const user = users.get(email);
    if (!user || user.password !== password) {
      return fail(res, "邮箱或密码错误", 400);
    }
    if (user.banned) return fail(res, "该账号已被封禁", 400);
    user.last_login_at = nowSec();
    return ok(res, issueSession(user, req.headers["user-agent"]));
  }

  if (pathname === "/api/v1/passport/auth/register" && method === "POST") {
    const body = await readBody(req);
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    if (!email || !email.includes("@")) return fail(res, "邮箱格式不正确", 422);
    if (password.length < 8) return fail(res, "密码长度至少为 8 位", 422);
    if (users.has(email)) return fail(res, "邮箱已被注册", 400);
    const user = createUserRecord({ id: nextUserId++, email, password, subscribed: false });
    users.set(email, user);
    return ok(res, issueSession(user, req.headers["user-agent"]));
  }

  if (pathname === "/api/v1/passport/auth/forget" && method === "POST") {
    const body = await readBody(req);
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    const user = users.get(email);
    if (!user) return fail(res, "该邮箱未注册", 400);
    if (password.length < 8) return fail(res, "密码长度至少为 8 位", 422);
    user.password = password;
    return ok(res, true);
  }

  if (pathname === "/api/v1/passport/auth/loginWithMailLink" && method === "POST") {
    const body = await readBody(req);
    const email = String(body.email || "").trim().toLowerCase();
    const user = users.get(email);
    if (!user) return fail(res, "该邮箱未注册", 400);
    const verify = crypto.randomBytes(12).toString("hex");
    mailLoginTokens.set(verify, user.id);
    console.log(`[Xboard Mail] Magic Login URL: http://${HOST}:${PORT}/#/login?verify=${verify}`);
    return ok(res, true);
  }

  if (pathname === "/api/v1/passport/auth/token2Login" && method === "GET") {
    const verify = urlObj.searchParams.get("verify");
    const uid = verify ? mailLoginTokens.get(verify) : null;
    if (!uid) return fail(res, "Token error", 400);
    const user = [...users.values()].find((u) => u.id === uid);
    if (!user) return fail(res, "User not found", 400);
    mailLoginTokens.delete(verify);
    return rawJson(res, { data: issueSession(user, req.headers["user-agent"]) });
  }

  // ===== Protected User APIs (Sanctum Bearer Middleware) =====
  if (pathname.startsWith("/api/v1/user/")) {
    const user = findUserByAuthHeader(req.headers["authorization"]);
    if (!user) return fail(res, "未登录或登陆已过期", 403);

    if (pathname === "/api/v1/user/checkLogin" && method === "GET") {
      return ok(res, { is_login: true, ...(user.is_admin ? { is_admin: true } : {}) });
    }

    if (pathname === "/api/v1/user/comm/config" && method === "GET") {
      return ok(res, {
        is_telegram: 1,
        telegram_discuss_link: "https://t.me/forma_network",
        stripe_pk: null,
        withdraw_methods: ["支付宝", "USDT (TRC20)", "PayPal"],
        withdraw_close: 0,
        currency: "CNY",
        currency_symbol: "¥",
        commission_distribution_enable: 1,
        commission_distribution_l1: 20,
      });
    }

    if (pathname === "/api/v1/user/info" && method === "GET") {
      return ok(res, {
        email: user.email,
        transfer_enable: user.transfer_enable,
        last_login_at: user.last_login_at,
        created_at: user.created_at,
        banned: user.banned,
        remind_expire: user.remind_expire,
        remind_traffic: user.remind_traffic,
        expired_at: user.expired_at,
        balance: user.balance,
        commission_balance: user.commission_balance,
        plan_id: user.plan_id,
        discount: user.discount,
        commission_rate: user.commission_rate,
        telegram_id: user.telegram_id,
        uuid: user.uuid,
        avatar_url: `https://cdn.v2ex.com/gravatar/${crypto.createHash("md5").update(user.email).digest("hex")}?s=64&d=identicon`,
      });
    }

    if (pathname === "/api/v1/user/getSubscribe" && method === "GET") {
      const plan = user.plan_id ? plans.find((p) => p.id === user.plan_id) || null : null;
      return ok(res, {
        plan_id: user.plan_id,
        token: user.token,
        expired_at: user.expired_at,
        u: user.u,
        d: user.d,
        transfer_enable: user.transfer_enable,
        email: user.email,
        uuid: user.uuid,
        device_limit: user.device_limit,
        speed_limit: user.speed_limit,
        next_reset_at: user.next_reset_at,
        plan,
        subscribe_url: getSubscribeUrl(user),
        reset_day: user.reset_day,
      });
    }

    if (pathname === "/api/v1/user/getStat" && method === "GET") {
      const unpaid = user.orders.filter((o) => o.status === 0).length;
      const openTickets = user.tickets.filter((t) => t.status === 0).length;
      return ok(res, [unpaid, openTickets, user.commissionLogs.length]);
    }

    if (pathname === "/api/v1/user/update" && method === "POST") {
      const body = await readBody(req);
      if (body.remind_expire !== undefined) user.remind_expire = Number(body.remind_expire) ? 1 : 0;
      if (body.remind_traffic !== undefined) user.remind_traffic = Number(body.remind_traffic) ? 1 : 0;
      return ok(res, true);
    }

    if (pathname === "/api/v1/user/changePassword" && method === "POST") {
      const body = await readBody(req);
      if (body.old_password !== user.password) return fail(res, "旧密码错误", 400);
      if (!body.new_password || String(body.new_password).length < 8) return fail(res, "新密码不能少于 8 位", 422);
      user.password = String(body.new_password);
      return ok(res, true);
    }

    if (pathname === "/api/v1/user/resetSecurity" && method === "GET") {
      user.uuid = crypto.randomUUID();
      user.token = crypto.randomBytes(12).toString("hex");
      return ok(res, getSubscribeUrl(user));
    }

    if (pathname === "/api/v1/user/transfer" && method === "POST") {
      const body = await readBody(req);
      const amount = Number(body.transfer_amount);
      if (!Number.isInteger(amount) || amount <= 0) return fail(res, "划转金额参数错误", 422);
      if (amount > user.commission_balance) return fail(res, "可用佣金余额不足", 400);
      user.commission_balance -= amount;
      user.balance += amount;
      return ok(res, true);
    }

    if (pathname === "/api/v1/user/getActiveSession" && method === "GET") {
      const list = [...sessions.values()]
        .filter((s) => s.userId === user.id)
        .map(({ id, name, created_at, last_used_at }) => ({ id, name, created_at, last_used_at }));
      return ok(res, list);
    }

    if (pathname === "/api/v1/user/removeActiveSession" && method === "POST") {
      const body = await readBody(req);
      for (const [k, s] of sessions.entries()) {
        if (String(s.id) === String(body.session_id) && s.userId === user.id) {
          sessions.delete(k);
        }
      }
      return ok(res, true);
    }

    if (pathname === "/api/v1/user/telegram/getBotInfo" && method === "GET") {
      return ok(res, { username: "FormaXboardLocalBot" });
    }

    if (pathname === "/api/v1/user/notice/fetch" && method === "GET") {
      return rawJson(res, { data: notices, total: notices.length });
    }

    if (pathname === "/api/v1/user/plan/fetch" && method === "GET") {
      const id = urlObj.searchParams.get("id");
      if (id) {
        const found = plans.find((p) => String(p.id) === id);
        return found ? ok(res, found) : fail(res, "订阅计划不存在", 400);
      }
      return ok(res, plans);
    }

    if (pathname === "/api/v1/user/coupon/check" && method === "POST") {
      const body = await readBody(req);
      const code = String(body.code || "").trim().toUpperCase();
      const found = coupons[code];
      if (!found) return fail(res, "优惠券无效（测试可用 FORMA20 或 MINUS10）", 400);
      return ok(res, found);
    }

    if (pathname === "/api/v1/user/order/fetch" && method === "GET") {
      const statusParam = urlObj.searchParams.get("status");
      const list = user.orders
        .filter((o) => (statusParam !== null && statusParam !== "" ? String(o.status) === statusParam : true))
        .map((o) => ({ ...o, plan: plans.find((p) => p.id === o.plan_id) }));
      return ok(res, list);
    }

    if (pathname === "/api/v1/user/order/detail" && method === "GET") {
      const tradeNo = urlObj.searchParams.get("trade_no");
      const order = user.orders.find((o) => o.trade_no === tradeNo);
      if (!order) return fail(res, "订单不存在", 400);
      return ok(res, {
        ...order,
        plan: plans.find((p) => p.id === order.plan_id),
        payment: paymentMethods.find((m) => m.id === order.payment_id) || null,
      });
    }

    if (pathname === "/api/v1/user/order/save" && method === "POST") {
      const body = await readBody(req);
      if (user.orders.some((o) => o.status === 0)) {
        return fail(res, "您有未支付或开通中的订单，请稍后再试或取消它", 400);
      }
      const plan = plans.find((p) => Number(p.id) === Number(body.plan_id));
      if (!plan) return fail(res, "套餐不存在", 400);
      const period = String(body.period || "");
      const price = plan[period];
      if (price === null || price === undefined) return fail(res, "该套餐不支持所选付款周期", 400);
      let discount = 0;
      let couponId = null;
      if (body.coupon_code) {
        const c = coupons[String(body.coupon_code).trim().toUpperCase()];
        if (!c) return fail(res, "优惠券无效", 400);
        couponId = c.id;
        discount = c.type === 2 ? Math.round((price * c.value) / 100) : Math.min(price, c.value);
      }
      const afterDiscount = Math.max(0, price - discount);
      const balanceUsed = Math.min(user.balance, afterDiscount);
      const total = Math.max(0, afterDiscount - balanceUsed);
      const tradeNo = `${Date.now()}${Math.floor(1000 + Math.random() * 9000)}`;
      user.orders.unshift({
        id: Date.now(),
        invite_user_id: null,
        user_id: user.id,
        plan_id: plan.id,
        coupon_id: couponId,
        payment_id: null,
        type: user.plan_id ? 2 : 1,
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
        created_at: nowSec(),
        updated_at: nowSec(),
      });
      return ok(res, tradeNo);
    }

    if (pathname === "/api/v1/user/order/getPaymentMethod" && method === "GET") {
      return ok(res, paymentMethods);
    }

    if (pathname === "/api/v1/user/order/checkout" && method === "POST") {
      const body = await readBody(req);
      const order = user.orders.find((o) => o.trade_no === body.trade_no && o.status === 0);
      if (!order) return fail(res, "订单不存在或已支付", 400);
      const completeOrder = () => {
        const plan = plans.find((p) => p.id === order.plan_id);
        if (order.balance_amount) user.balance = Math.max(0, user.balance - order.balance_amount);
        order.status = 3;
        order.paid_at = nowSec();
        if (plan) {
          user.plan_id = plan.id;
          user.transfer_enable = plan.transfer_enable * 1024 * 1024 * 1024;
          user.speed_limit = plan.speed_limit;
          user.device_limit = plan.device_limit;
          user.expired_at = nowSec() + 30 * DAY;
          user.reset_day = 30;
        }
      };
      if (order.total_amount <= 0) {
        completeOrder();
        return rawJson(res, { type: -1, data: true });
      }
      order.payment_id = Number(body.method || 1);
      // Auto-complete payment after 2.5s so polling tests real settlement
      setTimeout(() => {
        if (order.status === 0) completeOrder();
      }, 2500);
      return rawJson(res, {
        type: 0,
        data: `http://${HOST}:${PORT}/pay-sim?trade_no=${order.trade_no}&amount=${order.total_amount}`,
      });
    }

    if (pathname === "/api/v1/user/order/check" && method === "GET") {
      const tradeNo = urlObj.searchParams.get("trade_no");
      const order = user.orders.find((o) => o.trade_no === tradeNo);
      if (!order) return fail(res, "订单不存在", 400);
      return ok(res, order.status);
    }

    if (pathname === "/api/v1/user/order/cancel" && method === "POST") {
      const body = await readBody(req);
      const order = user.orders.find((o) => o.trade_no === body.trade_no);
      if (!order) return fail(res, "订单不存在", 400);
      if (order.status !== 0) return fail(res, "仅可取消待支付订单", 400);
      order.status = 2;
      return ok(res, true);
    }

    if (pathname === "/api/v1/user/server/fetch" && method === "GET") {
      const list = user.plan_id ? servers : [];
      const etag = `"${crypto.createHash("sha1").update(JSON.stringify(list.map((s) => s.cache_key))).digest("hex")}"`;
      return rawJson(res, { data: list }, 200, { ETag: etag });
    }

    if (pathname === "/api/v1/user/stat/getTrafficLog" && method === "GET") {
      return ok(res, user.trafficLogs);
    }

    if (pathname === "/api/v1/user/knowledge/fetch" && method === "GET") {
      const id = urlObj.searchParams.get("id");
      const keyword = (urlObj.searchParams.get("keyword") || "").trim().toLowerCase();
      const subUrl = getSubscribeUrl(user);
      const hydrate = (a) => ({
        ...a,
        body: a.body.replaceAll("{{subscribeUrl}}", subUrl).replaceAll("{{siteName}}", "Forma VPN"),
      });
      if (id) {
        const found = knowledge.find((k) => String(k.id) === id);
        return found ? ok(res, hydrate(found)) : fail(res, "文章不存在", 400);
      }
      const grouped = {};
      for (const item of knowledge) {
        const h = hydrate(item);
        if (keyword && !h.title.toLowerCase().includes(keyword) && !h.body.toLowerCase().includes(keyword)) continue;
        if (!grouped[h.category]) grouped[h.category] = [];
        grouped[h.category].push(h);
      }
      return ok(res, grouped);
    }

    if (pathname === "/api/v1/user/invite/fetch" && method === "GET") {
      const earned = user.commissionLogs.reduce((acc, l) => acc + l.get_amount, 0);
      return ok(res, {
        codes: user.inviteCodes,
        stat: [user.commissionLogs.length, earned, 0, user.commission_rate || 20, user.commission_balance],
      });
    }

    if (pathname === "/api/v1/user/invite/save" && method === "GET") {
      if (user.inviteCodes.length >= 5) return fail(res, "已达到最大创建数量上限", 400);
      user.inviteCodes.unshift({
        user_id: user.id,
        code: crypto.randomBytes(4).toString("hex").toUpperCase(),
        pv: 0,
        status: 0,
        created_at: nowSec(),
        updated_at: nowSec(),
      });
      return ok(res, true);
    }

    if (pathname === "/api/v1/user/invite/details" && method === "GET") {
      return rawJson(res, { data: user.commissionLogs, total: user.commissionLogs.length });
    }

    if (pathname === "/api/v1/user/ticket/fetch" && method === "GET") {
      const id = urlObj.searchParams.get("id");
      if (id) {
        const t = user.tickets.find((x) => String(x.id) === id);
        if (!t) return fail(res, "工单不存在", 400);
        return ok(res, { ...t, message: t.messages });
      }
      return ok(res, user.tickets.map(({ messages, ...rest }) => ({ ...rest, message: null })));
    }

    if (pathname === "/api/v1/user/ticket/save" && method === "POST") {
      const body = await readBody(req);
      if (!body.subject || !body.message) return fail(res, "主题与内容不能为空", 422);
      const tid = Math.floor(400 + Math.random() * 500);
      user.tickets.unshift({
        id: tid,
        user_id: user.id,
        level: Number(body.level ?? 1),
        reply_status: 0,
        status: 0,
        subject: String(body.subject),
        created_at: nowSec(),
        updated_at: nowSec(),
        messages: [
          { id: Date.now(), ticket_id: tid, is_me: true, message: String(body.message), created_at: nowSec(), updated_at: nowSec() },
        ],
      });
      return ok(res, true);
    }

    if (pathname === "/api/v1/user/ticket/reply" && method === "POST") {
      const body = await readBody(req);
      const t = user.tickets.find((x) => String(x.id) === String(body.id));
      if (!t) return fail(res, "工单不存在", 400);
      if (t.status === 1) return fail(res, "工单已关闭，无法回复", 400);
      t.messages.push({
        id: Date.now(),
        ticket_id: t.id,
        is_me: true,
        message: String(body.message || ""),
        created_at: nowSec(),
        updated_at: nowSec(),
      });
      t.reply_status = 0;
      t.updated_at = nowSec();
      return ok(res, true);
    }

    if (pathname === "/api/v1/user/ticket/close" && method === "POST") {
      const body = await readBody(req);
      const t = user.tickets.find((x) => String(x.id) === String(body.id));
      if (!t) return fail(res, "工单不存在", 400);
      t.status = 1;
      return ok(res, true);
    }

    if (pathname === "/api/v1/user/ticket/withdraw" && method === "POST") {
      const body = await readBody(req);
      if (!body.withdraw_method || !body.withdraw_account) return fail(res, "提现信息不完整", 422);
      const tid = Math.floor(500 + Math.random() * 400);
      user.tickets.unshift({
        id: tid,
        user_id: user.id,
        level: 2,
        reply_status: 0,
        status: 0,
        subject: "[佣金提现申请] 系统自动创建工单",
        created_at: nowSec(),
        updated_at: nowSec(),
        messages: [
          {
            id: Date.now(),
            ticket_id: tid,
            is_me: true,
            message: `提现方式：${body.withdraw_method}\n提现账号：${body.withdraw_account}`,
            created_at: nowSec(),
            updated_at: nowSec(),
          },
        ],
      });
      return ok(res, true);
    }

    if (pathname === "/api/v1/user/gift-card/check" && method === "POST") {
      const body = await readBody(req);
      const code = String(body.code || "").trim().toUpperCase();
      if (code.length < 4) return fail(res, "礼品卡无效", 400);
      const isTraffic = code === "FORMA-GIFT-100G" || code === "FORMA50";
      return ok(res, {
        code_info: {
          code,
          template_name: isTraffic ? "Forma 100GB 流量礼品卡" : "通用 ¥20 余额充值卡",
          template_type: isTraffic ? "traffic" : "balance",
          template_type_name: isTraffic ? "流量礼品卡" : "余额礼品卡",
          description: isTraffic ? "兑换后立即增加 100GB 流量配额" : "兑换后立即充值 ¥20.00 至账户余额",
        },
        reward_preview: isTraffic ? { traffic: "+100 GB" } : { balance: "+¥20.00" },
        can_redeem: true,
        reason: null,
      });
    }

    if (pathname === "/api/v1/user/gift-card/redeem" && method === "POST") {
      const body = await readBody(req);
      const code = String(body.code || "").trim().toUpperCase();
      const isTraffic = code === "FORMA-GIFT-100G" || code === "FORMA50";
      if (isTraffic) {
        user.transfer_enable += 100 * 1024 * 1024 * 1024;
      } else {
        user.balance += 2000;
      }
      const reward = isTraffic ? { traffic: "+100 GB" } : { balance: "+¥20.00" };
      user.giftCardHistory.unshift({
        id: Date.now(),
        code: `${code.slice(0, 8)}****`,
        template_name: isTraffic ? "Forma 100GB 流量礼品卡" : "通用 ¥20 余额充值卡",
        template_type: isTraffic ? "traffic" : "balance",
        template_type_name: isTraffic ? "流量礼品卡" : "余额礼品卡",
        rewards_given: reward,
        created_at: nowSec(),
      });
      return ok(res, {
        message: "兑换成功！",
        rewards: reward,
        invite_rewards: null,
        template_name: isTraffic ? "Forma 100GB 流量礼品卡" : "通用 ¥20 余额充值卡",
      });
    }

    if (pathname === "/api/v1/user/gift-card/history" && method === "GET") {
      return rawJson(res, {
        data: user.giftCardHistory,
        pagination: {
          current_page: 1,
          last_page: 1,
          per_page: 15,
          total: user.giftCardHistory.length,
        },
      });
    }

    return fail(res, `未实现的接口: ${pathname}`, 404);
  }

  res.writeHead(404);
  res.end("Not Found");
});

server.listen(PORT, HOST, () => {
  console.log(`\n[Xboard Local Backend] Running at http://${HOST}:${PORT}`);
  console.log(`  - Production Theme URL : http://${HOST}:${PORT}/`);
  console.log(`  - API Base             : http://${HOST}:${PORT}/api/v1/`);
  console.log(`  - Subscribed Account   : test@xboard.local / password123`);
  console.log(`  - Empty Account        : empty@xboard.local / password123`);
  console.log(`  - Coupons              : FORMA20 (20% off), MINUS10 (¥10 off)`);
  console.log(`  - Gift Cards           : FORMA-GIFT-100G (+100GB), ANYCODE (+¥20)\n`);
});
