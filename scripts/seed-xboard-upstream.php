<?php

declare(strict_types=1);

$xboardDir = realpath(__DIR__ . '/../.xboard-upstream');
$formaDist = realpath(__DIR__ . '/../dist-xboard/Forma');

if (!$xboardDir || !$formaDist) {
    fwrite(STDERR, "Missing .xboard-upstream or dist-xboard/Forma\n");
    exit(1);
}

require $xboardDir . '/vendor/autoload.php';
$app = require $xboardDir . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\CommissionLog;
use App\Models\Coupon;
use App\Models\GiftCardCode;
use App\Models\GiftCardTemplate;
use App\Models\InviteCode;
use App\Models\Knowledge;
use App\Models\Notice;
use App\Models\Order;
use App\Models\Payment;
use App\Models\Plan;
use App\Models\Server;
use App\Models\ServerGroup;
use App\Models\StatUser;
use App\Models\Ticket;
use App\Models\TicketMessage;
use App\Models\User;
use App\Services\Plugin\PluginManager;
use App\Services\ThemeService;
use App\Utils\CacheKey;
use App\Utils\Helper;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\File;

Model::unguard();

// 1. Install default plugins
try {
    PluginManager::installDefaultPlugins();
} catch (\Throwable $e) {
    fwrite(STDERR, "[warn] PluginManager: " . $e->getMessage() . "\n");
}

// 2. Mount built Forma theme into storage/theme/Forma and activate
$userThemeDir = $xboardDir . '/storage/theme/Forma';
File::deleteDirectory($userThemeDir);
File::ensureDirectoryExists($xboardDir . '/storage/theme');
File::copyDirectory($formaDist, $userThemeDir);

$themeService = new ThemeService();
$themeService->switch('Forma');

$securePath = 'admin-forma';
admin_setting([
    'app_name' => 'Forma VPN',
    'app_description' => '高速、稳定、零日志的全球边缘加密网络服务',
    'app_url' => 'http://127.0.0.1:7001',
    'frontend_theme' => 'Forma',
    'current_theme' => 'Forma',
    'secure_path' => $securePath,
    'currency' => 'CNY',
    'currency_symbol' => '¥',
    'invite_commission' => 20,
    'commission_withdraw_limit' => 100,
    'commission_withdraw_method' => ['支付宝', 'USDT (TRC20)', 'PayPal'],
    'withdraw_close_enable' => 0,
    'email_verify' => 0,
    'invite_force' => 0,
    'stop_register' => 0,
    'recaptcha_enable' => 0,
    'tos_url' => 'https://github.com/cedar2025/Xboard',
    'telegram_discuss_link' => 'https://t.me/xboard_demo',
]);

$now = time();

// 3. Server Group
$group = ServerGroup::firstOrCreate(
    ['name' => 'Global Edge'],
    ['created_at' => $now, 'updated_at' => $now]
);

// 4. Plans (v2_plan.prices stores yuan floats; PlanResource multiplies by 100)
$planLite = Plan::updateOrCreate(
    ['name' => 'Glacier Lite · 轻量版'],
    [
        'group_id' => $group->id,
        'transfer_enable' => 200,
        'speed_limit' => 300,
        'device_limit' => 3,
        'capacity_limit' => null,
        'show' => 1,
        'sell' => 1,
        'renew' => 1,
        'sort' => 1,
        'tags' => ['入门首选', '流媒体解锁'],
        'content' => "<ul><li>每月 200 GB 高速流量</li><li>亚太 + 欧美精选节点</li><li>支持 3 台设备同时在线</li><li>原生解锁 Netflix / ChatGPT</li></ul>",
        'prices' => [
            Plan::PERIOD_MONTHLY => 18,
            Plan::PERIOD_QUARTERLY => 49,
            Plan::PERIOD_HALF_YEARLY => 92,
            Plan::PERIOD_YEARLY => 168,
            Plan::PERIOD_RESET_TRAFFIC => 12,
        ],
    ]
);

$planPro = Plan::updateOrCreate(
    ['name' => 'Glacier Pro · 旗舰专线'],
    [
        'group_id' => $group->id,
        'transfer_enable' => 500,
        'speed_limit' => 1000,
        'device_limit' => 6,
        'capacity_limit' => null,
        'show' => 1,
        'sell' => 1,
        'renew' => 1,
        'sort' => 2,
        'tags' => ['推荐', 'IEPL 专线'],
        'content' => "<ul><li>每月 500 GB 旗舰专线流量</li><li>香港 / 东京 / 新加坡 IEPL 低延迟节点</li><li>支持 6 台设备，最高 1000 Mbps</li><li>工单优先响应 & 全平台解锁</li></ul>",
        'prices' => [
            Plan::PERIOD_MONTHLY => 38,
            Plan::PERIOD_QUARTERLY => 105,
            Plan::PERIOD_HALF_YEARLY => 198,
            Plan::PERIOD_YEARLY => 368,
            Plan::PERIOD_RESET_TRAFFIC => 25,
        ],
    ]
);

