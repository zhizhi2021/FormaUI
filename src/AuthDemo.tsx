import { useEffect, useState, type FormEvent } from "react";
import {
  FlatDivider,
  FlatInput,
  FlatOtpInput,
  FlatPasswordInput,
  FlatSelect,
  FlatToastViewport,
  FormaIllustration,
  PillButton,
  SculptedAvatarStack,
  SculptedCheckbox,
  SculptedEmptyState,
  SculptedStepper,
  SegmentedControl,
  StatusBadge,
  useFormaTheme,
  useFormaToast,
  type FlatAvatarItem,
  type FormaAccent,
} from "./components/forma";

type AuthView = "login" | "register" | "forgot" | "status";
type LoginMethod = "password" | "otp";
type StatusPageKind = "404" | "403" | "503";

export interface AuthDemoProps {
  onOpenAdmin?: () => void;
  onOpenDashboard?: () => void;
  onOpenGallery?: () => void;
}

const AUTH_VIEW_OPTIONS: { value: AuthView; label: string }[] = [
  { value: "login", label: "登录" },
  { value: "register", label: "注册" },
  { value: "forgot", label: "找回密码" },
  { value: "status", label: "状态页" },
];

const TEAM_SIZE_OPTIONS = [
  { value: "solo", label: "个人开发者", description: "1 人独立项目" },
  { value: "small", label: "精益团队（2–15 人）", description: "初创产品与工作室" },
  { value: "mid", label: "成长型组织（16–100 人）", description: "多产品线协作" },
  { value: "enterprise", label: "大型企业（100+ 人）", description: "跨部门治理与 SSO" },
];

const TRUST_MEMBERS: FlatAvatarItem[] = [
  { id: "a1", name: "Lin Mo", initials: "LM", tone: "surface", status: "online" },
  { id: "a2", name: "Chen Yi", initials: "CY", tone: "ok", status: "online" },
  { id: "a3", name: "Su Qi", initials: "SQ", tone: "ink", status: "online" },
  { id: "a4", name: "Zhou Lin", initials: "ZL", tone: "warn", status: "away" },
  { id: "a5", name: "He Nan", initials: "HN", tone: "surface", status: "online" },
];

const HERO_COPY: Record<
  AuthView,
  { eyebrow: string; title: string; subtitle: string; metric: string; metricLabel: string }
> = {
  login: {
    eyebrow: "FORMA IDENTITY · SIGN IN",
    title: "回到你的极简工作台",
    subtitle: "统一账号接入算力监控、发布流转与 109 套零阴影组件资产，支持密码与一次性验证码登录。",
    metric: "99.98%",
    metricLabel: "身份网关月度可用性",
  },
  register: {
    eyebrow: "FORMA IDENTITY · SIGN UP",
    title: "30 秒开启零阴影设计体系",
    subtitle: "注册即可免费使用全套 Glacier & Mono 浅深双模式主题、团队协作与实时发布控制台。",
    metric: "2,400+",
    metricLabel: "设计与研发团队正在使用",
  },
  forgot: {
    eyebrow: "FORMA IDENTITY · RECOVERY",
    title: "安全重置你的访问凭证",
    subtitle: "通过三步邮箱验证码校验与强度检测，快速恢复账号访问并自动吊销旧会话令牌。",
    metric: "< 15s",
    metricLabel: "平均验证码送达耗时",
  },
  status: {
    eyebrow: "FORMA SYSTEM · STATUS PAGES",
    title: "清晰克制的异常与状态页",
    subtitle: "标准化的 404 未找到、403 权限不足与 503 维护中页面，让异常路径同样具备明确指引。",
    metric: "3 套",
    metricLabel: "标准系统状态模板",
  },
};

const STATUS_PAGES: Record<
  StatusPageKind,
  {
    code: string;
    tone: "neutral" | "warn" | "danger";
    badge: string;
    title: string;
    description: string;
    primaryCta: string;
    secondaryCta: string;
  }
