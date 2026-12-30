import { useState } from "react";

export type MorphButtonState = "idle" | "loading" | "success" | "error";

export interface SculptedMorphButtonProps {
  idleLabel: string;
  loadingLabel?: string;
  successLabel?: string;
  errorLabel?: string;
  state?: MorphButtonState;
  size?: "sm" | "md" | "lg";
  /** Optional async callback for uncontrolled self-morphing demo/production usage. */
  onTrigger?: () => Promise<boolean | void> | boolean | void;
  resetAfterMs?: number;
  disabled?: boolean;
  className?: string;
}

const SIZE_CLASS = {
  sm: "h-9 px-4 text-xs",
  md: "h-11 px-5 text-[13px]",
  lg: "h-12 px-6 text-sm",
} as const;

const STATE_SURFACE: Record<MorphButtonState, string> = {
  idle: "bg-accent text-accent-fg hover:opacity-92",
  loading: "bg-surface-2 text-ink cursor-wait",
  success: "bg-ok text-accent-fg",
  error: "bg-danger-soft text-danger forma-morph-shake",
};

/**
 * Multi-state morphing pill button: idle -> loading -> success / error.
 */
export function SculptedMorphButton({
  idleLabel,
  loadingLabel = "处理中…",
  successLabel = "已完成",
  errorLabel = "请重试",
  state: controlledState,
  size = "md",
  onTrigger,
  resetAfterMs = 1800,
  disabled = false,
  className = "",
}: SculptedMorphButtonProps) {
  const [internalState, setInternalState] = useState<MorphButtonState>("idle");
  const current =
    controlledState !== undefined ? controlledState : internalState;

  const handleClick = async () => {
    if (disabled || current === "loading") return;
    if (controlledState !== undefined) {
      await onTrigger?.();
      return;
    }

    setInternalState("loading");
    try {
      const result = await onTrigger?.();
      const next: MorphButtonState = result === false ? "error" : "success";
      setInternalState(next);
    } catch {
      setInternalState("error");
    }

    window.setTimeout(() => {
      setInternalState("idle");
    }, resetAfterMs);
  };

  const label =
    current === "loading"
      ? loadingLabel
      : current === "success"
        ? successLabel
        : current === "error"
          ? errorLabel
          : idleLabel;

  return (
    <button
      type="button"
      disabled={disabled || current === "loading"}
      aria-busy={current === "loading" || undefined}
      onClick={handleClick}
      className={[
        "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap",
        "motion-safe:transition-[background-color,color,transform,opacity] motion-safe:duration-300 motion-safe:ease-spring motion-safe:active:scale-[0.95]",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
        "disabled:cursor-not-allowed",
        SIZE_CLASS[size],
        STATE_SURFACE[current],
        className,
      ].join(" ")}
    >
      {current === "loading" && (
        <svg
          width="15"
          height="15"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className="forma-spinner shrink-0"
        >
          <circle
            cx="12"
            cy="12"
            r="9"
            stroke="currentColor"
            strokeOpacity="0.25"
            strokeWidth="3"
          />
          <path
            d="M21 12a9 9 0 0 0-9-9"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>
      )}

      {current === "success" && (
        <svg
          width="15"
          height="15"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="forma-check-draw shrink-0"
        >
          <path d="M20 6L9 17l-5-5" />
        </svg>
      )}

      {current === "error" && (
        <svg
          width="15"
          height="15"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.8"
          strokeLinecap="round"
          aria-hidden="true"
          className="shrink-0"
        >
          <path d="M18 6L6 18M6 6l12 12" />
        </svg>
      )}

      <span key={current} className="forma-spring-pop">
        {label}
      </span>
    </button>
  );
}
