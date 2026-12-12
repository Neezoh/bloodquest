// First-Timer Quest state for the prototype, kept in localStorage (key "bq.firsttimer.v1").
// Swap this one module for Supabase later; components only use useFirstTimer() and the actions below.
// Stores only progress flags and scores, never a donor's name, blood type, or eligibility answers.
import { useSyncExternalStore } from "react";
import type { Outcome } from "./eligibility";

/** Demo Quest Points granted once for finishing all three stages. The Hero store adds them to its balance. */
export const FIRST_TIMER_BONUS = 100;

export type FirstTimerState = {
  /** Demo switch: treat the signed-in donor as a first-time donor (makes the home banner prominent). */
  mode: boolean;
  /** All three stages finished. */
  completed: boolean;
  bestScore: number;
  bestStreak: number;
  bonusClaimed: boolean;
  /** Stage 1 result label (set once the check has been taken, whatever the outcome). */
  eligibility: Outcome | null;
  walkthroughDone: boolean;
  mythDone: boolean;
};

const KEY = "bq.firsttimer.v1";
const DEFAULT_STATE: FirstTimerState = {
  mode: false,
  completed: false,
  bestScore: 0,
  bestStreak: 0,
  bonusClaimed: false,
  eligibility: null,
  walkthroughDone: false,
  mythDone: false,
};

const listeners = new Set<() => void>();
let cachedRaw: string | null | undefined;
let cached: FirstTimerState = DEFAULT_STATE;

function read(): FirstTimerState {
  const raw = window.localStorage.getItem(KEY);
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    try {
      cached = raw ? { ...DEFAULT_STATE, ...(JSON.parse(raw) as Partial<FirstTimerState>) } : DEFAULT_STATE;
    } catch {
      cached = DEFAULT_STATE;
    }
  }
  return cached;
}

function write(next: FirstTimerState) {
  window.localStorage.setItem(KEY, JSON.stringify(next));
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function useFirstTimer() {
  return useSyncExternalStore(subscribe, read, () => DEFAULT_STATE);
}

/** Which stages are done. A `completed` flag from an earlier version counts as all three. */
export function stageDone(s: FirstTimerState) {
  return { check: s.eligibility !== null || s.completed, walk: s.walkthroughDone || s.completed, game: s.mythDone || s.completed };
}

const bonusOf = (s: FirstTimerState) => (s.bonusClaimed ? FIRST_TIMER_BONUS : 0);

/** Bonus points for components (0 on the server and before the quest is finished). */
export function useFirstTimerBonus() {
  return useSyncExternalStore(subscribe, () => bonusOf(read()), () => 0);
}

/** Bonus points for event handlers (client only). */
export function firstTimerBonus() {
  return bonusOf(read());
}

/** Current state for event handlers (client only). */
export function getFirstTimer() {
  return read();
}

// ---- actions ----

export function setFirstTimerMode(mode: boolean) {
  write({ ...read(), mode });
}

export type StageResult = { all: boolean; newBonus: boolean };

/** Applies a stage update. When this makes all three stages done, the quest completes and the bonus is granted once. */
function update(patch: Partial<FirstTimerState>): StageResult {
  const before = read();
  let next: FirstTimerState = { ...before, ...patch };
  const d = stageDone(next);
  const all = d.check && d.walk && d.game;
  const newBonus = all && !before.bonusClaimed;
  if (all) next = { ...next, completed: true, bonusClaimed: true };
  write(next);
  return { all, newBonus };
}

export const recordEligibility = (outcome: Outcome) => update({ eligibility: outcome });
export const finishWalkthrough = () => update({ walkthroughDone: true });
export function finishMythBuster(score: number, streak: number) {
  const s = read();
  return update({ mythDone: true, bestScore: Math.max(s.bestScore, score), bestStreak: Math.max(s.bestStreak, streak) });
}

/** Demo reset: forget progress and the bonus, but keep the first-time donor switch. */
export function resetFirstTimer() {
  write({ ...DEFAULT_STATE, mode: read().mode });
}