> = {
  "404": {
    code: "404",
    tone: "neutral",
    badge: "PAGE NOT FOUND",
    title: "找不到你要访问的页面",
    description: "该链接可能已被移除、重命名或输入有误，请返回控制台首页或检查路径。",
    primaryCta: "返回控制台",
    secondaryCta: "查看组件画廊",
  },
  "403": {
    code: "403",
    tone: "danger",
    badge: "ACCESS DENIED",
    title: "当前账号暂无访问权限",
    description: "该资源仅对生产发布管理员开放，你可以切换账号登录或向团队管理员申请授权。",
    primaryCta: "切换账号登录",
    secondaryCta: "申请权限",
  },
  "503": {
    code: "503",
    tone: "warn",
    badge: "MAINTENANCE",
    title: "系统正在进行例行升级",
    description: "预计 15 分钟内恢复服务，当前运行中的算力节点与推理流量不受影响。",
    primaryCta: "刷新服务状态",
    secondaryCta: "返回总览",
  },
};

const RESET_STEPS = [
  { id: "email", title: "验证邮箱", subtitle: "发送 6 位安全码" },
  { id: "otp", title: "校验安全码", subtitle: "确认本人操作" },
  { id: "password", title: "设置新密码", subtitle: "更新登录凭证" },
];