Plan::updateOrCreate(
    ['name' => 'Glacier Flex · 不限时流量包'],
    [
        'group_id' => $group->id,
        'transfer_enable' => 300,
        'speed_limit' => 500,
        'device_limit' => 5,
        'capacity_limit' => 50,
        'show' => 1,
        'sell' => 1,
        'renew' => 1,
        'sort' => 3,
        'tags' => ['不限时', '备用优选'],
        'content' => "<ul><li>一次性 300 GB，用完为止不限时长</li><li>全量标准与专线节点可用</li><li>适合低频跨境办公与备用线路</li></ul>",
        'prices' => [
            Plan::PERIOD_ONETIME => 88,
        ],
    ]
);

// 5. Users (admin, subscribed test user, empty test user)
$admin = User::updateOrCreate(
    ['email' => 'admin@xboard.local'],
    [
        'password' => password_hash('password123', PASSWORD_DEFAULT),
        'uuid' => Helper::guid(true),
        'token' => Helper::guid(),
        'is_admin' => 1,
        'balance' => 10000,
        'commission_balance' => 0,
        'transfer_enable' => 0,
        'u' => 0,
        'd' => 0,
    ]
);

$testUser = User::updateOrCreate(
    ['email' => 'test@xboard.local'],
    [
        'password' => password_hash('password123', PASSWORD_DEFAULT),
        'uuid' => Helper::guid(true),
        'token' => Helper::guid(),
        'is_admin' => 0,
        'group_id' => $group->id,
        'plan_id' => $planPro->id,
        'transfer_enable' => 500 * 1024 * 1024 * 1024,
        'u' => 48 * 1024 * 1024 * 1024,
        'd' => 142 * 1024 * 1024 * 1024,
        'speed_limit' => 1000,
        'device_limit' => 6,
        'balance' => 4500,
        'commission_balance' => 12800,
        'expired_at' => $now + 26 * 86400,
        'remind_expire' => 1,
        'remind_traffic' => 1,
    ]
);

User::updateOrCreate(
    ['email' => 'empty@xboard.local'],
    [
        'password' => password_hash('password123', PASSWORD_DEFAULT),
        'uuid' => Helper::guid(true),
        'token' => Helper::guid(),
        'is_admin' => 0,
        'balance' => 0,
        'commission_balance' => 0,
        'transfer_enable' => 0,
        'u' => 0,
        'd' => 0,
        'plan_id' => null,
        'group_id' => null,
        'expired_at' => null,
    ]
);

// 6. Servers
$servers = [
    ['name' => '香港 HK-01 · IEPL 专线', 'type' => Server::TYPE_VLESS, 'rate' => '1.2', 'host' => 'hk01.forma.local', 'port' => 443, 'tags' => ['IEPL', 'Netflix', 'AI']],
    ['name' => '东京 JP-02 · 软银直连', 'type' => Server::TYPE_HYSTERIA, 'rate' => '1.0', 'host' => 'jp02.forma.local', 'port' => 8443, 'tags' => ['Hysteria2', '低延迟']],
    ['name' => '新加坡 SG-01 · 极速专线', 'type' => Server::TYPE_VLESS, 'rate' => '1.0', 'host' => 'sg01.forma.local', 'port' => 443, 'tags' => ['Reality', 'ChatGPT']],
    ['name' => '硅谷 US-01 · CN2 GIA', 'type' => Server::TYPE_TROJAN, 'rate' => '1.0', 'host' => 'us01.forma.local', 'port' => 443, 'tags' => ['CN2 GIA', 'AI']],
    ['name' => '法兰克福 DE-01 · 欧洲枢纽', 'type' => Server::TYPE_SHADOWSOCKS, 'rate' => '0.8', 'host' => 'de01.forma.local', 'port' => 8388, 'tags' => ['欧洲', '低倍率']],
    ['name' => '伦敦 UK-01 · 流媒体优化', 'type' => Server::TYPE_VLESS, 'rate' => '1.0', 'host' => 'uk01.forma.local', 'port' => 443, 'tags' => ['BBC', 'Disney+']],
];
foreach ($servers as $idx => $s) {
    $server = Server::updateOrCreate(
        ['name' => $s['name']],
        [
            'type' => $s['type'],
            'group_ids' => [(string) $group->id],
            'rate' => $s['rate'],
            'tags' => $s['tags'],
            'host' => $s['host'],
            'port' => $s['port'],
            'server_port' => $s['port'],
            'protocol_settings' => [],
            'show' => 1,
            'enabled' => 1,
            'sort' => $idx + 1,
        ]
    );
    // Mark online in Xboard cache so real ServerService shows online status + heartbeat
    Cache::put(CacheKey::get('SERVER_' . strtoupper($s['type']) . '_LAST_CHECK_AT', $server->id), $now - 18, 3600);
    Cache::put(CacheKey::get('SERVER_' . strtoupper($s['type']) . '_ONLINE_USER', $server->id), 24 + $idx * 7, 3600);
}

