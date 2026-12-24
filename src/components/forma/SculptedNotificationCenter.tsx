import { useState } from "react";
import { SculptedEmptyState } from "./SculptedEmptyState";
import { SegmentedControl } from "./SegmentedControl";
import { StatusBadge, type StatusTone } from "./StatusBadge";

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  time: string;
  tag?: string;
  tone?: StatusTone;
  read?: boolean;
}

export interface SculptedNotificationCenterProps {
  items: NotificationItem[];
  onToggleRead: (id: string) => void;
  onRemove: (id: string) => void;
  onMarkAllRead: () => void;
  className?: string;
}

export function SculptedNotificationCenter({
  items,
  onToggleRead,
  onRemove,
  onMarkAllRead,
  className = "",
}: SculptedNotificationCenterProps) {
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const unreadCount = items.filter((item) => !item.read).length;
  const visible =
    filter === "unread" ? items.filter((item) => !item.read) : items;

  return (
    <div className={`space-y-4 ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <SegmentedControl<"all" | "unread">
          ariaLabel="筛选通知"
          value={filter}
          onChange={setFilter}
          options={[
            { value: "all", label: `全部 ${items.length}` },
            { value: "unread", label: `未读 ${unreadCount}` },
          ]}
        />

        {unreadCount > 0 && (
          <button
            type="button"
            onClick={onMarkAllRead}
            className="forma-action cursor-pointer rounded-full px-3 py-1 text-xs font-semibold text-ink-2 hover:bg-surface-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            全部已读
          </button>
        )}
      </div>

      {visible.length === 0 ? (
        <SculptedEmptyState
          compact
          title={filter === "unread" ? "没有未读通知" : "通知列表为空"}
          description="所有动态都已处理完毕。"
        />
      ) : (
        <ul className="space-y-2.5" aria-label="通知列表">
          {visible.map((item) => (
            <li
              key={item.id}
              className={[
                "forma-lift hover:bg-surface-2 rounded-2xl p-4",
                item.read ? "bg-bg/70" : "bg-bg",
              ].join(" ")}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2">
                  {!item.read && (
                    <span
                      aria-label="未读"
                      className="forma-spring-pop h-2 w-2 shrink-0 rounded-full bg-accent"
                    />
                  )}
                  <span
                    className={`truncate text-[13px] font-semibold tracking-tight ${
                      item.read ? "text-ink-2" : "text-ink"
                    }`}
                  >
                    {item.title}
                  </span>
                </div>

                <span className="shrink-0 font-mono text-[10px] text-ink-3 tabular-nums">
                  {item.time}
                </span>
              </div>

              <p className="mt-1.5 text-xs leading-relaxed text-ink-2">
                {item.body}
              </p>

              <div className="mt-3 flex items-center justify-between gap-2">
                <div>
                  {item.tag && (
                    <StatusBadge tone={item.tone ?? "neutral"}>
                      {item.tag}
                    </StatusBadge>
                  )}
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onToggleRead(item.id)}
                    className="forma-action cursor-pointer rounded-full bg-surface px-2.5 py-1 text-[11px] font-medium text-ink-2 hover:bg-surface-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  >
                    {item.read ? "标为未读" : "已读"}
                  </button>
                  <button
                    type="button"
                    aria-label={`删除通知 ${item.title}`}
                    onClick={() => onRemove(item.id)}
                    className="grid h-6 w-6 forma-action cursor-pointer place-items-center rounded-full bg-surface text-ink-3 hover:bg-surface-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  >
                    <svg
                      width="10"
                      height="10"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      aria-hidden="true"
                    >
                      <path d="M18 6L6 18M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
