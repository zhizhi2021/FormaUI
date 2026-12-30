import { useState } from "react";
import { PillButton } from "./PillButton";
import { StatusBadge } from "./StatusBadge";

export type SignalSlotState = "ok" | "degraded" | "down";

export interface SignalServiceRow {
  id: string;
  name: string;
  uptime: string;
  latencyMs: number;
  slots: SignalSlotState[];
}

export interface SculptedSignalMatrixProps {
  eyebrow?: string;
  title?: string;
  services: SignalServiceRow[];
  className?: string;
}

const SLOT_COLOR: Record<SignalSlotState, string> = {
  ok: "bg-ok",
  degraded: "bg-warn",
  down: "bg-danger",
};

const SLOT_TEXT: Record<SignalSlotState, string> = {
  ok: "正常",
  degraded: "波动",
  down: "中断",
};

/**
 * Pure-flat interactive uptime & heartbeat signal matrix with staggered wave ping scan.
 */
export function SculptedSignalMatrix({
  eyebrow = "Heartbeat / Uptime",
  title = "24 小时服务心跳矩阵",
  services,
  className = "",
}: SculptedSignalMatrixProps) {
  const [scanTick, setScanTick] = useState(0);
  const [hoverInfo, setHoverInfo] = useState<string | null>(null);

  return (
    <section
      className={`min-w-0 space-y-5 rounded-card-xl bg-surface p-6 text-ink sm:p-7 ${className}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="block font-mono text-[10px] font-semibold tracking-widest text-ink-3 uppercase">
            {eyebrow}
          </span>
          <h3 className="mt-1 text-base font-semibold tracking-tight sm:text-lg">
            {title}
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge tone="ok" size="sm">
            {hoverInfo ?? "全部核心服务健康"}
          </StatusBadge>
          <PillButton
            size="sm"
            variant="secondary"
            onClick={() => setScanTick((t) => t + 1)}
          >
            波浪探测扫描
          </PillButton>
        </div>
      </div>

      <div className="space-y-3">
        {services.map((svc) => (
          <div
            key={svc.id}
            className="space-y-2 rounded-[20px] bg-bg px-4 py-3.5"
          >
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-ink">{svc.name}</span>
              <span className="font-mono text-[11px] text-ink-2 tabular-nums">
                {svc.uptime} · {svc.latencyMs}ms
              </span>
            </div>

            <div className="flex h-6 items-end gap-1">
              {svc.slots.map((state, i) => (
                <button
                  key={`${svc.id}-${i}-${scanTick}`}
                  type="button"
                  aria-label={`${svc.name} 第 ${i + 1} 时段：${SLOT_TEXT[state]}`}
                  onMouseEnter={() =>
                    setHoverInfo(
                      `${svc.name} · ${String(i).padStart(2, "0")}:00 ${SLOT_TEXT[state]}`
                    )
                  }
                  onMouseLeave={() => setHoverInfo(null)}
                  onFocus={() =>
                    setHoverInfo(
                      `${svc.name} · ${String(i).padStart(2, "0")}:00 ${SLOT_TEXT[state]}`
                    )
                  }
                  onBlur={() => setHoverInfo(null)}
                  style={
                    scanTick > 0 ? { animationDelay: `${i * 22}ms` } : undefined
                  }
                  className={[
                    "h-full flex-1 cursor-pointer rounded-full motion-safe:transition-transform motion-safe:duration-150 hover:motion-safe:scale-y-125 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
                    SLOT_COLOR[state],
                    scanTick > 0 ? "forma-ping-wave" : "",
                  ].join(" ")}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
