import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { useI18n } from "../i18n";
import type { CaptchaPayload, GuestConfig } from "../types";

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement,
        opts: {
          sitekey: string;
          callback: (token: string) => void;
          "expired-callback"?: () => void;
          "error-callback"?: () => void;
          "timeout-callback"?: () => void;
          theme?: "light" | "dark" | "auto";
          language?: string;
          size?: "normal" | "flexible" | "compact";
        }
      ) => string;
      reset: (widgetId?: string) => void;
      remove: (widgetId?: string) => void;
    };
    grecaptcha?: {
      ready: (cb: () => void) => void;
      render: (
        container: HTMLElement,
        opts: {
          sitekey: string;
          callback: (token: string) => void;
          "expired-callback"?: () => void;
          "error-callback"?: () => void;
          theme?: "light" | "dark";
        }
      ) => number;
      execute: (siteKey: string, opts: { action: string }) => Promise<string>;
      reset: (widgetId?: number) => void;
    };
  }
}

export interface CaptchaWidgetHandle {
  execute: (action?: string) => Promise<CaptchaPayload>;
  reset: () => void;
}

function loadScriptOnce(id: string, src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const existing = document.getElementById(id) as HTMLScriptElement | null;
    if (existing) {
      if (existing.dataset.loaded === "1") {
        resolve();
        return;
      }
      if (existing.dataset.failed === "1") {
        existing.remove();
      } else {
        existing.addEventListener("load", () => resolve(), { once: true });
        existing.addEventListener(
          "error",
          () => reject(new Error("Captcha script load failed")),
          { once: true }
        );
        return;
      }
    }
    const script = document.createElement("script");
    script.id = id;
    script.src = src;
    script.async = true;
    script.defer = true;
    script.onload = () => {
      script.dataset.loaded = "1";
      resolve();
    };
    script.onerror = () => {
      script.dataset.failed = "1";
      reject(new Error("Captcha script load failed"));
    };
    document.head.appendChild(script);
  });
}

function mapTurnstileLanguage(locale: string): string {
  switch (locale) {
    case "zh-CN":
      return "zh-cn";
    case "zh-TW":
      return "zh-tw";
    case "ru-RU":
      return "ru";
    default:
      return "en";
  }
}

export interface CaptchaWidgetProps {
  guestConfig: GuestConfig;
  theme: "light" | "dark";
  resetKey?: number;
  onChange: (payload: CaptchaPayload) => void;
}

