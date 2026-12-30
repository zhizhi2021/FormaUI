import { useState } from "react";
import { PillButton } from "./PillButton";
import { SegmentedControl } from "./SegmentedControl";

export interface PulseEventItem {
  id: string;
  title: string;
  detail: string;
  time: string;
  tone: "accent" | "ok" | "warn";
}

export interface SculptedPulseTimelineProps {
  eyebrow?: string;
  title?: string;
  events: PulseEventItem[];
  onSimulateEvent?: () => void;
  simulateLabel?: string;
  className?: string;
}

const DOT_STYLE: Record<PulseEventItem["tone"], string> = {
  accent: "bg-accent",
  ok: "bg-ok",
  warn: "bg-warn",
};

const TAG_STYLE: Record<PulseEventItem["tone"], string> = {
  accent: "bg-accent/12 text-accent",
  ok: "bg-ok-soft text-ok",
  warn: "bg-warn-soft text-warn",
};

const TAG_LABEL: Record<PulseEventItem["tone"], string> = {
  accent: "系统",
  ok: "完成",
  warn: "告警",
};

/**
 * Live kinetic activity stream with animated top-insertion (`.forma-stream-in`) and tone filter.
 */
export function SculptedPulseTimeline({
  eyebrow = "Live Event Stream",
  title = "实时脉动事件流",
  events,
  onSimulateEvent,
  simulateLabel = "+ 推送模拟事件",
  className = "",
}: SculptedPulseTimelineProps) {
  const [filter, setFilter] = useState<"all" | "ok" | "warn">("all");

  const visible = events.filter((e) => filter === "all" || e.tone === filter);

  return (
    <section
      className={`flex min-w-0 flex-col gap-4 rounded-card-xl bg-surface p-6 text-ink sm:p-7 ${className}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <span className="block font-mono text-[10px] font-semibold tracking-widest text-ink-3 uppercase">
            {eyebrow}
          </span>
          <h3 className="mt-1 text-base font-semibold tracking-tight sm:text-lg">
            {title}
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <SegmentedControl<"all" | "ok" | "warn">
            ariaLabel="按状态筛选动态"
            size="sm"
            value={filter}
            onChange={setFilter}
            options={[
              { value: "all", label: "全部" },
              { value: "ok", label: "完成" },
              { value: "warn", label: "告警" },
            ]}
          />
          {onSimulateEvent && (
            <PillButton size="sm" variant="secondary" onClick={onSimulateEvent}>
              {simulateLabel}
            </PillButton>
          )}
        </div>
      </div>

      <div className="space-y-2">
        {visible.length === 0 ? (
          <div className="rounded-[20px] bg-bg py-8 text-center text-xs text-ink-3">
            当前筛选条件下暂无事件
          </div>
        ) : (
          visible.map((ev, idx) => (
            <div
              key={ev.id}
              className="forma-stream-in flex items-center justify-between gap-3 rounded-[20px] bg-bg px-4 py-3"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="relative flex h-2.5 w-2.5 shrink-0 items-center justify-center">
                  {idx === 0 && (
                    <span
                      aria-hidden="true"
                      className={`forma-pulse-ring absolute inset-0 rounded-full ${DOT_STYLE[ev.tone]}`}
                    />
                  )}
                  <span
                    className={`relative block h-2.5 w-2.5 rounded-full ${DOT_STYLE[ev.tone]}`}
                  />
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="truncate text-xs font-semibold text-ink sm:text-[13px]">
                      {ev.title}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold ${TAG_STYLE[ev.tone]}`}
                    >
                      {TAG_LABEL[ev.tone]}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-xs text-ink-2">
                    {ev.detail}
                  </p>
                </div>
              </div>

              <span className="shrink-0 font-mono text-[11px] text-ink-3 tabular-nums">
                {ev.time}
              </span>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