// 7. Notices
$notices = [
    [
        'title' => '香港 / 东京 IEPL 专线完成 10Gbps 扩容',
        'content' => "晚高峰 20:00–23:30 延迟已进一步降低至 26ms 以内。\n建议在客户端中刷新一次订阅以获取最新 VLESS Reality 与 Hysteria2 节点配置。",
        'tags' => ['线路升级'],
    ],
    [
        'title' => '客户端版本升级建议（Clash Verge / Sing-box）',
        'content' => "为获得最佳加密握手速度与 DNS 防泄露体验，请升级至 Clash Verge Rev 2.2+ 或 Sing-box 1.11+。",
        'tags' => ['客户端'],
    ],
    [
        'title' => '邀请好友享 20% 循环佣金返利',
        'content' => "通过专属邀请链接注册并完成订单的好友，您将获得实付金额 20% 返利，支持划转余额或申请提现。",
        'tags' => ['活动'],
    ],
];
foreach ($notices as $i => $n) {
    Notice::updateOrCreate(
        ['title' => $n['title']],
        [
            'content' => $n['content'],
            'tags' => $n['tags'],
            'show' => 1,
            'sort' => $i + 1,
        ]
    );
}

// 8. Knowledge base in both zh-CN and en-US
$docs = [
    [
        'language' => 'zh-CN',
        'category' => '快速入门',
        'title' => '3 分钟完成订阅导入与全局加速',
        'body' => "<h2>第一步：复制订阅地址</h2><p>进入仪表盘点击 <strong>一键导入</strong> 或复制订阅链接。</p><h2>第二步：选择合适节点</h2><p>优先选择延迟最低的香港、东京或新加坡 IEPL 节点并开启系统代理。</p>",
    ],
    [
        'language' => 'zh-CN',
        'category' => '客户端教程',
        'title' => 'Clash Verge / Shadowrocket 推荐分流配置',
        'body' => "<h2>规则模式建议</h2><p>日常浏览推荐开启 <strong>Rule（规则模式）</strong>，国内直连、海外与 AI 服务自动走代理。</p>",
    ],
    [
        'language' => 'en-US',
        'category' => 'Getting Started',
        'title' => 'Import Subscription & Connect in 3 Minutes',
        'body' => "<h2>Step 1: One-Click Import</h2><p>Open the Dashboard and click <strong>Quick Import</strong> for Clash Verge, Shadowrocket, or Sing-box.</p><h2>Step 2: Select Lowest Latency Node</h2><p>Pick an edge node close to your region and enable system proxy.</p>",
    ],
    [
        'language' => 'en-US',
        'category' => 'Client Guides',
        'title' => 'Recommended Routing Rules for Clash & Sing-box',
        'body' => "<h2>Rule-Based Routing</h2><p>Use <strong>Rule Mode</strong> for automatic split tunneling with low latency and zero DNS leaks.</p>",
    ],
];
foreach ($docs as $i => $d) {
    Knowledge::updateOrCreate(
        ['language' => $d['language'], 'title' => $d['title']],
        [
            'category' => $d['category'],
            'body' => $d['body'],
            'show' => 1,
            'sort' => $i + 1,
        ]
    );
}

// 9. Coupon
Coupon::updateOrCreate(
    ['code' => 'FORMA20'],
    [
        'name' => 'Forma 8 折专属券',
        'type' => 2,
        'value' => 20,
        'show' => 1,
        'started_at' => $now - 86400,
        'ended_at' => $now + 365 * 86400,
    ]
);

