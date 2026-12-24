import { FlatTooltip } from "./FlatTooltip";

export type AvatarStatus = "online" | "busy" | "away" | "offline";
export type AvatarSize = "sm" | "md" | "lg";
export type AvatarTone = "accent" | "ink" | "surface" | "ok" | "warn";

export interface FlatAvatarItem {
  id: string;
  name: string;
  role?: string;
  initials: string;
  src?: string;
  status?: AvatarStatus;
  tone?: AvatarTone;
}

export interface FlatAvatarProps {
  name: string;
  initials: string;
  src?: string;
  size?: AvatarSize;
  status?: AvatarStatus;
  tone?: AvatarTone;
  bordered?: boolean;
  className?: string;
}

const SIZE_CLASSES: Record<AvatarSize, string> = {
  sm: "h-7 w-7 text-[10px]",
  md: "h-10 w-10 text-xs",
  lg: "h-12 w-12 text-sm",
};

const DOT_SIZE_CLASSES: Record<AvatarSize, string> = {
  sm: "h-2 w-2 border",
  md: "h-2.5 w-2.5 border-2",
  lg: "h-3 w-3 border-2",
};

const TONE_CLASSES: Record<AvatarTone, string> = {
  accent: "bg-accent text-accent-fg",
  ink: "bg-ink text-bg",
  surface: "bg-surface-3 text-ink",
  ok: "bg-ok-soft text-ok",
  warn: "bg-warn-soft text-warn",
};

const STATUS_DOT_CLASSES: Record<AvatarStatus, string> = {
  online: "bg-ok",
  busy: "bg-danger",
  away: "bg-warn",
  offline: "bg-ink-3",
};

export function FlatAvatar({
  name,
  initials,
  src,
  size = "md",
  status,
  tone = "accent",
  bordered = false,
  className = "",
}: FlatAvatarProps) {
  return (
    <span
      className={`relative inline-flex shrink-0 motion-safe:transition-transform motion-safe:duration-250 motion-safe:ease-spring motion-safe:hover:-translate-y-0.5 ${className}`}
      aria-label={name}
    >
      <span
        className={[
          "grid place-items-center overflow-hidden rounded-full font-semibold select-none",
          SIZE_CLASSES[size],
          bordered ? "border-2 border-surface" : "",
          src ? "bg-surface-2" : TONE_CLASSES[tone],
        ].join(" ")}
      >
        {src ? (
          <img src={src} alt={name} className="h-full w-full object-cover" />
        ) : (
          initials.slice(0, 2).toUpperCase()
        )}
      </span>

      {status && (
        <span
          aria-hidden="true"
          className={`absolute right-0 bottom-0 rounded-full border-surface ${DOT_SIZE_CLASSES[size]} ${STATUS_DOT_CLASSES[status]}`}
        />
      )}
    </span>
  );
}

export interface SculptedAvatarStackProps {
  items: FlatAvatarItem[];
  max?: number;
  size?: AvatarSize;
  showPresence?: boolean;
  className?: string;
}

export function SculptedAvatarStack({
  items,
  max = 4,
  size = "md",
  showPresence = true,
  className = "",
}: SculptedAvatarStackProps) {
  const visible = items.slice(0, max);
  const overflow = Math.max(0, items.length - visible.length);

  return (
    <div
      className={`inline-flex items-center -space-x-2 ${className}`}
      aria-label={`共 ${items.length} 位协作者`}
    >
      {visible.map((member) => {
        const tooltipLabel = member.role
          ? `${member.name} · ${member.role}`
          : member.name;
        return (
          <FlatTooltip key={member.id} content={tooltipLabel} placement="top">
            <button
              type="button"
              aria-label={tooltipLabel}
              className="motion-safe:active:scale-95 relative cursor-pointer rounded-full motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-atelier hover:z-10 motion-safe:hover:-translate-y-0.5 focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <FlatAvatar
                name={member.name}
                initials={member.initials}
                src={member.src}
                size={size}
                tone={member.tone}
                status={showPresence ? member.status : undefined}
                bordered
              />
            </button>
          </FlatTooltip>
        );
      })}

      {overflow > 0 && (
        <span
          className={[
            "relative z-0 grid shrink-0 place-items-center rounded-full border-2 border-surface bg-surface-3 font-semibold text-ink tabular-nums",
            SIZE_CLASSES[size],
          ].join(" ")}
        >
          +{overflow}
        </span>
      )}
    </div>
  );
}
