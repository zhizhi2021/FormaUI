import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  FlatCard,
  FlatInput,
  FlatPasswordInput,
  FlatSelect,
  FormaHeading,
  FormaIllustration,
  PillButton,
  SegmentedControl,
  StatusBadge,
  type FormaAccent,
  type FormaTheme,
} from "../../components/forma";
import { XboardApiError, isDemoMode, setDemoMode, xboardApi } from "../api";
import { CaptchaWidget, type CaptchaWidgetHandle } from "../components/CaptchaWidget";
import { LanguageSwitcher } from "../components/LanguageSwitcher";
import { IconMoon, IconSun } from "../components/XboardIcons";
import { useI18n } from "../i18n";
import type { CaptchaPayload, GuestConfig } from "../types";

type AuthMode = "login" | "register" | "forget" | "maillink";

export interface AuthPageProps {
  siteName: string;
  siteDescription: string;
  logo?: string | null;
  guestConfig: GuestConfig;
  accent: FormaAccent;
  theme: FormaTheme;
  initialMode?: AuthMode;
  onSetAccent: (next: FormaAccent) => void;
  onToggleTheme: () => void;
  onBackHome?: () => void;
  onAuthenticated: (redirectPage?: string) => void;
  onNotify: (title: string, description?: string, tone?: "ok" | "danger" | "warn" | "accent") => void;
}