export const CaptchaWidget = forwardRef<CaptchaWidgetHandle, CaptchaWidgetProps>(
  function CaptchaWidget({ guestConfig, theme, resetKey = 0, onChange }, ref) {
    const { locale, t } = useI18n();
    const containerRef = useRef<HTMLDivElement | null>(null);
    const widgetIdRef = useRef<string | number | null>(null);
    const latestPayloadRef = useRef<CaptchaPayload>({});
    const onChangeRef = useRef(onChange);
    onChangeRef.current = onChange;

    const [status, setStatus] = useState<"idle" | "loading" | "ready" | "error">("idle");
    const [retryTick, setRetryTick] = useState(0);

    const enabled = guestConfig.is_captcha === 1 || guestConfig.is_recaptcha === 1;
    const type = guestConfig.captcha_type || "recaptcha";

    const updatePayload = (next: CaptchaPayload) => {
      latestPayloadRef.current = next;
      onChangeRef.current(next);
    };

    useImperativeHandle(
      ref,
      () => ({
        async execute(action = "submit"): Promise<CaptchaPayload> {
          if (!enabled) return {};
          if (type === "recaptcha-v3" && guestConfig.recaptcha_v3_site_key) {
            await loadScriptOnce(
              "xboard-recaptcha-v3-js",
              `https://www.google.com/recaptcha/api.js?render=${encodeURIComponent(
                guestConfig.recaptcha_v3_site_key
              )}`
            );
            return new Promise<CaptchaPayload>((resolve, reject) => {
              if (!window.grecaptcha || !guestConfig.recaptcha_v3_site_key) {
                reject(new Error(t("auth.captchaFailed")));
                return;
              }
              window.grecaptcha.ready(() => {
                if (!window.grecaptcha || !guestConfig.recaptcha_v3_site_key) {
                  reject(new Error(t("auth.captchaFailed")));
                  return;
                }
                window.grecaptcha
                  .execute(guestConfig.recaptcha_v3_site_key, { action })
                  .then((token) => {
                    const payload = { recaptcha_v3_token: token };
                    updatePayload(payload);
                    resolve(payload);
                  })
                  .catch((err) => reject(err));
              });
            });
          }
          return latestPayloadRef.current;
        },
        reset() {
          updatePayload({});
          if (type === "turnstile" && typeof widgetIdRef.current === "string" && window.turnstile) {
            try {
              window.turnstile.reset(widgetIdRef.current);
            } catch {
              setRetryTick((n) => n + 1);
            }
          } else if (type === "recaptcha" && typeof widgetIdRef.current === "number" && window.grecaptcha) {
            try {
              window.grecaptcha.reset(widgetIdRef.current);
            } catch {
              setRetryTick((n) => n + 1);
            }
          }
        },
      }),
      [enabled, type, guestConfig.recaptcha_v3_site_key, t]
    );

    useEffect(() => {
      if (!enabled) {
        updatePayload({});
        return;
      }
      let cancelled = false;
      updatePayload({});
      setStatus("loading");

      const mount = async () => {
        if (type === "turnstile") {
          if (!guestConfig.turnstile_site_key) {
            setStatus("error");
            return;
          }
          await loadScriptOnce(
            "xboard-turnstile-js",
            "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
          );
          if (cancelled || !containerRef.current || !window.turnstile) return;
          containerRef.current.innerHTML = "";
          widgetIdRef.current = window.turnstile.render(containerRef.current, {
            sitekey: guestConfig.turnstile_site_key,
            theme,
            language: mapTurnstileLanguage(locale),
            size: "flexible",
            callback: (token) => {
              if (!cancelled) updatePayload({ turnstile_token: token });
            },
            "expired-callback": () => {
              if (!cancelled) updatePayload({});
            },
            "timeout-callback": () => {
              if (!cancelled) updatePayload({});
            },
            "error-callback": () => {
              if (!cancelled) {
                updatePayload({});
                setStatus("error");
              }
            },
          });
          if (!cancelled) setStatus("ready");
        } else if (type === "recaptcha-v3") {
          if (!guestConfig.recaptcha_v3_site_key) {
            setStatus("error");
            return;
          }
          await loadScriptOnce(
            "xboard-recaptcha-v3-js",
            `https://www.google.com/recaptcha/api.js?render=${encodeURIComponent(
              guestConfig.recaptcha_v3_site_key
            )}`
          );
          if (cancelled || !window.grecaptcha) return;
          window.grecaptcha.ready(() => {
            if (!cancelled) setStatus("ready");
          });
        } else {
          if (!guestConfig.recaptcha_site_key) {
            setStatus("error");
            return;
          }
          await loadScriptOnce(
            "xboard-recaptcha-v2-js",
            "https://www.google.com/recaptcha/api.js?render=explicit"
          );
          if (cancelled || !containerRef.current || !window.grecaptcha) return;
          window.grecaptcha.ready(() => {
            if (cancelled || !containerRef.current || !window.grecaptcha || !guestConfig.recaptcha_site_key) {
              return;
            }
            containerRef.current.innerHTML = "";
            widgetIdRef.current = window.grecaptcha.render(containerRef.current, {
              sitekey: guestConfig.recaptcha_site_key,
              theme,
              callback: (token) => {
                if (!cancelled) updatePayload({ recaptcha_data: token });
              },
              "expired-callback": () => {
                if (!cancelled) updatePayload({});
              },
              "error-callback": () => {
                if (!cancelled) {
                  updatePayload({});
                  setStatus("error");
                }
              },
            });
            setStatus("ready");
          });
        }
      };

      mount().catch(() => {
        if (!cancelled) setStatus("error");
      });

      return () => {
        cancelled = true;
        if (type === "turnstile" && typeof widgetIdRef.current === "string" && window.turnstile) {
          try {
            window.turnstile.remove(widgetIdRef.current);
          } catch {
            // ignore cleanup error
          }
        }
        widgetIdRef.current = null;
      };
    }, [
      enabled,
      type,
      theme,
      locale,
      resetKey,
      retryTick,
      guestConfig.turnstile_site_key,
      guestConfig.recaptcha_site_key,
      guestConfig.recaptcha_v3_site_key,
    ]);

    if (!enabled) return null;

    if (type === "recaptcha-v3") {
      return (
        <div className="flex items-center justify-between gap-2 rounded-[16px] bg-bg px-3.5 py-2.5 text-[11px] text-ink-3">
          <span className="flex items-center gap-2">
            <span
              className={`size-1.5 rounded-full ${
                status === "error" ? "bg-danger" : status === "ready" ? "bg-ok" : "bg-accent"
              }`}
              aria-hidden="true"
            />
            {status === "error" ? t("auth.captchaFailed") : t("auth.captchaV3Badge")}
          </span>
          {status === "error" && (
            <button
              type="button"
              onClick={() => setRetryTick((n) => n + 1)}
              className="cursor-pointer font-semibold text-accent hover:underline"
            >
              {t("common.retry")}
            </button>
          )}
        </div>
      );
    }

    return (
      <div className="space-y-1.5">
        {status === "loading" && (
          <div className="flex h-[65px] items-center justify-center rounded-[16px] bg-bg px-4 text-xs text-ink-3">
            {t("auth.captchaLoading")}
          </div>
        )}
        {status === "error" && (
          <div className="flex h-[65px] items-center justify-between gap-3 rounded-[16px] bg-danger-soft px-4 text-xs text-danger">
            <span>{t("auth.captchaFailed")}</span>
            <button
              type="button"
              onClick={() => setRetryTick((n) => n + 1)}
              className="cursor-pointer rounded-full bg-surface px-3 py-1 font-semibold text-ink transition-colors hover:bg-surface-2"
            >
              {t("common.retry")}
            </button>
          </div>
        )}
        <div
          ref={containerRef}
          className={status === "ready" ? "min-h-[65px] overflow-x-auto" : "hidden"}
        />
      </div>
    );
  }
);
