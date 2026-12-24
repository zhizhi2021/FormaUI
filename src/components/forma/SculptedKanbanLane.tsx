import { useState } from "react";
import { StatusBadge, type StatusTone } from "./StatusBadge";

export interface KanbanLane {
  id: string;
  title: string;
  tone?: StatusTone;
}

export interface KanbanCardItem {
  id: string;
  laneId: string;
  title: string;
  tag?: string;
  tone?: StatusTone;
  assignee?: string;
}

export interface SculptedKanbanLaneProps {
  eyebrow?: string;
  title: string;
  lanes: KanbanLane[];
  cards: KanbanCardItem[];
  onMoveCard: (cardId: string, targetLaneId: string) => void;
  className?: string;
}

export function SculptedKanbanLane({
  eyebrow,
  title,
  lanes,
  cards,
  onMoveCard,
  className = "",
}: SculptedKanbanLaneProps) {
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [overLaneId, setOverLaneId] = useState<string | null>(null);

  return (
    <div
      className={`flex h-full flex-col justify-between gap-5 rounded-card-xl bg-surface p-7 motion-safe:transition-colors motion-safe:duration-350 motion-safe:ease-atelier ${className}`}
    >
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          {eyebrow && (
            <span className="font-mono text-[10px] tracking-widest text-ink-3 uppercase">
              {eyebrow}
            </span>
          )}
          <h3 className="mt-1 text-lg font-semibold tracking-tight text-ink">
            {title}
          </h3>
        </div>
        <span className="text-[11px] text-ink-3">
          支持拖拽或点击 ←/→ 跨列流转
        </span>
      </div>

      <div className="grid flex-1 grid-cols-1 gap-3.5 lg:grid-cols-3">
        {lanes.map((lane, laneIdx) => {
          const laneCards = cards.filter((c) => c.laneId === lane.id);
          const isOver = overLaneId === lane.id;

          return (
            <div
              key={lane.id}
              onDragOver={(e) => {
                e.preventDefault();
                setOverLaneId(lane.id);
              }}
              onDragLeave={() =>
                setOverLaneId((prev) => (prev === lane.id ? null : prev))
              }
              onDrop={(e) => {
                e.preventDefault();
                const droppedId =
                  e.dataTransfer.getData("text/plain") || draggingId;
                if (droppedId) onMoveCard(droppedId, lane.id);
                setDraggingId(null);
                setOverLaneId(null);
              }}
              className={`flex min-h-[216px] flex-col gap-2.5 rounded-[26px] bg-bg p-3 motion-safe:transition-[background-color,outline-color] motion-safe:duration-200 motion-safe:ease-atelier ${
                isOver ? "outline-2 outline-accent" : ""
              }`}
            >
              <div className="flex items-center justify-between gap-2 px-1.5 pt-0.5">
                <div className="flex items-center gap-2">
                  <StatusBadge tone={lane.tone ?? "neutral"} dot size="sm">
                    {lane.title}
                  </StatusBadge>
                </div>
                <span className="rounded-full bg-surface px-2 py-0.5 font-mono text-[10px] font-semibold text-ink-2 tabular-nums">
                  {laneCards.length}
                </span>
              </div>

              <div className="flex flex-1 flex-col gap-2">
                {laneCards.length === 0 ? (
                  <div className="grid flex-1 place-items-center rounded-[20px] border border-dashed border-surface-3 px-3 py-6 text-center text-[11px] text-ink-3">
                    暂无任务，拖入或切换至此列
                  </div>
                ) : (
                  laneCards.map((card) => {
                    const prevLane = lanes[laneIdx - 1];
                    const nextLane = lanes[laneIdx + 1];
                    const isDragging = draggingId === card.id;

                    return (
                      <article
                        key={card.id}
                        draggable
                        onDragStart={(e) => {
                          setDraggingId(card.id);
                          e.dataTransfer.setData("text/plain", card.id);
                          e.dataTransfer.effectAllowed = "move";
                        }}
                        onDragEnd={() => {
                          setDraggingId(null);
                          setOverLaneId(null);
                        }}
                        className={`flex cursor-grab flex-col gap-3 rounded-[20px] bg-surface p-3.5 motion-safe:transition-[opacity,background-color,translate] motion-safe:duration-200 motion-safe:ease-atelier active:cursor-grabbing ${
                          isDragging ? "opacity-50" : "opacity-100 motion-safe:hover:-translate-y-0.5 hover:bg-surface-2/50"
                        }`}
                      >
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center justify-between gap-1.5">
                            {card.tag && (
                              <span className="rounded-full bg-surface-2 px-2 py-0.5 font-mono text-[10px] font-medium text-ink-2">
                                {card.tag}
                              </span>
                            )}
                            {card.assignee && (
                              <span className="font-mono text-[10px] text-ink-3">
                                {card.assignee}
                              </span>
                            )}
                          </div>
                          <p className="text-[13px] leading-snug font-semibold tracking-tight text-ink">
                            {card.title}
                          </p>
                        </div>

                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            disabled={!prevLane}
                            aria-label={
                              prevLane
                                ? `将「${card.title}」移至${prevLane.title}`
                                : "已在最左列"
                            }
                            onClick={() =>
                              prevLane && onMoveCard(card.id, prevLane.id)
                            }
                            className="grid h-7 w-7 forma-action cursor-pointer place-items-center rounded-full bg-surface-2 text-ink-2 hover:bg-accent hover:text-accent-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-30"
                          >
                            <svg
                              width="12"
                              height="12"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2.4"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              aria-hidden="true"
                            >
                              <path d="M15 18l-6-6 6-6" />
                            </svg>
                          </button>
                          <button
                            type="button"
                            disabled={!nextLane}
                            aria-label={
                              nextLane
                                ? `将「${card.title}」移至${nextLane.title}`
                                : "已在最右列"
                            }
                            onClick={() =>
                              nextLane && onMoveCard(card.id, nextLane.id)
                            }
                            className="grid h-7 w-7 forma-action cursor-pointer place-items-center rounded-full bg-surface-2 text-ink-2 hover:bg-accent hover:text-accent-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-30"
                          >
                            <svg
                              width="12"
                              height="12"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2.4"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              aria-hidden="true"
                            >
                              <path d="M9 18l6-6-6-6" />
                            </svg>
                          </button>
                        </div>
                      </article>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
