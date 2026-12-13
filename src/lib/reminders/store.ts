// Owner: Grace. Two-way reminder state for the prototype, kept in localStorage so it syncs
// between tabs of one browser. Swap this module for Supabase later.
// Privacy: only quest ids are stored for acceptance, never a donor's name or blood type.
import { useSyncExternalStore } from "react";
import { autoTriggers, DEFAULT_NOTE, findQuest, isDue, messageFor, quests, type AutoTrigger, type Quest, type Trigger } from "./quests";

export type Rules = Record<AutoTrigger, boolean> & { note: string };

export type Reminder = {
  id: string;
  questId: string;
  trigger: Trigger;
  message: string;
  recipients: number;
  /** Time on the (possibly demo) clock. */
  sentAt: number;
};

export type ReminderState = {
  accepted: string[];
  rules: Record<string, Rules>;
  sent: Reminder[];
  read: string[];
  /** Demo time-skip: milliseconds added to the real clock. */
  offset: number;
};

const KEY = "bq.reminders.v1";
const EMPTY: ReminderState = { accepted: [], rules: {}, sent: [], read: [], offset: 0 };
const NO_RULES: Rules = { "24h": false, "3h": false, post: false, note: DEFAULT_NOTE };

const listeners = new Set<() => void>();
let cachedRaw: string | null | undefined;
let cached = EMPTY;

function read(): ReminderState {
  const raw = window.localStorage.getItem(KEY);
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    try {
      cached = raw ? { ...EMPTY, ...(JSON.parse(raw) as Partial<ReminderState>) } : EMPTY;
    } catch {
      cached = EMPTY;
    }
  }
  return cached;
}

function write(next: ReminderState) {
  window.localStorage.setItem(KEY, JSON.stringify(next));
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY || e.key === null) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function useReminders() {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

// ---- clock ----

function tick(listener: () => void) {
  const id = window.setInterval(listener, 1000);
  return () => window.clearInterval(id);
}

/** Current time on the demo clock; 0 while server rendering. */
export function useNow() {
  const real = useSyncExternalStore(tick, () => Math.floor(Date.now() / 1000) * 1000, () => 0);
  const { offset } = useReminders();
  return real ? real + offset : 0;
}

// ---- selectors ----

export const rulesFor = (state: ReminderState, questId: string): Rules => ({ ...NO_RULES, ...state.rules[questId] });

export const recipientCount = (state: ReminderState, quest: Quest) => quest.registered + (state.accepted.includes(quest.id) ? 1 : 0);

/** Every reminder for a quest the donor has accepted, including ones sent before they accepted. */
export const inbox = (state: ReminderState) => state.sent.filter((r) => state.accepted.includes(r.questId)).reverse();

// ---- actions ----

function dispatch(state: ReminderState, quest: Quest, trigger: Trigger, now: number): ReminderState {
  const reminder: Reminder = {
    id: `${Date.now().toString(36)}-${state.sent.length}`,
    questId: quest.id,
    trigger,
    message: messageFor(trigger, quest, rulesFor(state, quest.id).note.trim() || DEFAULT_NOTE),
    recipients: recipientCount(state, quest),
    sentAt: now,
  };
  return { ...state, sent: [...state.sent, reminder] };
}

/** Fires every enabled rule that is due and has not fired yet. Safe to call repeatedly. */
export function runAutoReminders() {
  let state = read();
  const before = state.sent.length;
  const now = Date.now() + state.offset;
  for (const quest of quests) {
    const rules = rulesFor(state, quest.id);
    for (const { id } of autoTriggers) {
      if (!rules[id] || !isDue(id, quest, now)) continue;
      if (state.sent.some((r) => r.questId === quest.id && r.trigger === id)) continue;
      state = dispatch(state, quest, id, now);
    }
  }
  if (state.sent.length !== before) write(state);
}

export function sendNow(questId: string) {
  const quest = findQuest(questId);
  if (!quest) return null;
  const state = read();
  const next = dispatch(state, quest, "manual", Date.now() + state.offset);
  write(next);
  return next.sent[next.sent.length - 1];
}

export function setRules(questId: string, patch: Partial<Rules>) {
  const state = read();
  write({ ...state, rules: { ...state.rules, [questId]: { ...rulesFor(state, questId), ...patch } } });
  runAutoReminders();
}

export function jumpTo(time: number | null) {
  write({ ...read(), offset: time === null ? 0 : time - Date.now() });
  runAutoReminders();
}

export function acceptQuest(questId: string) {
  const state = read();
  if (state.accepted.includes(questId)) return;
  write({ ...state, accepted: [...state.accepted, questId] });
}

/** Drops an accepted quest (the donor cancelled it). Its alerts leave the bell too. */
export function cancelQuest(questId: string) {
  const state = read();
  if (!state.accepted.includes(questId)) return;
  write({ ...state, accepted: state.accepted.filter((id) => id !== questId) });
}

export function markRead(ids: string[]) {
  const state = read();
  write({ ...state, read: [...new Set([...state.read, ...ids])] });
}

export function resetReminders() {
  window.localStorage.removeItem(KEY);
  listeners.forEach((l) => l());
}