// 10. Payment methods
Payment::updateOrCreate(
    ['name' => '支付宝当面付'],
    [
        'uuid' => Helper::randomChar(8),
        'payment' => 'AlipayF2F',
        'config' => ['app_id' => 'demo', 'private_key' => 'demo', 'alipay_public_key' => 'demo'],
        'handling_fee_percent' => 0,
        'handling_fee_fixed' => 0,
        'enable' => 1,
        'sort' => 1,
    ]
);
Payment::updateOrCreate(
    ['name' => 'USDT (TRC20)'],
    [
        'uuid' => Helper::randomChar(8),
        'payment' => 'EPay',
        'config' => ['url' => 'https://example.com', 'pid' => '1000', 'key' => 'demo'],
        'handling_fee_percent' => 0,
        'handling_fee_fixed' => 0,
        'enable' => 1,
        'sort' => 2,
    ]
);

// 11. Sample completed order + traffic logs + invite codes + ticket + gift card
Order::updateOrCreate(
    ['trade_no' => '202612181042188931'],
    [
        'user_id' => $testUser->id,
        'plan_id' => $planPro->id,
        'type' => Order::TYPE_NEW_PURCHASE,
        'period' => Plan::PERIOD_QUARTERLY,
        'total_amount' => 10500,
        'status' => Order::STATUS_COMPLETED,
        'commission_status' => 0,
        'commission_balance' => 0,
        'paid_at' => $now - 7 * 86400,
    ]
);

if (StatUser::where('user_id', $testUser->id)->count() === 0) {
    for ($day = 13; $day >= 0; $day--) {
        $dayTs = strtotime(date('Y-m-d', $now - $day * 86400));
        $u = (350 + ($day * 73) % 900) * 1024 * 1024;
        $d = (3200 + ($day * 1430) % 13000) * 1024 * 1024;
        StatUser::create([
            'user_id' => $testUser->id,
            'server_rate' => $day % 3 === 0 ? 1.2 : 1.0,
            'u' => $u,
            'd' => $d,
            'record_type' => 'd',
            'record_at' => $dayTs,
            'created_at' => $dayTs,
            'updated_at' => $dayTs,
        ]);
    }
}

InviteCode::updateOrCreate(
    ['code' => 'FORMA888'],
    ['user_id' => $testUser->id, 'status' => 0, 'pv' => 42]
);
InviteCode::updateOrCreate(
    ['code' => 'GLACIER26'],
    ['user_id' => $testUser->id, 'status' => 0, 'pv' => 19]
);

if (CommissionLog::where('invite_user_id', $testUser->id)->count() === 0) {
    CommissionLog::create([
        'invite_user_id' => $testUser->id,
        'user_id' => $admin->id,
        'trade_no' => '202612150912334455',
        'order_amount' => 36800,
        'get_amount' => 7360,
        'created_at' => $now - 5 * 86400,
        'updated_at' => $now - 5 * 86400,
    ]);
}

if (Ticket::where('user_id', $testUser->id)->count() === 0) {
    $ticket = Ticket::create([
        'user_id' => $testUser->id,
        'subject' => '东京节点晚高峰路由咨询',
        'level' => 1,
        'status' => 0,
        'reply_status' => 1,
    ]);
    TicketMessage::create([
        'user_id' => $testUser->id,
        'ticket_id' => $ticket->id,
        'message' => '您好，请问东京 JP-02 节点是否支持原生解锁流媒体与 AI 服务？',
    ]);
    TicketMessage::create([
        'user_id' => $admin->id,
        'ticket_id' => $ticket->id,
        'message' => '您好！JP-02 已接入原生 DNS 解锁，支持 Netflix、Disney+ 与主流 AI 服务，直接使用即可。',
    ]);
}

$giftTemplate = GiftCardTemplate::updateOrCreate(
    ['name' => 'Forma ¥50 余额礼品卡'],
    [
        'description' => '兑换后立即充入 ¥50.00 账户余额',
        'type' => GiftCardTemplate::TYPE_GENERAL,
        'status' => 1,
        'rewards' => ['balance' => 5000],
        'theme_color' => '#2563EB',
        'sort' => 1,
        'admin_id' => $admin->id,
    ]
);
GiftCardCode::updateOrCreate(
    ['code' => 'FORMA-GIFT-50'],
    [
        'template_id' => $giftTemplate->id,
        'status' => 0,
        'usage_count' => 0,
        'max_usage' => 10,
    ]
);

echo "Seed complete! Theme=Forma, AdminPath=/{$securePath}\n";
echo "Admin: admin@xboard.local / password123\n";
echo "Test user: test@xboard.local / password123\n";
echo "Empty user: empty@xboard.local / password123\n";
echo "Coupon: FORMA20 | GiftCard: FORMA-GIFT-50\n";
