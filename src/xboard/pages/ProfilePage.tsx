import { useEffect, useState } from "react";
import {
  FlatCard,
  FlatConfirmDialog,
  FlatCopyPill,
  FlatPasswordInput,
  PillButton,
  SculptedSwitch,
  SegmentedControl,
  StatusBadge,
  type FormaAccent,
  type FormaTheme,
} from "../../components/forma";
import { xboardApi } from "../api";
import { ProfileIdentityGlyph } from "../components/PageVisuals";
import { formatDateTime } from "../format";
import { LOCALE_OPTIONS, useI18n } from "../i18n";
import type {
  ActiveSessionItem,
  UserCommConfig,
  UserInfo,
  UserSubscribe,
} from "../types";

export interface ProfilePageProps {
  user: UserInfo | null;
  subscribe: UserSubscribe | null;
  commConfig: UserCommConfig | null;
  accent: FormaAccent;
  theme: FormaTheme;
  onSetAccent: (next: FormaAccent) => void;
  onSetTheme: (next: FormaTheme) => void;
  onRefreshCore: () => Promise<void>;
  onLogout: () => void;
  onNotify: (title: string, description?: string, tone?: "ok" | "danger" | "warn" | "accent") => void;
}

export function ProfilePage({
  user,
  subscribe,
  commConfig,
  accent,
  theme,
  onSetAccent,
  onSetTheme,
  onRefreshCore,
  onLogout: _onLogout,
  onNotify,
}: ProfilePageProps) {
  const { locale, setLocale, t } = useI18n();
  const [remindExpire, setRemindExpire] = useState(Boolean(user?.remind_expire));
  const [remindTraffic, setRemindTraffic] = useState(Boolean(user?.remind_traffic));
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [changingPwd, setChangingPwd] = useState(false);

  const [sessions, setSessions] = useState<ActiveSessionItem[]>([]);
  const [botUsername, setBotUsername] = useState<string | null>(null);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [creatingQuickUrl, setCreatingQuickUrl] = useState(false);

  const handleCopyQuickLogin = async () => {
    setCreatingQuickUrl(true);
    try {
      const url = await xboardApi.getQuickLoginUrl("dashboard");
      await navigator.clipboard?.writeText(url);
      onNotify(t("profile.quickLoginCopied"), t("profile.quickLoginDesc"), "ok");
    } catch (err) {
      onNotify(t("common.actionFailed"), err instanceof Error ? err.message : undefined, "danger");
    } finally {
      setCreatingQuickUrl(false);
    }
  };

  useEffect(() => {
    setRemindExpire(Boolean(user?.remind_expire));
    setRemindTraffic(Boolean(user?.remind_traffic));
  }, [user]);

  useEffect(() => {
    xboardApi
      .getActiveSessions()
      .then((res) => setSessions(Array.isArray(res) ? res : []))
      .catch(() => setSessions([]));

    if (commConfig?.is_telegram === 1) {
      xboardApi
        .getTelegramBotInfo()
        .then((res) => setBotUsername(res.username))
        .catch(() => setBotUsername(null));
    }
  }, [commConfig]);

  const handleToggleNotify = async (field: "remind_expire" | "remind_traffic", next: boolean) => {
    if (field === "remind_expire") setRemindExpire(next);
    else setRemindTraffic(next);

    try {
      await xboardApi.updateUser({ [field]: next ? 1 : 0 });
      await onRefreshCore();
      onNotify(t("profile.notifySaved"), undefined, "ok");
    } catch (err) {
      onNotify(t("profile.notifyFail"), err instanceof Error ? err.message : undefined, "danger");
    }
  };

  const handleChangePassword = async () => {
    if (!oldPassword || newPassword.length < 8) {
      onNotify(t("profile.pwdErrShort"), undefined, "warn");
      return;
    }
    if (newPassword !== confirmPassword) {
      onNotify(t("profile.pwdErrMismatch"), undefined, "warn");
      return;
    }
    setChangingPwd(true);
    try {
      await xboardApi.changePassword(oldPassword, newPassword);
      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
      onNotify(t("profile.pwdOk"), t("profile.pwdOkDesc"), "ok");
    } catch (err) {
      onNotify(t("profile.pwdFail"), err instanceof Error ? err.message : undefined, "danger");
    } finally {
      setChangingPwd(false);
    }
  };

  const handleRemoveSession = async (sessionId: number | string) => {
    try {
      await xboardApi.removeActiveSession(sessionId);
      setSessions((prev) => prev.filter((s) => s.id !== sessionId));
      onNotify(t("profile.revokeOk"), undefined, "ok");
    } catch (err) {
      onNotify(t("profile.revokeFail"), err instanceof Error ? err.message : undefined, "danger");
    }
  };

  const handleResetSecurity = async () => {
    setResetting(true);
    try {
      await xboardApi.resetSecurity();
      await onRefreshCore();
      setResetConfirmOpen(false);
      onNotify(t("profile.resetOk"), t("profile.resetOkDesc"), "ok");
    } catch (err) {
      onNotify(t("profile.resetFail"), err instanceof Error ? err.message : undefined, "danger");
    } finally {
      setResetting(false);
    }
  };

  return (
    <div className="grid min-w-0 gap-4">
      <div className="grid min-w-0 gap-6 lg:grid-cols-12">
        {/* Left column: Notifications + Appearance + Telegram */}
        <div className="min-w-0 space-y-6 lg:col-span-6">
          <FlatCard
            variant="surface"
            radius="lg"
            padding="md"
          >
            <div className="mb-4 flex items-center gap-3.5">
              <ProfileIdentityGlyph />
              <div className="min-w-0">
                <div className="text-sm font-semibold text-ink">{t("profile.accountInfoTitle")}</div>
                <div className="truncate font-mono text-xs text-ink-3">
                  {user?.email || "—"}
                </div>
              </div>
            </div>
            <div className="space-y-2.5 border-t border-surface-2 pt-3 text-xs">
              <div className="flex items-center justify-between gap-3">
                <span className="text-ink-3">{t("profile.registeredAt")}</span>
                <span className="font-mono text-ink-2">
                  {formatDateTime(user?.created_at)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-ink-3">{t("profile.lastLogin")}</span>
                <span className="font-mono text-ink-2">
                  {formatDateTime(user?.last_login_at)}
                </span>
              </div>
              {user?.discount ? (
                <div className="flex items-center justify-between gap-3 pt-1">
                  <span className="text-ink-3">{t("profile.discountLabel")}</span>
                  <StatusBadge tone="accent" size="sm">
                    -{user.discount}%
                  </StatusBadge>
                </div>
              ) : null}
            </div>
          </FlatCard>

          <FlatCard
            variant="surface"
            radius="lg"
            padding="md"
            title={t("profile.appearanceTitle")}
            description={t("profile.appearanceDesc")}
          >
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs font-medium text-ink-2">{t("profile.accentLabel")}</span>
                <SegmentedControl<FormaAccent>
                  ariaLabel={t("profile.accentLabel")}
                  value={accent}
                  onChange={onSetAccent}
                  options={[
                    { value: "glacier", label: "Glacier" },
                    { value: "mono", label: "Mono" },
                  ]}
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs font-medium text-ink-2">{t("profile.themeLabel")}</span>
                <SegmentedControl<FormaTheme>
                  ariaLabel={t("profile.themeLabel")}
                  value={theme}
                  onChange={onSetTheme}
                  options={[
                    { value: "light", label: t("common.lightMode") },
                    { value: "dark", label: t("common.darkMode") },
                  ]}
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs font-medium text-ink-2">{t("profile.languageLabel")}</span>
                <div className="flex flex-wrap gap-1.5" role="group" aria-label={t("profile.languageLabel")}>
                  {LOCALE_OPTIONS.map((opt) => {
                    const active = locale === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setLocale(opt.value)}
                        aria-pressed={active}
                        className={`forma-action cursor-pointer rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                          active
                            ? "bg-accent text-accent-fg"
                            : "bg-bg text-ink-2 hover:bg-surface-2 hover:text-ink"
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </FlatCard>

          <FlatCard
            variant="surface"
            radius="lg"
            padding="md"
            title={t("profile.notifyTitle")}
            description={t("profile.notifyDesc")}
          >
            <div className="space-y-4">
              <SculptedSwitch
                checked={remindExpire}
                onChange={(v) => handleToggleNotify("remind_expire", v)}
                label={t("profile.remindExpire")}
                description={t("profile.remindExpireDesc")}
              />
              <SculptedSwitch
                checked={remindTraffic}
                onChange={(v) => handleToggleNotify("remind_traffic", v)}
                label={t("profile.remindTraffic")}
                description={t("profile.remindTrafficDesc")}
              />
            </div>
          </FlatCard>

          {(commConfig?.is_telegram === 1 || Boolean(commConfig?.telegram_discuss_link)) && (
            <FlatCard
              variant="surface"
              radius="lg"
              padding="md"
              title={t("profile.tgTitle")}
              action={
                commConfig?.is_telegram === 1 ? (
                  <StatusBadge tone={user?.telegram_id ? "ok" : "neutral"} dot>
                    {user?.telegram_id ? t("profile.tgBound") : t("profile.tgUnbound")}
                  </StatusBadge>
                ) : undefined
              }
            >
              <div className="space-y-3 text-xs text-ink-2">
                {commConfig?.is_telegram === 1 && (
                  <>
                    <p>
                      {user?.telegram_id
                        ? t("profile.tgBoundDesc", { id: user.telegram_id })
                        : t("profile.tgUnboundDesc", { bot: botUsername || "bot" })}
                    </p>
                    {subscribe?.subscribe_url && (
                      <FlatCopyPill
                        value={`/bind ${subscribe.subscribe_url}`}
                        label={t("profile.bindCommand")}
                        copyText={t("common.copy")}
                        copiedText={t("common.copied")}
                        onCopied={() => onNotify(t("profile.tgCopyToast"), undefined, "ok")}
                        className="w-full justify-between"
                      />
                    )}
                  </>
                )}
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {commConfig?.is_telegram === 1 && botUsername && subscribe?.subscribe_url && (
                    <PillButton
                      size="sm"
                      variant="primary"
                      onClick={() => {
                        const cmd = `/bind ${subscribe.subscribe_url}`;
                        void navigator.clipboard?.writeText(cmd);
                        onNotify(t("profile.tgCopyToast"), t("profile.tgCopyToastDesc"), "ok");
                        window.open(
                          `https://t.me/${botUsername}?text=${encodeURIComponent(cmd)}`,
                          "_blank",
                          "noopener,noreferrer"
                        );
                      }}
                    >
                      {t("profile.tgOneClick")}
                    </PillButton>
                  )}
                  {commConfig?.telegram_discuss_link && (
                    <a
                      href={commConfig.telegram_discuss_link}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex h-8 items-center rounded-full bg-surface-2 px-3.5 text-xs font-medium text-ink transition-colors hover:bg-surface-3"
                    >
                      {t("profile.tgJoinGroup")}
                    </a>
                  )}
                </div>
              </div>
            </FlatCard>
          )}
        </div>

        {/* Right column: Password + Subscription Security + Active Sessions */}
        <div className="min-w-0 space-y-6 lg:col-span-6">
          <FlatCard
            variant="surface"
            radius="lg"
            padding="md"
            title={t("profile.pwdTitle")}
            description={t("profile.pwdDesc")}
          >
            <div className="space-y-3.5">
              <FlatPasswordInput
                label={t("profile.oldPwd")}
                value={oldPassword}
                onChange={setOldPassword}
                placeholder={t("profile.oldPwdPlaceholder")}
                showStrength={false}
              />
              <FlatPasswordInput
                label={t("profile.newPwd")}
                value={newPassword}
                onChange={setNewPassword}
                placeholder={t("profile.newPwdPlaceholder")}
                showStrength={newPassword.length > 0}
              />
              <FlatPasswordInput
                label={t("profile.confirmPwd")}
                value={confirmPassword}
                onChange={setConfirmPassword}
                placeholder={t("profile.confirmPwdPlaceholder")}
                showStrength={false}
              />
              <div className="pt-1">
                <PillButton
                  variant="primary"
                  loading={changingPwd}
                  onClick={handleChangePassword}
                >
                  {t("profile.updatePwdBtn")}
                </PillButton>
              </div>
            </div>
          </FlatCard>

          <FlatCard
            variant="surface"
            radius="lg"
            padding="md"
            title={t("profile.securityTitle")}
            description={t("profile.securityDesc")}
          >
            <div className="space-y-3">
              {user?.uuid || subscribe?.uuid ? (
                <FlatCopyPill
                  value={user?.uuid || subscribe?.uuid || ""}
                  label={t("profile.nodeUuid")}
                  copyText={t("common.copy")}
                  copiedText={t("common.copied")}
                  onCopied={() => onNotify(t("common.copied"), t("profile.nodeUuid"), "ok")}
                  className="w-full justify-between"
                />
              ) : (
                <div className="rounded-[16px] bg-bg p-3 text-xs">
                  <div className="text-ink-3">{t("profile.nodeUuid")}</div>
                  <div className="mt-1 font-mono text-ink">—</div>
                </div>
              )}
              <PillButton
                variant="secondary"
                size="sm"
                onClick={() => setResetConfirmOpen(true)}
              >
                {t("profile.resetSubBtn")}
              </PillButton>
            </div>
          </FlatCard>

          <FlatCard
            variant="surface"
            radius="lg"
            padding="md"
            title={t("profile.sessionsTitle")}
            action={
              <div className="flex items-center gap-2">
                <PillButton
                  size="sm"
                  variant="secondary"
                  loading={creatingQuickUrl}
                  onClick={handleCopyQuickLogin}
                >
                  {t("profile.quickLoginBtn")}
                </PillButton>
                <StatusBadge tone="neutral">
                  {t("common.devicesUnit", { count: sessions.length })}
                </StatusBadge>
              </div>
            }
          >
            <div className="space-y-2.5">
              {sessions.map((s) => (
                <div
                  key={String(s.id)}
                  className="flex items-center justify-between gap-3 rounded-[16px] bg-bg p-3"
                >
                  <div className="min-w-0">
                    <div className="truncate text-xs font-semibold text-ink">{s.name}</div>
                    <div className="font-mono text-[11px] text-ink-3">
                      {formatDateTime(s.last_used_at || s.created_at)}
                    </div>
                  </div>
                  <PillButton
                    size="sm"
                    variant="ghost"
                    onClick={() => handleRemoveSession(s.id)}
                  >
                    {t("profile.revoke")}
                  </PillButton>
                </div>
              ))}
              {sessions.length === 0 && (
                <div className="py-4 text-center text-xs text-ink-3">
                  {t("profile.noSessions")}
                </div>
              )}
            </div>
          </FlatCard>
        </div>
      </div>

      <FlatConfirmDialog
        open={resetConfirmOpen}
        onClose={() => setResetConfirmOpen(false)}
        onConfirm={handleResetSecurity}
        loading={resetting}
        tone="danger"
        title={t("profile.resetConfirmTitle")}
        description={t("profile.resetConfirmDesc")}
        confirmLabel={t("profile.resetConfirmBtn")}
        cancelLabel={t("common.cancel")}
      />
    </div>
  );
}
