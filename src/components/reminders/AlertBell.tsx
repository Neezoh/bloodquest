"use client";

// Owner: Grace. Donor's Quest Alerts: bell with unread badge, opening an inbox panel.
import { useEffect, useId, useRef } from "react";
import { findQuest, formatDateTime } from "@/lib/reminders/quests";
import { inbox, markRead, runAutoReminders, useReminders } from "@/lib/reminders/store";

export default function AlertBell() {
  const state = useReminders();
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const items = inbox(state);
  const unread = items.filter((r) => !state.read.includes(r.id));

  // The bell is on every page, so it doubles as the prototype's scheduler.
  useEffect(() => {
    runAutoReminders();
    const id = window.setInterval(runAutoReminders, 5000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <>
      <button
        type="button"
        onClick={() => dialog.current?.showModal()}
        aria-label={`Quest alerts, ${unread.length} unread`}
        className="relative flex size-11 shrink-0 items-center justify-center border-4 border-ink bg-white text-ink shadow-[3px_3px_0_#3a0f14]"
      >
        <svg viewBox="0 0 11 11" width="22" height="22" className="crisp" fill="currentColor" aria-hidden>
          <path d="M5 0h1v1h2v1h1v5h1v1h1v1H0V8h1V7h1V2h1V1h2zM4 10h3v1H4z" />
        </svg>
        {unread.length > 0 && (
          <span className="px-h absolute -top-3 -right-3 min-w-6 border-2 border-ink bg-brand px-1 py-0.5 text-center text-[0.5rem] text-white">
            {unread.length > 9 ? "9+" : unread.length}
          </span>
        )}
      </button>

      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
        className="fixed inset-x-0 top-auto bottom-0 m-0 max-h-[85vh] w-full max-w-none overflow-y-auto border-4 border-ink bg-white p-0 text-ink backdrop:bg-ink/60 md:top-0 md:m-auto md:h-fit md:max-w-lg md:shadow-[6px_6px_0_#3a0f14]"
      >
        <div className="sticky top-0 flex items-center justify-between border-b-4 border-ink bg-brand p-4 text-white">
          <h2 id={titleId} className="px-h text-xs">Quest alerts</h2>
          <button type="button" onClick={() => dialog.current?.close()} className="px-btn px-btn-light px-4!" aria-label="Close quest alerts">
            X
          </button>
        </div>

        {items.length === 0 ? (
          <p className="p-5 text-muted">No alerts yet. Accept a quest and reminders from its organiser will appear here.</p>
        ) : (
          <div className="space-y-4 p-4 pb-8">
            {unread.length > 0 && (
              <button type="button" onClick={() => markRead(unread.map((r) => r.id))} className="min-h-11 underline underline-offset-4">
                Mark all as read
              </button>
            )}
            <ul className="space-y-4">
              {items.map((r) => {
                const isUnread = !state.read.includes(r.id);
                return (
                  <li key={r.id} className={`border-4 border-ink p-3 ${isUnread ? "bg-blush shadow-[4px_4px_0_#d62839]" : "bg-white"}`}>
                    <p className="px-h text-[0.5rem] text-brand">{isUnread ? "New · " : ""}{formatDateTime(r.sentAt)}</p>
                    <h3 className="mt-1 font-bold">{findQuest(r.questId)?.title}</h3>
                    <p className="text-sm break-words">{r.message}</p>
                    {isUnread && (
                      <button type="button" onClick={() => markRead([r.id])} className="mt-1 min-h-11 underline underline-offset-4">
                        Mark as read
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </dialog>
    </>
  );
}
