import { StatusBadge, type StatusTone } from "./StatusBadge";

export interface TimelineEntry {
  id: string;
  title: string;
  time: string;
  description?: string;
  badge?: string;
  tone?: StatusTone;
}

export interface SculptedTimelineProps {
  entries: TimelineEntry[];
  className?: string;
}

const NODE_RING_CLASSES: Record<StatusTone, string> = {
  neutral: "bg-surface-2",
  accent: "bg-accent/15",
  ok: "bg-ok-soft",
  warn: "bg-warn-soft",
  danger: "bg-danger-soft",
};

const NODE_DOT_CLASSES: Record<StatusTone, string> = {
  neutral: "bg-ink-3",
  accent: "bg-accent",
  ok: "bg-ok",
  warn: "bg-warn",
  danger: "bg-danger",
};

export function SculptedTimeline({
  entries,
  className = "",
}: SculptedTimelineProps) {
  return (
    <ol className={`flex flex-col ${className}`} aria-label="活动时间轴">
      {entries.map((entry, idx) => {
        const tone = entry.tone ?? "accent";
        const isLast = idx === entries.length - 1;
        return (
          <li key={entry.id} className="group/entry flex items-stretch gap-3.5">
            <div className="flex flex-col items-center">
              <span
                aria-hidden="true"
                className={`motion-safe:group-hover/entry:scale-110 motion-safe:transition-transform motion-safe:duration-250 motion-safe:ease-spring grid h-7 w-7 shrink-0 place-items-center rounded-full ${NODE_RING_CLASSES[tone]}`}
              >
                <span
                  className={`h-2.5 w-2.5 rounded-full ${NODE_DOT_CLASSES[tone]}`}
                />
              </span>
              {!isLast && (
                <span
                  aria-hidden="true"
                  className="my-1.5 min-h-5 w-1.5 flex-1 rounded-full bg-surface-2"
                />
              )}
            </div>

            <div className={`motion-safe:group-hover/entry:translate-x-0.5 motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-atelier min-w-0 flex-1 ${isLast ? "pb-0" : "pb-5"}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2">
                  <span className="truncate text-[13px] font-semibold tracking-tight text-ink">
                    {entry.title}
                  </span>
                  {entry.badge && (
                    <StatusBadge tone={tone}>{entry.badge}</StatusBadge>
                  )}
                </div>
                <span className="shrink-0 rounded-full bg-bg px-2.5 py-0.5 font-mono text-[10px] font-medium text-ink-3 tabular-nums">
                  {entry.time}
                </span>
              </div>

              {entry.description && (
                <p className="mt-1 text-xs leading-relaxed text-ink-2">
                  {entry.description}
                </p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
