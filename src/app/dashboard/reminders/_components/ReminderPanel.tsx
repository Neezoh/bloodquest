"use client";

// Owner: Grace. Organiser's Quest Reminders control panel.
import Link from "next/link";
import { useRef, useState } from "react";
import { autoTriggers, dueAt, findQuest, formatDateTime, quests, triggerLabel, type Quest } from "@/lib/reminders/quests";
import { jumpTo, recipientCount, resetReminders, rulesFor, sendNow, setRules, useNow, useReminders } from "@/lib/reminders/store";

const status = (q: Quest, now: number) => (now >= q.end ? "Ended" : now >= q.start ? "Live" : "Upcoming");

const jumpLabel = { "24h": "24h before", "3h": "3h before", post: "After event" } as const;

export default function ReminderPanel() {
  const state = useReminders();
  const now = useNow();
  const [selectedId, setSelectedId] = useState(quests.find((q) => q.id === "e2")?.id ?? quests[0].id);
  const [toast, setToast] = useState("");
  const timer = useRef<number | undefined>(undefined);
  const quest = findQuest(selectedId) ?? quests[0];
  const rules = rulesFor(state, quest.id);
  const history = [...state.sent].reverse();

  function showToast(text: string) {
    window.clearTimeout(timer.current);
    setToast(text);
    timer.current = window.setTimeout(() => setToast(""), 4000);
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="px-h text-sm md:text-lg">Quest reminders</h1>
        <p className="mt-2 text-muted">Pick a quest, set its automatic reminders or send one now.</p>
      </header>

      <ul className="grid gap-4 md:grid-cols-3" aria-label="Blood drive quests">
        {quests.map((q) => {
          const selected = q.id === quest.id;
          return (
            <li key={q.id}>
              <button
                type="button"
                aria-pressed={selected}
                onClick={() => setSelectedId(q.id)}
                className={`h-full w-full border-4 border-ink p-4 text-left ${selected ? "bg-blush shadow-[6px_6px_0_#d62839]" : "bg-white shadow-[6px_6px_0_#3a0f14]"}`}
              >
                <span className="px-h text-[0.5rem] text-brand">{now ? status(q, now) : "Quest"}</span>
                <span className="mt-1 block text-xl leading-tight font-bold">{q.title}</span>
                <span className="block text-sm text-muted">{formatDateTime(q.start)}</span>
                <span className="block text-sm text-muted">{q.location}</span>
                <span className="px-h mt-2 block text-[0.55rem] text-maroon">{recipientCount(state, q)} registered</span>
              </button>
            </li>
          );
        })}
      </ul>

      <section className="px-card space-y-4 p-4 md:p-5" aria-labelledby="rules-title">
        <h2 id="rules-title" className="px-h text-[0.65rem] leading-relaxed">Auto-reminder rules: {quest.title}</h2>
        <div className="grid gap-3 md:grid-cols-3">
          {autoTriggers.map(({ id, label }) => {
            const on = rules[id];
            const fired = state.sent.some((r) => r.questId === quest.id && r.trigger === id);
            return (
              <button
                key={id}
                type="button"
                role="switch"
                aria-checked={on}
                onClick={() => setRules(quest.id, { [id]: !on })}
                className={`flex min-h-16 items-center justify-between gap-3 border-4 border-ink p-3 text-left ${on ? "bg-gold" : "bg-white"}`}
              >
                <span>
                  <span className="block font-bold leading-tight">{label}</span>
                  {fired && <span className="block text-sm text-muted">Already sent</span>}
                </span>
                <span className="px-h text-[0.55rem]">{on ? "ON" : "OFF"}</span>
              </button>
            );
          })}
        </div>
        <label className="block">
          <span className="px-h text-[0.55rem]">Reminder note (prep tips)</span>
          <textarea
            rows={3}
            maxLength={240}
            value={rules.note}
            onChange={(e) => setRules(quest.id, { note: e.target.value })}
            className="px-input mt-2 py-2"
          />
        </label>
        {state.accepted.includes(quest.id) ? (
          <p className="border-l-4 border-gold pl-3 text-sm">You (sample donor) accepted this quest, so these alerts reach your bell.</p>
        ) : (
          <p className="border-l-4 border-brand pl-3 text-sm">
            You (sample donor) haven&apos;t accepted this quest, so your bell stays empty for it.{" "}
            <Link href={`/events/${quest.id}/register`} className="inline-flex min-h-11 items-center underline underline-offset-4">
              Accept it as a donor
            </Link>
          </p>
        )}
        <button
          type="button"
          onClick={() => {
            const sent = sendNow(quest.id);
            if (sent) showToast(`Reminder sent to ${sent.recipients} donors`);
          }}
          className="px-btn px-btn-brand w-full md:w-auto"
        >
          Send reminder now
        </button>
      </section>

      <section className="space-y-3 border-4 border-dashed border-maroon bg-white p-4" aria-labelledby="demo-title">
        <h2 id="demo-title" className="px-h text-[0.65rem] text-maroon">Demo time-skip (testing only)</h2>
        <p className="text-sm text-muted">
          Moves the app clock for <strong>{quest.title}</strong>. Rules that are switched on fire when their time arrives, once each.
        </p>
        <p className="font-bold">
          App clock: {now ? formatDateTime(now) : "..."} {state.offset !== 0 && "(skipped)"}
        </p>
        <div className="grid gap-3 sm:grid-cols-4">
          {autoTriggers.map(({ id }) => (
            <button key={id} type="button" onClick={() => jumpTo(dueAt(id, quest))} className="px-btn px-btn-gold px-2! text-[0.55rem]!">
              {jumpLabel[id]}
            </button>
          ))}
          <button type="button" onClick={() => jumpTo(null)} className="px-btn px-btn-light px-2! text-[0.55rem]!">
            Real time
          </button>
        </div>
        <button type="button" onClick={resetReminders} className="min-h-11 text-sm underline underline-offset-4">
          Reset reminder demo (clears accepted quests, rules and history)
        </button>
      </section>

      <section aria-labelledby="history-title" className="space-y-3">
        <h2 id="history-title" className="px-h text-xs">Sent reminders history</h2>
        {history.length === 0 ? (
          <p className="text-muted">Nothing sent yet.</p>
        ) : (
          <>
            <ul className="space-y-4 md:hidden">
              {history.map((r) => (
                <li key={r.id} className="px-card p-4">
                  <p className="px-h text-[0.5rem] text-brand">{formatDateTime(r.sentAt)} · {triggerLabel[r.trigger]}</p>
                  <h3 className="mt-1 font-bold">{findQuest(r.questId)?.title}</h3>
                  <p className="text-sm break-words">{r.message}</p>
                  <p className="text-sm text-muted">{r.recipients} recipients</p>
                </li>
              ))}
            </ul>
            <div className="px-card hidden overflow-x-auto md:block">
              <table className="w-full text-left">
                <thead className="px-h bg-ink text-[0.55rem] text-white">
                  <tr>
                    {["Sent", "Quest", "Message", "Recipients"].map((h) => (
                      <th key={h} scope="col" className="p-3 font-normal">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y-4 divide-blush">
                  {history.map((r) => (
                    <tr key={r.id} className="align-top">
                      <td className="p-3 whitespace-nowrap">
                        {formatDateTime(r.sentAt)}
                        <span className="block text-sm text-muted">{triggerLabel[r.trigger]}</span>
                      </td>
                      <td className="p-3 font-bold">{findQuest(r.questId)?.title}</td>
                      <td className="p-3 text-sm break-words">{r.message}</td>
                      <td className="p-3">{r.recipients}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>

      <div role="status" className="pointer-events-none fixed inset-x-4 bottom-32 z-20 flex justify-center lg:bottom-8">
        {toast && <p className="px-h border-4 border-ink bg-gold p-4 text-[0.6rem] leading-relaxed shadow-[6px_6px_0_#3a0f14]">{toast}</p>}
      </div>
    </div>
  );
}