export function AuthPage({
  siteName,
  siteDescription,
  logo,
  guestConfig,
  theme,
  initialMode = "login",
  onToggleTheme,
  onBackHome,
  onAuthenticated,
  onNotify,
}: AuthPageProps) {
  const { locale, t } = useI18n();
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [emailPrefix, setEmailPrefix] = useState("");
  const [emailSuffix, setEmailSuffix] = useState(
    Array.isArray(guestConfig.email_whitelist_suffix) &&
      guestConfig.email_whitelist_suffix.length > 0
      ? guestConfig.email_whitelist_suffix[0]
      : ""
  );
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [emailCode, setEmailCode] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [countdown, setCountdown] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [sendingCode, setSendingCode] = useState(false);
  const [mailLinkSent, setMailLinkSent] = useState(false);
  const [captchaPayload, setCaptchaPayload] = useState<CaptchaPayload>({});
  const [captchaResetKey, setCaptchaResetKey] = useState(0);
  const captchaRef = useRef<CaptchaWidgetHandle | null>(null);

  const isCaptchaEnabled =
    guestConfig.is_captcha === 1 || guestConfig.is_recaptcha === 1;
  const captchaType = guestConfig.captcha_type || "recaptcha";

  const hasWhitelist =
    Array.isArray(guestConfig.email_whitelist_suffix) &&
    guestConfig.email_whitelist_suffix.length > 0;

  useEffect(() => {
    if (
      Array.isArray(guestConfig.email_whitelist_suffix) &&
      guestConfig.email_whitelist_suffix.length > 0 &&
      !emailSuffix
    ) {
      setEmailSuffix(guestConfig.email_whitelist_suffix[0]);
    }
  }, [guestConfig.email_whitelist_suffix, emailSuffix]);

  useEffect(() => {
    const hashQuery = window.location.hash.split("?")[1] ?? "";
    const params = new URLSearchParams(hashQuery || window.location.search);
    const code = params.get("code");
    if (code) {
      setInviteCode(code);
      setMode("register");
      void xboardApi.trackInvitePv(code);
    }
    const verify = params.get("verify");
    const redirect = params.get("redirect") || undefined;
    if (verify) {
      setSubmitting(true);
      xboardApi
        .token2Login(verify)
        .then(() => {
          onNotify(t("auth.toastQuickLoginOk"), t("auth.loginTitle"), "ok");
          onAuthenticated(redirect);
        })
        .catch((err: Error) => {
          onNotify(t("auth.toastQuickLoginFail"), err.message || t("auth.toastQuickLoginInvalid"), "danger");
        })
        .finally(() => setSubmitting(false));
    }
  }, [onAuthenticated, onNotify, t]);

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = window.setInterval(() => {
      setCountdown((c) => (c <= 1 ? 0 : c - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [countdown]);

  const resolvedEmail = hasWhitelist
    ? `${emailPrefix.trim()}@${emailSuffix}`
    : emailPrefix.trim();

  const resolveCaptcha = async (
    action: string,
    required: boolean
  ): Promise<CaptchaPayload | null> => {
    if (!isCaptchaEnabled) return {};
    if (captchaType === "recaptcha-v3") {
      try {
        return (await captchaRef.current?.execute(action)) ?? {};
      } catch {
        if (required) {
          onNotify(t("auth.captchaFailed"), undefined, "danger");
          return null;
        }
        return {};
      }
    }
    const hasToken = Boolean(
      captchaPayload.turnstile_token ||
        captchaPayload.recaptcha_data ||
        captchaPayload.recaptcha_v3_token
    );
    if (required && !hasToken) {
      onNotify(t("auth.captchaNeed"), undefined, "warn");
      return null;
    }
    return captchaPayload;
  };

  const resetCaptcha = () => {
    if (!isCaptchaEnabled) return;
    setCaptchaPayload({});
    captchaRef.current?.reset();
    setCaptchaResetKey((k) => k + 1);
  };

  const handleSendCode = async () => {
    if (!resolvedEmail || !resolvedEmail.includes("@")) {
      onNotify(t("auth.errNeedEmailFirst"), undefined, "danger");
      return;
    }
    const captcha = await resolveCaptcha("send_email_verify", true);
    if (captcha === null) return;

    setSendingCode(true);
    try {
      await xboardApi.sendEmailVerify(resolvedEmail, captcha);
      setCountdown(60);
      resetCaptcha();
      onNotify(t("auth.toastCodeSent"), t("auth.toastCodeSentDesc", { email: resolvedEmail }), "ok");
    } catch (err) {
      onNotify(t("auth.errSendCode"), err instanceof Error ? err.message : undefined, "danger");
      resetCaptcha();
    } finally {
      setSendingCode(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!resolvedEmail || !resolvedEmail.includes("@")) {
      onNotify(t("auth.errInvalidEmail"), undefined, "danger");
      return;
    }

    if (mode === "maillink") {
      const captcha = await resolveCaptcha("maillink", isCaptchaEnabled);
      if (captcha === null) return;
      setSubmitting(true);
      try {
        await xboardApi.loginWithMailLink(resolvedEmail, "dashboard", captcha);
        setMailLinkSent(true);
        resetCaptcha();
        onNotify(t("auth.toastMailLinkSent"), t("auth.toastMailLinkSentDesc"), "ok");
      } catch (err) {
        const msg =
          err instanceof XboardApiError && err.status === 404
            ? t("auth.mailLinkDisabled")
            : err instanceof Error
            ? err.message
            : undefined;
        onNotify(t("common.actionFailed"), msg, "danger");
        resetCaptcha();
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (password.length < 8) {
      onNotify(t("auth.errShortPwd"), undefined, "danger");
      return;
    }

    if ((mode === "register" || mode === "forget") && password !== confirmPassword) {
      onNotify(t("auth.errPwdMismatch"), undefined, "danger");
      return;
    }

    if (
      (mode === "forget" || (mode === "register" && guestConfig.is_email_verify === 1)) &&
      !/^\d{6}$/.test(emailCode.trim())
    ) {
      onNotify(t("auth.errEmailCode"), undefined, "warn");
      return;
    }

    if (mode === "register" && guestConfig.is_invite_force === 1 && !inviteCode.trim()) {
      onNotify(t("auth.errNeedInviteTitle"), t("auth.errNeedInviteDesc"), "danger");
      return;
    }

    const captcha = await resolveCaptcha(mode, isCaptchaEnabled);
    if (captcha === null) return;

    setSubmitting(true);
    try {
      if (mode === "login") {
        await xboardApi.login(resolvedEmail, password, captcha);
        onNotify(t("auth.toastLoginOk"), t("auth.toastWelcomeBack", { site: siteName }), "ok");
        onAuthenticated();
      } else if (mode === "register") {
        await xboardApi.register({
          email: resolvedEmail,
          password,
          invite_code: inviteCode.trim() || undefined,
          email_code: guestConfig.is_email_verify === 1 ? emailCode.trim() : undefined,
          ...captcha,
        });
        onNotify(t("auth.toastRegisterOk"), t("auth.toastAutoLogin"), "ok");
        onAuthenticated();
      } else if (mode === "forget") {
        await xboardApi.forgetPassword({
          email: resolvedEmail,
          email_code: emailCode.trim(),
          password,
          ...captcha,
        });
        onNotify(t("auth.toastResetOk"), t("auth.toastResetDesc"), "ok");
        resetCaptcha();
        setMode("login");
        setPassword("");
        setConfirmPassword("");
      }
    } catch (err) {
      onNotify(t("common.actionFailed"), err instanceof Error ? err.message : t("common.tryLater"), "danger");
      resetCaptcha();
    } finally {
      setSubmitting(false);
    }
  };

  const enterDemo = async () => {
    setDemoMode(true);
    await xboardApi.login("alex@forma.network", "demo123456");
    onNotify(t("auth.toastDemoTitle"), t("auth.toastDemoDesc"), "accent");
    onAuthenticated();
  };

  return (
    <div className="min-h-dvh overflow-x-clip bg-bg text-ink">
      <div className="mx-auto max-w-[1440px] px-3 py-3 sm:px-6 sm:py-5 xl:px-8">
        {/* Signature Forma floating capsule header — exact same geometry as LandingPage & Dashboard */}
        <header className="sticky top-3 z-30 flex items-center gap-1.5 rounded-full border border-surface-3/65 bg-surface p-1.5 pr-2 ring-[3px] ring-bg sm:gap-2 sm:p-2">
          <button
            type="button"
            onClick={onBackHome}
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
            <span className="truncate text-sm font-bold tracking-tight sm:text-base">
              {siteName}
            </span>
            <span className="hidden h-4 w-px bg-surface-3 sm:block" />
            <span className="hidden text-sm font-semibold text-ink-2 sm:inline">
              {t("auth.headerTag")}
            </span>
          </div>

          <LanguageSwitcher align="right" />

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === "dark" ? t("common.switchToLight") : t("common.switchToDark")}
            className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-full text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink sm:size-9"
          >
            {theme === "dark" ? <IconSun /> : <IconMoon />}
          </button>

          {onBackHome && (
            <PillButton size="sm" variant="secondary" className="shrink-0" onClick={onBackHome}>
              {t("common.backHome")}
            </PillButton>
          )}

          {isDemoMode() && (
            <PillButton size="sm" variant="primary" className="shrink-0" onClick={enterDemo}>
              {t("common.enterDemo")}
            </PillButton>
          )}
        </header>

        <main className="mx-auto mt-6 grid max-w-5xl items-start gap-8 pb-16 sm:mt-8 lg:mt-14 lg:grid-cols-12">
          {/* Left brand showcase: hidden on mobile/tablet so login card sits immediately at top */}
          <section className="hidden space-y-5 lg:sticky lg:top-24 lg:col-span-6 lg:block">
            <p className="font-mono text-[10px] tracking-widest text-ink-3 uppercase">
              {siteName} · EDGE NETWORK
            </p>
            <FormaHeading level="h1" className="text-balance">
              {siteName}
            </FormaHeading>

            <FlatCard variant="surface" radius="xl" padding="md">
              <div className="flex flex-col items-center gap-5 sm:flex-row sm:text-left">
                <div className="w-32 shrink-0">
                  <FormaIllustration name="auth-vault" />
                </div>
                <div className="min-w-0 space-y-2.5">
                  <div className="text-sm font-semibold text-ink">
                    {t("auth.brandHeadline")}
                  </div>
                  <p className="text-xs leading-relaxed text-ink-2">
                    {locale === "zh-CN" && siteDescription
                      ? siteDescription
                      : t("landing.defaultTagline")}
                  </p>
                  <div className="flex flex-wrap justify-center gap-1.5 pt-1 sm:justify-start">
                    <StatusBadge tone="neutral">{t("auth.tagLine")}</StatusBadge>
                    <StatusBadge tone="neutral">{t("auth.tagSub")}</StatusBadge>
                    <StatusBadge tone="neutral">{t("auth.tagStats")}</StatusBadge>
                  </div>
                </div>
              </div>
            </FlatCard>
          </section>

          {/* Right auth card */}
          <section className="mx-auto w-full max-w-md lg:col-span-6">
            <FlatCard
              variant="surface"
              radius="xl"
              padding="lg"
            >
              {mode === "login" || mode === "register" ? (
                <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold tracking-tight text-ink">
                      {mode === "login" ? t("auth.loginTitle") : t("auth.registerTitle")}
                    </h2>
                    <p className="mt-0.5 text-xs text-ink-3">
                      {mode === "login" ? t("auth.loginSub") : t("auth.registerSub")}
                    </p>
                  </div>
                  <SegmentedControl<"login" | "register">
                    ariaLabel={t("auth.headerTag")}
                    size="sm"
                    value={mode}
                    onChange={(next) => {
                      setMode(next);
                      setMailLinkSent(false);
                    }}
                    options={[
                      { value: "login", label: t("auth.tabLogin") },
                      { value: "register", label: t("auth.tabRegister") },
                    ]}
                  />
                </div>
              ) : (
                <div className="mb-6 flex items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold tracking-tight text-ink">
                      {mode === "forget" ? t("auth.forgetTitle") : t("auth.maillinkTitle")}
                    </h2>
                    <p className="mt-0.5 text-xs text-ink-3">
                      {mode === "forget" ? t("auth.forgetSub") : t("auth.maillinkSub")}
                    </p>
                  </div>
                  <PillButton
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      setMode("login");
                      setMailLinkSent(false);
                    }}
                  >
                    {t("auth.backToLogin")}
                  </PillButton>
                </div>
              )}

              <div key={mode} className="forma-panel-in">
                {mode === "maillink" && mailLinkSent ? (
                <div className="space-y-4 py-4 text-center">
                  <StatusBadge tone="ok" dot>
                    {t("auth.mailLinkSentBadge")}
                  </StatusBadge>
                  <p className="text-sm text-ink-2">
                    {t("auth.mailLinkSentDesc", { email: resolvedEmail })}
                  </p>
                  <PillButton
                    variant="ghost"
                    onClick={() => {
                      setMailLinkSent(false);
                      setMode("login");
                    }}
                  >
                    {t("auth.backToPasswordLogin")}
                  </PillButton>
                </div>
              ) : (
                <form className="space-y-4" onSubmit={handleSubmit} noValidate>
                  {hasWhitelist ? (
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-5">
                      <div className="sm:col-span-3">
                        <FlatInput
                          label={t("auth.emailPrefix")}
                          name="email_prefix"
                          value={emailPrefix}
                          onChange={(e) => setEmailPrefix(e.target.value)}
                          placeholder="yourname"
                          autoComplete="username"
                          autoCorrect="off"
                          autoCapitalize="none"
                          spellCheck={false}
                          required
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <FlatSelect
                          label={t("auth.emailSuffix")}
                          value={emailSuffix}
                          onChange={setEmailSuffix}
                          options={(guestConfig.email_whitelist_suffix as string[]).map(
                            (s) => ({ value: s, label: `@${s}` })
                          )}
                        />
                      </div>
                    </div>
                  ) : (
                    <FlatInput
                      label={t("auth.emailLabel")}
                      name="email"
                      type="email"
                      value={emailPrefix}
                      onChange={(e) => setEmailPrefix(e.target.value)}
                      placeholder="name@example.com"
                      autoComplete="email"
                      autoCorrect="off"
                      autoCapitalize="none"
                      spellCheck={false}
                      required
                    />
                  )}

                  {((mode === "register" && guestConfig.is_email_verify === 1) ||
                    mode === "forget") && (
                    <div className="flex items-end gap-2">
                      <div className="flex-1">
                        <FlatInput
                          label={t("auth.emailCode")}
                          name="email_code"
                          inputMode="numeric"
                          autoComplete="one-time-code"
                          value={emailCode}
                          onChange={(e) => setEmailCode(e.target.value)}
                          placeholder={t("auth.emailCodePlaceholder")}
                          required
                        />
                      </div>
                      <PillButton
                        type="button"
                        variant="secondary"
                        size="md"
                        disabled={countdown > 0 || sendingCode}
                        loading={sendingCode}
                        onClick={handleSendCode}
                      >
                        {countdown > 0 ? `${countdown}s` : t("auth.sendCode")}
                      </PillButton>
                    </div>
                  )}

                  {mode !== "maillink" && (
                    <FlatPasswordInput
                      label={mode === "forget" ? t("auth.newPassword") : t("auth.password")}
                      value={password}
                      onChange={setPassword}
                      placeholder={t("auth.passwordPlaceholder")}
                      showStrength={
                        (mode === "register" || mode === "forget") &&
                        password.length > 0
                      }
                    />
                  )}

                  {(mode === "register" || mode === "forget") && (
                    <FlatPasswordInput
                      label={t("auth.confirmPassword")}
                      value={confirmPassword}
                      onChange={setConfirmPassword}
                      placeholder={t("auth.confirmPlaceholder")}
                      showStrength={false}
                    />
                  )}

                  {mode === "register" && (
                    <FlatInput
                      label={
                        guestConfig.is_invite_force === 1
                          ? t("auth.inviteRequired")
                          : t("auth.inviteOptional")
                      }
                      name="invite_code"
                      value={inviteCode}
                      onChange={(e) => setInviteCode(e.target.value)}
                      placeholder={t("auth.invitePlaceholder")}
                      autoCorrect="off"
                      autoCapitalize="none"
                      spellCheck={false}
                      required={guestConfig.is_invite_force === 1}
                    />
                  )}

                  {isCaptchaEnabled && (
                    <CaptchaWidget
                      ref={captchaRef}
                      guestConfig={guestConfig}
                      theme={theme}
                      resetKey={captchaResetKey}
                      onChange={setCaptchaPayload}
                    />
                  )}

                  <div className="pt-2">
                    <PillButton
                      type="submit"
                      variant="primary"
                      size="md"
                      loading={submitting}
                      className="w-full justify-center"
                    >
                      {mode === "login"
                        ? t("auth.submitLogin")
                        : mode === "register"
                        ? t("auth.submitRegister")
                        : mode === "forget"
                        ? t("auth.submitForget")
                        : t("auth.submitMailLink")}
                    </PillButton>
                  </div>

                  {mode === "login" && (
                    <div className="flex items-center justify-between gap-2 pt-1 text-xs">
                      <button
                        type="button"
                        onClick={() => {
                          setMode("forget");
                        }}
                        className="cursor-pointer rounded-full px-2 py-1 text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink"
                      >
                        {t("auth.forgotLink")}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMode("maillink");
                          setMailLinkSent(false);
                        }}
                        className="cursor-pointer rounded-full px-2 py-1 text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink"
                      >
                        {t("auth.mailLinkBtn")}
                      </button>
                    </div>
                  )}

                  {guestConfig.tos_url && mode === "register" && (
                    <p className="text-center text-xs text-ink-3">
                      {t("auth.tosAgree")}{" "}
                      <a
                        href={guestConfig.tos_url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-ink-2 underline underline-offset-2 hover:text-ink"
                      >
                        {t("auth.tosLink")}
                      </a>
                    </p>
                  )}

                  {isDemoMode() && (
                    <div className="pt-2">
                      <PillButton
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={enterDemo}
                        className="w-full justify-center"
                      >
                        {t("auth.demoOneClick")}
                      </PillButton>
                    </div>
                  )}
                </form>
              )}
              </div>
            </FlatCard>
          </section>
        </main>
      </div>
    </div>
  );
}
