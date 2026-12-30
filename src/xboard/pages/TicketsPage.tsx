import { useEffect, useState } from "react";
import {
  FlatCard,
  FlatConfirmDialog,
  FlatInput,
  FlatModal,
  FlatTextarea,
  PillButton,
  SculptedEmptyState,
  SegmentedControl,
  StatusBadge,
} from "../../components/forma";
import { xboardApi } from "../api";
import { TicketBeaconGlyph } from "../components/PageVisuals";
import { formatDateTime, getTicketLevelMeta } from "../format";
import { useI18n } from "../i18n";
import type { TicketItem } from "../types";

export interface TicketsPageProps {
  onRefreshCore: () => Promise<void>;
  onNotify: (title: string, description?: string, tone?: "ok" | "danger" | "warn" | "accent") => void;
}

export function TicketsPage({ onRefreshCore, onNotify }: TicketsPageProps) {
  const { t } = useI18n();
  const [tickets, setTickets] = useState<TicketItem[]>([]);
  const [statusFilter, setStatusFilter] = useState<"all" | "open" | "closed">("all");
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [subject, setSubject] = useState("");
  const [level, setLevel] = useState<string>("1");
  const [message, setMessage] = useState("");
  const [creating, setCreating] = useState(false);

  const [activeTicket, setActiveTicket] = useState<TicketItem | null>(null);
  const [replyText, setReplyText] = useState("");
  const [replying, setReplying] = useState(false);
  const [closeTarget, setCloseTarget] = useState<number | null>(null);
  const [closing, setClosing] = useState(false);

  const loadTickets = async () => {
    setLoading(true);
    try {
      const data = await xboardApi.getTickets();
      setTickets(Array.isArray(data) ? data : []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadTickets();
  }, []);

  useEffect(() => {
    if (!activeTicket || activeTicket.status !== 0) return;
    const timer = window.setInterval(() => {
      if (document.hidden) return;
      xboardApi
        .getTicketDetail(activeTicket.id)
        .then((fresh) => setActiveTicket(fresh))
        .catch(() => {});
    }, 10000);
    return () => window.clearInterval(timer);
  }, [activeTicket?.id, activeTicket?.status]);

  const openTicket = async (id: number) => {
    try {
      const detail = await xboardApi.getTicketDetail(id);
      setActiveTicket(detail);
      setReplyText("");
      window.scrollTo({ top: 0, behavior: "auto" });
    } catch (err) {
      onNotify(t("common.actionFailed"), err instanceof Error ? err.message : undefined, "danger");
    }
  };

  const handleCreate = async () => {
    if (!subject.trim() || !message.trim()) {
      onNotify(t("ticket.createFail"), t("ticket.contentPlaceholder"), "warn");
      return;
    }
    setCreating(true);
    try {
      await xboardApi.createTicket({
        subject: subject.trim(),
        level: Number(level) as 0 | 1 | 2,
        message: message.trim(),
      });
      setCreateOpen(false);
      setSubject("");
      setMessage("");
      await Promise.all([loadTickets(), onRefreshCore()]);
      onNotify(t("ticket.createOk"), t("ticket.createOkDesc"), "ok");
    } catch (err) {
      onNotify(t("ticket.createFail"), err instanceof Error ? err.message : undefined, "danger");
    } finally {
      setCreating(false);
    }
  };

  const handleReply = async () => {
    if (!activeTicket || !replyText.trim()) return;
    setReplying(true);
    try {
      await xboardApi.replyTicket(activeTicket.id, replyText.trim());
      setReplyText("");
      const updated = await xboardApi.getTicketDetail(activeTicket.id);
      setActiveTicket(updated);
      await loadTickets();
      onNotify(t("ticket.replyOk"), undefined, "ok");
    } catch (err) {
      onNotify(t("ticket.replyFail"), err instanceof Error ? err.message : undefined, "danger");
    } finally {
      setReplying(false);
    }
  };

  const handleClose = async () => {
    if (closeTarget === null) return;
    setClosing(true);
    try {
      await xboardApi.closeTicket(closeTarget);
      setCloseTarget(null);
      if (activeTicket?.id === closeTarget) {
        const updated = await xboardApi.getTicketDetail(closeTarget);
        setActiveTicket(updated);
      }
      await Promise.all([loadTickets(), onRefreshCore()]);
      onNotify(t("ticket.closeOk"), undefined, "ok");
    } catch (err) {
      onNotify(t("ticket.closeFail"), err instanceof Error ? err.message : undefined, "danger");
    } finally {
      setClosing(false);
    }
  };

  // Inline Ticket Conversation Page (replaces drawer)
  if (activeTicket) {
    const levelMeta = getTicketLevelMeta(activeTicket.level);
    return (
      <div key={`ticket-${activeTicket.id}`} className="forma-view-forward grid min-w-0 gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <PillButton
            variant="secondary"
            size="sm"
            onClick={() => setActiveTicket(null)}
          >
            {t("ticket.backToList")}
          </PillButton>
          {activeTicket.status === 0 && (
            <PillButton
              variant="danger"
              size="sm"
              onClick={() => setCloseTarget(activeTicket.id)}
            >
              {t("ticket.closeBtn")}
            </PillButton>
          )}
        </div>

        <FlatCard variant="surface" radius="xl" padding="lg">
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-surface-2 pb-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs text-ink-3">#{activeTicket.id}</span>
                  <StatusBadge
                    tone={activeTicket.status === 1 ? "neutral" : levelMeta.tone}
                    size="sm"
                  >
                    {levelMeta.label}
                  </StatusBadge>
                  <StatusBadge
                    tone={activeTicket.status === 1 ? "neutral" : activeTicket.reply_status === 1 ? "ok" : "warn"}
                    dot
                  >
                    {activeTicket.status === 1
                      ? t("ticket.statusClosed")
                      : activeTicket.reply_status === 1
                      ? t("ticket.statusReplied")
                      : t("ticket.statusWaiting")}
                  </StatusBadge>
                </div>
                <h2 className="text-lg font-bold text-ink">{activeTicket.subject}</h2>
              </div>
              <span className="font-mono text-xs text-ink-3">
                {formatDateTime(activeTicket.created_at)}
              </span>
            </div>

            <div className="space-y-3">
              {(activeTicket.message ?? []).map((msg, idx) => (
                <div
                  key={msg.id}
                  style={{ animationDelay: `${Math.min(idx * 25, 150)}ms` }}
                  className={`forma-card-in flex flex-col ${msg.is_me ? "items-end" : "items-start"}`}
                >
                  <div
                    className={`max-w-[82%] rounded-[20px] px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                      msg.is_me ? "bg-accent text-accent-fg" : "bg-bg text-ink"
                    }`}
                  >
                    {msg.message}
                  </div>
                  <span className="mt-1 px-1 font-mono text-[10px] text-ink-3">
                    {msg.is_me ? t("ticket.me") : t("ticket.support")} · {formatDateTime(msg.created_at)}
                  </span>
                </div>
              ))}
            </div>

            {activeTicket.status === 0 ? (
              <div
                className="space-y-3 border-t border-surface-2 pt-4"
                onKeyDown={(e) => {
                  if ((e.ctrlKey || e.metaKey) && e.key === "Enter" && replyText.trim() && !replying) {
                    e.preventDefault();
                    void handleReply();
                  }
                }}
              >
                <FlatTextarea
                  aria-label={t("ticket.replyPlaceholder")}
                  placeholder={t("ticket.replyPlaceholder")}
                  value={replyText}
                  onChange={setReplyText}
                  autoResize
                />
                <div className="flex justify-end">
                  <PillButton
                    variant="primary"
                    loading={replying}
                    disabled={!replyText.trim()}
                    onClick={handleReply}
                  >
                    {t("ticket.sendReply")}
                  </PillButton>
                </div>
              </div>
            ) : (
              <div className="border-t border-surface-2 pt-4 text-center text-xs text-ink-3">
                {t("ticket.closedNote")}
              </div>
            )}
          </div>
        </FlatCard>

        <FlatConfirmDialog
          open={closeTarget !== null}
          onClose={() => setCloseTarget(null)}
          onConfirm={handleClose}
          loading={closing}
          tone="warn"
          title={t("ticket.closeConfirmTitle")}
          description={t("ticket.closeConfirmDesc")}
          confirmLabel={t("ticket.closeConfirmBtn")}
          cancelLabel={t("common.cancel")}
        />
      </div>
    );
  }

  const visibleTickets = tickets.filter((ticket) => {
    if (statusFilter === "open") return ticket.status === 0;
    if (statusFilter === "closed") return ticket.status === 1;
    return true;
  });

  return (
    <div key="ticket-list" className="forma-view-back grid min-w-0 gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {tickets.length > 0 ? (
          <SegmentedControl<"all" | "open" | "closed">
            ariaLabel={t("nav.ticket")}
            value={statusFilter}
            onChange={setStatusFilter}
            options={[
              { value: "all", label: `${t("common.all")} (${tickets.length})` },
              {
                value: "open",
                label: `${t("ticket.statusOpen")} (${tickets.filter((tk) => tk.status === 0).length})`,
              },
              {
                value: "closed",
                label: `${t("ticket.statusClosed")} (${tickets.filter((tk) => tk.status === 1).length})`,
              },
            ]}
          />
        ) : (
          <span />
        )}
        <PillButton variant="primary" size="sm" onClick={() => setCreateOpen(true)}>
          {t("ticket.newBtn")}
        </PillButton>
      </div>

      {!loading && visibleTickets.length === 0 ? (
        <FlatCard variant="surface" radius="xl" padding="lg">
          <SculptedEmptyState
            title={t("ticket.emptyTitle")}
            description={t("ticket.emptyDesc")}
            action={
              tickets.length === 0 ? (
                <PillButton variant="primary" onClick={() => setCreateOpen(true)}>
                  {t("ticket.newBtn")}
                </PillButton>
              ) : (
                <PillButton variant="secondary" onClick={() => setStatusFilter("all")}>
                  {t("common.all")}
                </PillButton>
              )
            }
          />
        </FlatCard>
      ) : (
        <div className="grid gap-4">
          {visibleTickets.map((ticket) => {
            const levelMeta = getTicketLevelMeta(ticket.level);
            return (
              <FlatCard
                key={ticket.id}
                variant="surface"
                radius="xl"
                padding="md"
                className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"
              >
                <div className="flex items-start gap-3.5">
                  <TicketBeaconGlyph open={ticket.status === 0} />
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs text-ink-3">#{ticket.id}</span>
                      <StatusBadge
                        tone={ticket.status === 1 ? "neutral" : levelMeta.tone}
                        size="sm"
                      >
                        {levelMeta.label}
                      </StatusBadge>
                      <StatusBadge
                        tone={ticket.status === 1 ? "neutral" : ticket.reply_status === 1 ? "ok" : "warn"}
                        dot
                      >
                        {ticket.status === 1
                          ? t("ticket.statusClosed")
                          : ticket.reply_status === 1
                          ? t("ticket.statusReplied")
                          : t("ticket.statusWaiting")}
                      </StatusBadge>
                    </div>
                    <div className="text-base font-semibold text-ink">{ticket.subject}</div>
                    <div className="font-mono text-xs text-ink-3">
                      {t("ticket.createdUpdated", {
                        created: formatDateTime(ticket.created_at),
                        updated: formatDateTime(ticket.updated_at),
                      })}
                    </div>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <PillButton size="sm" variant="primary" onClick={() => openTicket(ticket.id)}>
                    {t("ticket.viewChat")}
                  </PillButton>
                  {ticket.status === 0 && (
                    <PillButton
                      size="sm"
                      variant="ghost"
                      onClick={() => setCloseTarget(ticket.id)}
                    >
                      {t("common.close")}
                    </PillButton>
                  )}
                </div>
              </FlatCard>
            );
          })}
        </div>
      )}

      <FlatModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title={t("ticket.createTitle")}
        description={t("ticket.createDesc")}
        size="md"
        footer={
          <div className="flex justify-end gap-2">
            <PillButton variant="ghost" onClick={() => setCreateOpen(false)}>
              {t("common.cancel")}
            </PillButton>
            <PillButton variant="primary" loading={creating} onClick={handleCreate}>
              {t("ticket.submitCreate")}
            </PillButton>
          </div>
        }
      >
        <div className="space-y-4">
          <FlatInput
            label={t("ticket.subjectLabel")}
            placeholder={t("ticket.subjectPlaceholder")}
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
          />
          <div className="space-y-1.5">
            <div className="text-xs font-medium text-ink-2">{t("ticket.priorityLabel")}</div>
            <SegmentedControl
              ariaLabel={t("ticket.priorityLabel")}
              value={level}
              onChange={setLevel}
              options={[
                { value: "0", label: t("ticketLevel.0") },
                { value: "1", label: t("ticketLevel.1") },
                { value: "2", label: t("ticketLevel.2") },
              ]}
            />
          </div>
          <FlatTextarea
            label={t("ticket.contentLabel")}
            placeholder={t("ticket.contentPlaceholder")}
            value={message}
            onChange={setMessage}
            autoResize
          />
        </div>
      </FlatModal>

      <FlatConfirmDialog
        open={closeTarget !== null}
        onClose={() => setCloseTarget(null)}
        onConfirm={handleClose}
        loading={closing}
        tone="warn"
        title={t("ticket.closeConfirmTitle")}
        description={t("ticket.closeConfirmDesc")}
        confirmLabel={t("ticket.closeConfirmBtn")}
        cancelLabel={t("common.cancel")}
      />
    </div>
  );
}