export default function AuthDemo({
  onOpenAdmin,
  onOpenDashboard,
  onOpenGallery,
}: AuthDemoProps) {
  const { theme, toggleTheme, accent, setAccent } = useFormaTheme(
    "light",
    "glacier",
  );
  const { toasts, push, dismiss } = useFormaToast();

  const [view, setView] = useState<AuthView>("login");

  // Login state
  const [loginMethod, setLoginMethod] = useState<LoginMethod>("password");
  const [loginEmail, setLoginEmail] = useState("lin.mo@forma.dev");
  const [loginPassword, setLoginPassword] = useState("Forma2026!");
  const [loginOtp, setLoginOtp] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [loginError, setLoginError] = useState<string | undefined>();
  const [otpCooldown, setOtpCooldown] = useState(0);

  // Register state
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regTeamSize, setRegTeamSize] = useState("small");
  const [regAgreed, setRegAgreed] = useState(true);
  const [regError, setRegError] = useState<string | undefined>();

  // Forgot password state
  const [resetStep, setResetStep] = useState(0);
  const [resetEmail, setResetEmail] = useState("lin.mo@forma.dev");
  const [resetOtp, setResetOtp] = useState("");
  const [resetNewPwd, setResetNewPwd] = useState("");
  const [resetConfirmPwd, setResetConfirmPwd] = useState("");
  const [resetDone, setResetDone] = useState(false);
  const [resetError, setResetError] = useState<string | undefined>();

  // Status page state
  const [statusKind, setStatusKind] = useState<StatusPageKind>("404");

  useEffect(() => {
    if (otpCooldown <= 0) return;
    const timer = window.setInterval(() => {
      setOtpCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [otpCooldown]);

  const sendOtpCode = (targetEmail: string) => {
    if (!targetEmail.trim() || !targetEmail.includes("@")) {
      push({ tone: "warn", title: "请先输入有效的邮箱地址" });
      return false;
    }
    setOtpCooldown(60);
    push({
      tone: "accent",
      title: "6 位验证码已发送",
      description: `已发往 ${targetEmail}`,
    });
    return true;
  };

  const handleLoginSubmit = (e: FormEvent) => {
    e.preventDefault();
    setLoginError(undefined);
    if (!loginEmail.trim() || !loginEmail.includes("@")) {
      setLoginError("请输入有效的企业邮箱地址");
      return;
    }
    if (loginMethod === "password") {
      if (loginPassword.length < 6) {
        setLoginError("密码长度至少为 6 位");
        return;
      }
    } else if (loginOtp.length < 6) {
      setLoginError("请输入完整的 6 位验证码");
      return;
    }
    push({
      tone: "ok",
      title: "登录成功，欢迎回来",
      description: rememberMe ? "已保持 30 天免登录会话" : "当前为单次安全会话",
      actionLabel: onOpenDashboard ? "进入控制台" : undefined,
      onAction: onOpenDashboard,
    });
  };

  const handleRegisterSubmit = (e: FormEvent) => {
    e.preventDefault();
    setRegError(undefined);
    if (!regName.trim()) {
      setRegError("请填写你的姓名或昵称");
      return;
    }
    if (!regEmail.trim() || !regEmail.includes("@")) {
      setRegError("请输入有效的邮箱地址");
      return;
    }
    if (regPassword.length < 8) {
      setRegError("为了账号安全，密码至少需要 8 位字符");
      return;
    }
    if (!regAgreed) {
      setRegError("请先阅读并勾选服务条款与隐私协议");
      return;
    }
    push({
      tone: "ok",
      title: `账号创建成功，欢迎 ${regName.trim()}`,
      description: "已自动切换至登录页面",
    });
    setLoginEmail(regEmail.trim());
    setLoginPassword(regPassword);
    setView("login");
  };

  const handleResetStep1 = (e: FormEvent) => {
    e.preventDefault();
    setResetError(undefined);
    if (!sendOtpCode(resetEmail)) {
      setResetError("请输入有效的注册邮箱");
      return;
    }
    setResetStep(1);
  };

  const handleResetStep2 = (e: FormEvent) => {
    e.preventDefault();
    setResetError(undefined);
    if (resetOtp.length < 6) {
      setResetError("请输入完整的 6 位安全验证码");
      return;
    }
    push({ tone: "ok", title: "验证码校验通过" });
    setResetStep(2);
  };

  const handleResetStep3 = (e: FormEvent) => {
    e.preventDefault();
    setResetError(undefined);
    if (resetNewPwd.length < 8) {
      setResetError("新密码至少需要 8 位字符");
      return;
    }
    if (resetNewPwd !== resetConfirmPwd) {
      setResetError("两次输入的密码不一致");
      return;
    }
    setResetDone(true);
    push({
      tone: "ok",
      title: "密码已安全重置",
      description: "请使用新密码重新登录",
    });
  };

  const restartForgot = () => {
    setResetStep(0);
    setResetOtp("");
    setResetNewPwd("");
    setResetConfirmPwd("");
    setResetDone(false);
    setResetError(undefined);
  };

  const hero = HERO_COPY[view];
  const currentStatus = STATUS_PAGES[statusKind];

  return (
    <div className="min-h-screen bg-bg text-ink transition-colors duration-350 ease-atelier">
      <div className="mx-auto flex min-h-screen max-w-6xl flex-col px-4 py-4 sm:px-6">
        {/* Top sticky navigation pill */}
        <header className="sticky top-4 z-30 flex flex-wrap items-center justify-between gap-3 rounded-full border border-surface-3/65 bg-surface px-4 py-2 ring-[3px] ring-bg transition-colors duration-350 ease-atelier sm:px-5">
          <div className="flex items-center gap-2.5">
            <span className="grid h-7 w-7 place-items-center rounded-full bg-accent text-xs font-bold text-accent-fg">
              F
            </span>
            <span className="text-sm font-semibold tracking-tight">
              Forma Identity
            </span>
            <StatusBadge tone="neutral" className="hidden md:inline-flex">
              基础页面套件
            </StatusBadge>
          </div>

          <div className="forma-no-scrollbar order-3 w-full overflow-x-auto sm:order-2 sm:w-auto">
            <SegmentedControl<AuthView>
              ariaLabel="切换基础页面"
              size="sm"
              value={view}
              onChange={(next) => {
                setView(next);
                setLoginError(undefined);
                setRegError(undefined);
                setResetError(undefined);
              }}
              options={AUTH_VIEW_OPTIONS}
            />
          </div>

          <div className="order-2 flex items-center gap-2 sm:order-3">
            <div className="hidden lg:block">
              <SegmentedControl<FormaAccent>
                ariaLabel="切换色系"
                size="sm"
                value={accent}
                onChange={setAccent}
                options={[
                  { value: "glacier", label: "Glacier" },
                  { value: "mono", label: "Mono" },
                ]}
              />
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === "light" ? "切换深色模式" : "切换浅色模式"}
              className="cursor-pointer rounded-full bg-surface-2 px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:bg-surface-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              {theme === "light" ? "深色" : "浅色"}
            </button>

            {onOpenAdmin && (
              <button
                type="button"
                onClick={onOpenAdmin}
                className="cursor-pointer rounded-full bg-accent/12 px-3 py-1.5 text-xs font-semibold text-accent transition-colors hover:bg-accent hover:text-accent-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                通用后台
              </button>
            )}

            {onOpenDashboard && (
              <button
                type="button"
                onClick={onOpenDashboard}
                className="hidden cursor-pointer rounded-full bg-surface-2 px-3 py-1.5 text-xs font-semibold text-ink-2 transition-colors hover:bg-surface-3 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent md:inline-flex"
              >
                控制台
              </button>
            )}

            {onOpenGallery && (
              <button
                type="button"
                onClick={onOpenGallery}
                className="hidden cursor-pointer rounded-full bg-surface-2 px-3 py-1.5 text-xs font-semibold text-ink-2 transition-colors hover:bg-surface-3 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent md:inline-flex"
              >
                109 组件画廊
              </button>
            )}
          </div>
        </header>

        {/* Main centered split stage */}
        <main className="my-auto py-8">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-stretch">
            {/* Left architectural brand panel */}
            <aside className="relative order-2 flex flex-col justify-between gap-8 overflow-hidden rounded-card-xl bg-accent p-7 text-accent-fg transition-colors duration-350 ease-atelier sm:p-9 lg:order-1 lg:col-span-5">
              {/* Pure-flat concentric rings */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 overflow-hidden"
              >
                <span className="absolute -right-24 -bottom-24 h-80 w-80 rounded-full border-[26px] border-current/10" />
                <span className="absolute -top-20 -left-20 h-56 w-56 rounded-full border-[16px] border-current/8" />
              </div>

              <div key={view} className="forma-panel-in relative z-10 space-y-4">
                <span className="inline-flex items-center gap-2 rounded-full bg-accent-fg/14 px-3 py-1 font-mono text-[10px] font-semibold tracking-widest uppercase">
                  <span className="h-1.5 w-1.5 rounded-full bg-current" />
                  {hero.eyebrow}
                </span>

                <h1 className="text-2xl leading-tight font-semibold tracking-tight sm:text-3xl">
                  {hero.title}
                </h1>

                <p className="text-xs leading-relaxed opacity-85 sm:text-sm">
                  {hero.subtitle}
                </p>

                <div className="flex items-center justify-center rounded-[24px] bg-surface p-5">
                  <FormaIllustration
                    name={
                      view === "login"
                        ? "auth-vault"
                        : view === "register"
                          ? "identity-shield"
                          : view === "forgot"
                            ? "recovery-beacon"
                            : "status-radar"
                    }
                    size="md"
                  />
                </div>
              </div>

              <div className="relative z-10 space-y-5">
                <div className="rounded-[24px] bg-accent-fg/12 p-5">
                  <div className="text-3xl font-semibold tracking-tight tabular-nums">
                    {hero.metric}
                  </div>
                  <div className="mt-1 text-xs opacity-80">
                    {hero.metricLabel}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <SculptedAvatarStack items={TRUST_MEMBERS} size="sm" max={4} />
                  <span className="font-mono text-[11px] opacity-80">
                    0px Flat · 4 Themes
                  </span>
                </div>
              </div>
            </aside>

            {/* Right interactive auth / status card */}
            <section className="order-1 flex flex-col justify-between rounded-card-xl bg-surface p-7 transition-colors duration-350 ease-atelier sm:p-9 lg:order-2 lg:col-span-7">
              {view === "login" && (
                <form
                  key="form-login"
                  onSubmit={handleLoginSubmit}
                  className="forma-panel-in flex flex-1 flex-col justify-between gap-6"
                >
                  <div className="space-y-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <span className="font-mono text-[10px] tracking-widest text-ink-3 uppercase">
                          Account Sign In
                        </span>
                        <h2 className="mt-1 text-2xl font-semibold tracking-tight text-ink">
                          登录 Forma 账号
                        </h2>
                      </div>

                      <SegmentedControl<LoginMethod>
                        ariaLabel="登录方式"
                        size="sm"
                        value={loginMethod}
                        onChange={(m) => {
                          setLoginMethod(m);
                          setLoginError(undefined);
                        }}
                        options={[
                          { value: "password", label: "密码" },
                          { value: "otp", label: "验证码" },
                        ]}
                      />
                    </div>

                    <FlatInput
                      label="工作邮箱"
                      type="email"
                      placeholder="name@company.com"
                      value={loginEmail}
                      onChange={(e) => {
                        setLoginEmail(e.target.value);
                        if (loginError) setLoginError(undefined);
                      }}
                    />

                    {loginMethod === "password" ? (
                      <div className="space-y-2">
                        <FlatPasswordInput
                          label="登录密码"
                          value={loginPassword}
                          onChange={(val) => {
                            setLoginPassword(val);
                            if (loginError) setLoginError(undefined);
                          }}
                          showStrength={false}
                        />
                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                          <SculptedCheckbox
                            label="保持 30 天登录状态"
                            checked={rememberMe}
                            onChange={setRememberMe}
                          />
                          <button
                            type="button"
                            onClick={() => {
                              setResetEmail(loginEmail);
                              restartForgot();
                              setView("forgot");
                            }}
                            className="cursor-pointer text-xs font-semibold text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                          >
                            忘记密码？
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-ink">
                            6 位一次性验证码
                          </span>
                          <button
                            type="button"
                            disabled={otpCooldown > 0}
                            onClick={() => sendOtpCode(loginEmail)}
                            className="cursor-pointer rounded-full bg-surface-2 px-3 py-1 text-[11px] font-semibold text-ink transition-colors hover:bg-surface-3 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {otpCooldown > 0
                              ? `${otpCooldown}s 后重发`
                              : "发送验证码"}
                          </button>
                        </div>
                        <FlatOtpInput
                          length={6}
                          value={loginOtp}
                          onChange={(val) => {
                            setLoginOtp(val);
                            if (loginError) setLoginError(undefined);
                          }}
                          hint="输入邮箱收到的 6 位数字（演示任意 6 位即可）"
                        />
                      </div>
                    )}

                    {loginError && (
                      <div className="rounded-2xl bg-danger-soft px-4 py-2.5 text-xs font-medium text-danger">
                        {loginError}
                      </div>
                    )}
                  </div>

                  <div className="space-y-4">
                    <PillButton
                      type="submit"
                      variant="primary"
                      className="w-full justify-center"
                    >
                      立即登录
                    </PillButton>

                    <FlatDivider label="或使用第三方快速登录" dashed />

                    <div className="grid grid-cols-3 gap-2.5">
                      {[
                        { id: "github", label: "GitHub" },
                        { id: "sso", label: "企业 SSO" },
                        { id: "passkey", label: "Passkey" },
                      ].map((provider) => (
                        <button
                          key={provider.id}
                          type="button"
                          onClick={() =>
                            push({
                              tone: "accent",
                              title: `正在拉起 ${provider.label} 授权`,
                              description: "零密码安全通道已就绪",
                            })
                          }
                          className="h-10 cursor-pointer rounded-full bg-surface-2 text-xs font-semibold text-ink transition-colors hover:bg-surface-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                        >
                          {provider.label}
                        </button>
                      ))}
                    </div>

                    <p className="text-center text-xs text-ink-2">
                      还没有账号？{" "}
                      <button
                        type="button"
                        onClick={() => setView("register")}
                        className="cursor-pointer font-semibold text-accent hover:underline"
                      >
                        免费注册
                      </button>
                    </p>
                  </div>
                </form>
              )}

              {view === "register" && (
                <form
                  key="form-register"
                  onSubmit={handleRegisterSubmit}
                  className="forma-panel-in flex flex-1 flex-col justify-between gap-6"
                >
                  <div className="space-y-4">
                    <div>
                      <span className="font-mono text-[10px] tracking-widest text-ink-3 uppercase">
                        Create Account
                      </span>
                      <h2 className="mt-1 text-2xl font-semibold tracking-tight text-ink">
                        注册 Forma 新账号
                      </h2>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <FlatInput
                        label="姓名 / 昵称"
                        placeholder="例如：林默"
                        value={regName}
                        onChange={(e) => {
                          setRegName(e.target.value);
                          if (regError) setRegError(undefined);
                        }}
                      />
                      <FlatInput
                        label="工作邮箱"
                        type="email"
                        placeholder="name@company.com"
                        value={regEmail}
                        onChange={(e) => {
                          setRegEmail(e.target.value);
                          if (regError) setRegError(undefined);
                        }}
                      />
                    </div>

                    <FlatPasswordInput
                      label="设置密码"
                      value={regPassword}
                      onChange={(val) => {
                        setRegPassword(val);
                        if (regError) setRegError(undefined);
                      }}
                      placeholder="至少 8 位，建议混合大小写与数字"
                      showStrength
                    />

                    <FlatSelect
                      label="团队规模"
                      value={regTeamSize}
                      onChange={setRegTeamSize}
                      options={TEAM_SIZE_OPTIONS}
                    />

                    <SculptedCheckbox
                      label="我已阅读并同意《服务条款》与《数据隐私协议》"
                      checked={regAgreed}
                      onChange={(checked) => {
                        setRegAgreed(checked);
                        if (regError) setRegError(undefined);
                      }}
                    />

                    {regError && (
                      <div className="rounded-2xl bg-danger-soft px-4 py-2.5 text-xs font-medium text-danger">
                        {regError}
                      </div>
                    )}
                  </div>

                  <div className="space-y-4">
                    <PillButton
                      type="submit"
                      variant="primary"
                      className="w-full justify-center"
                    >
                      创建账号
                    </PillButton>

                    <p className="text-center text-xs text-ink-2">
                      已有 Forma 账号？{" "}
                      <button
                        type="button"
                        onClick={() => setView("login")}
                        className="cursor-pointer font-semibold text-accent hover:underline"
                      >
                        返回登录
                      </button>
                    </p>
                  </div>
                </form>
              )}

              {view === "forgot" && (
                <div
                  key="form-forgot"
                  className="forma-panel-in flex flex-1 flex-col justify-between gap-6"
                >
                  <div className="space-y-5">
                    <div>
                      <span className="font-mono text-[10px] tracking-widest text-ink-3 uppercase">
                        Password Recovery
                      </span>
                      <h2 className="mt-1 text-2xl font-semibold tracking-tight text-ink">
                        找回并重置密码
                      </h2>
                    </div>

                    <SculptedStepper
                      steps={RESET_STEPS}
                      activeIndex={resetDone ? 3 : resetStep}
                    />

                    {resetDone ? (
                      <div className="forma-panel-in flex flex-col items-center gap-4 rounded-[26px] bg-bg px-6 py-10 text-center">
                        <span className="grid h-14 w-14 place-items-center rounded-full bg-ok-soft text-ok">
                          <svg
                            width="24"
                            height="24"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                          >
                            <path
                              d="M20 6L9 17l-5-5"
                              className="forma-check-draw"
                            />
                          </svg>
                        </span>
                        <div>
                          <h3 className="text-lg font-semibold text-ink">
                            密码重置已完成
                          </h3>
                          <p className="mt-1 text-xs text-ink-2">
                            {resetEmail} 的新密码已生效，所有旧设备令牌已自动失效。
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                          <PillButton
                            variant="primary"
                            size="sm"
                            onClick={() => {
                              setLoginEmail(resetEmail);
                              setLoginPassword(resetNewPwd);
                              setView("login");
                            }}
                          >
                            使用新密码登录
                          </PillButton>
                          <PillButton
                            variant="secondary"
                            size="sm"
                            onClick={restartForgot}
                          >
                            重新演示流程
                          </PillButton>
                        </div>
                      </div>
                    ) : resetStep === 0 ? (
                      <form onSubmit={handleResetStep1} className="space-y-4">
                        <FlatInput
                          label="注册邮箱"
                          type="email"
                          placeholder="name@company.com"
                          value={resetEmail}
                          onChange={(e) => {
                            setResetEmail(e.target.value);
                            if (resetError) setResetError(undefined);
                          }}
                          hint="我们将向该邮箱发送一次性 6 位数字验证码"
                        />
                        {resetError && (
                          <div className="rounded-2xl bg-danger-soft px-4 py-2.5 text-xs font-medium text-danger">
                            {resetError}
                          </div>
                        )}
                        <PillButton
                          type="submit"
                          variant="primary"
                          className="w-full justify-center"
                        >
                          发送 6 位验证码
                        </PillButton>
                      </form>
                    ) : resetStep === 1 ? (
                      <form onSubmit={handleResetStep2} className="space-y-4">
                        <div className="flex items-center justify-between gap-2 text-xs text-ink-2">
                          <span>已发送至 {resetEmail}</span>
                          <button
                            type="button"
                            disabled={otpCooldown > 0}
                            onClick={() => sendOtpCode(resetEmail)}
                            className="cursor-pointer font-semibold text-accent disabled:opacity-50"
                          >
                            {otpCooldown > 0 ? `${otpCooldown}s 后重发` : "重新发送"}
                          </button>
                        </div>

                        <FlatOtpInput
                          length={6}
                          value={resetOtp}
                          onChange={(val) => {
                            setResetOtp(val);
                            if (resetError) setResetError(undefined);
                          }}
                          hint="演示环境输入任意 6 位数字即可进入下一步"
                        />

                        {resetError && (
                          <div className="rounded-2xl bg-danger-soft px-4 py-2.5 text-xs font-medium text-danger">
                            {resetError}
                          </div>
                        )}

                        <div className="flex items-center gap-2.5">
                          <PillButton
                            type="button"
                            variant="secondary"
                            onClick={() => setResetStep(0)}
                          >
                            上一步
                          </PillButton>
                          <PillButton
                            type="submit"
                            variant="primary"
                            className="flex-1 justify-center"
                          >
                            校验并继续
                          </PillButton>
                        </div>
                      </form>
                    ) : (
                      <form onSubmit={handleResetStep3} className="space-y-4">
                        <FlatPasswordInput
                          label="新密码"
                          value={resetNewPwd}
                          onChange={(val) => {
                            setResetNewPwd(val);
                            if (resetError) setResetError(undefined);
                          }}
                          placeholder="至少 8 位字符"
                          showStrength
                        />
                        <FlatPasswordInput
                          label="确认新密码"
                          value={resetConfirmPwd}
                          onChange={(val) => {
                            setResetConfirmPwd(val);
                            if (resetError) setResetError(undefined);
                          }}
                          placeholder="再次输入新密码"
                          showStrength={false}
                        />
                        {resetError && (
                          <div className="rounded-2xl bg-danger-soft px-4 py-2.5 text-xs font-medium text-danger">
                            {resetError}
                          </div>
                        )}
                        <div className="flex items-center gap-2.5">
                          <PillButton
                            type="button"
                            variant="secondary"
                            onClick={() => setResetStep(1)}
                          >
                            上一步
                          </PillButton>
                          <PillButton
                            type="submit"
                            variant="primary"
                            className="flex-1 justify-center"
                          >
                            确认重置密码
                          </PillButton>
                        </div>
                      </form>
                    )}
                  </div>

                  <p className="text-center text-xs text-ink-2">
                    想起密码了？{" "}
                    <button
                      type="button"
                      onClick={() => setView("login")}
                      className="cursor-pointer font-semibold text-accent hover:underline"
                    >
                      返回登录
                    </button>
                  </p>
                </div>
              )}

              {view === "status" && (
                <div
                  key="form-status"
                  className="forma-panel-in flex flex-1 flex-col justify-between gap-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <span className="font-mono text-[10px] tracking-widest text-ink-3 uppercase">
                        Error &amp; System States
                      </span>
                      <h2 className="mt-1 text-2xl font-semibold tracking-tight text-ink">
                        标准系统状态页
                      </h2>
                    </div>

                    <SegmentedControl<StatusPageKind>
                      ariaLabel="切换状态页类型"
                      size="sm"
                      value={statusKind}
                      onChange={setStatusKind}
                      options={[
                        { value: "404", label: "404" },
                        { value: "403", label: "403" },
                        { value: "503", label: "503" },
                      ]}
                    />
                  </div>

                  <div
                    key={statusKind}
                    className="forma-panel-in flex flex-1 flex-col items-center justify-center rounded-[26px] bg-bg px-6 py-8 text-center"
                  >
                    <FormaIllustration
                      name={
                        statusKind === "404"
                          ? "empty-box"
                          : statusKind === "403"
                            ? "identity-shield"
                            : "status-radar"
                      }
                      tone={
                        currentStatus.tone === "neutral"
                          ? "accent"
                          : currentStatus.tone
                      }
                      size="md"
                      className="mb-3"
                    />

                    <StatusBadge tone={currentStatus.tone} dot size="md">
                      {currentStatus.code} · {currentStatus.badge}
                    </StatusBadge>

                    <div className="mt-4 w-full max-w-md">
                      <SculptedEmptyState
                        title={currentStatus.title}
                        description={currentStatus.description}
                        action={
                          <div className="flex flex-wrap items-center justify-center gap-2">
                            <PillButton
                              variant="primary"
                              size="sm"
                              onClick={() => {
                                if (statusKind === "403") {
                                  setView("login");
                                } else if (onOpenDashboard) {
                                  onOpenDashboard();
                                } else {
                                  push({
                                    tone: "ok",
                                    title: "已刷新服务状态",
                                  });
                                }
                              }}
                            >
                              {currentStatus.primaryCta}
                            </PillButton>
                            <PillButton
                              variant="secondary"
                              size="sm"
                              onClick={() => {
                                if (statusKind === "404" && onOpenGallery) {
                                  onOpenGallery();
                                } else if (statusKind === "403") {
                                  push({
                                    tone: "accent",
                                    title: "已提交权限申请",
                                    description: "管理员将在 10 分钟内审核",
                                  });
                                } else if (onOpenDashboard) {
                                  onOpenDashboard();
                                }
                              }}
                            >
                              {currentStatus.secondaryCta}
                            </PillButton>
                          </div>
                        }
                      />
                    </div>
                  </div>
                </div>
              )}
            </section>
          </div>
        </main>
      </div>

      <FlatToastViewport toasts={toasts} onDismiss={dismiss} />
    </div>
  );
}
