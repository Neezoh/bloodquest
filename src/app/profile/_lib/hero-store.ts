// Owner: Grace. Hero page state for the prototype, kept in localStorage.
// Swap this one module for Supabase later; components only use useHero() and the actions below.
//
// Points are derived, never stored as a balance:
//   earned    = donations * POINTS_PER_DONATION + DEMO_BONUS_POINTS
//   spendable = earned - sum of purchase costs
// LEVEL and DONATIONS come from donor data and are never written here, so spending cannot lower them.
import { useSyncExternalStore } from "react";
import { firstTimerBonus, useFirstTimerBonus } from "@/lib/first-timer/store";
import { donorStats, getDonorSnapshot, useDonor } from "@/lib/donor";
import { DEFAULT_HERO_ID, findHero, isUnlocked } from "./heroes";
import { findItem, type CosmeticKind, type ShopItem } from "./shop";

export const POINTS_PER_DONATION = 100;
/** Extra starting balance so demos can try more of the shop. Set to 0 for real use. */
export const DEMO_BONUS_POINTS = 200;

export type Purchase = { id: string; itemId: string; cost: number; code?: string; at: string };

export type HeroState = {
  heroId: string;
  owned: string[];
  equipped: Partial<Record<CosmeticKind, string>>;
  purchases: Purchase[];
};

const KEY = "bq.hero.v1";
const DEFAULT_STATE: HeroState = { heroId: DEFAULT_HERO_ID, owned: [], equipped: {}, purchases: [] };

const listeners = new Set<() => void>();
let cachedRaw: string | null | undefined;
let cached: HeroState = DEFAULT_STATE;

/**
 * Drops items no longer in the catalogue (e.g. the retired frames, titles and card themes).
 * Their purchases leave the ledger too, so those points are refunded to the spendable balance.
 */
function sanitize(s: HeroState): HeroState {
  const known = (id: string) => findItem(id) !== undefined;
  const owned = s.owned.filter(known);
  const equipped: HeroState["equipped"] = {};
  for (const [kind, id] of Object.entries(s.equipped ?? {})) {
    const item = id ? findItem(id) : undefined;
    if (item?.category === "upgrade" && item.kind === kind && owned.includes(item.id)) equipped[item.kind] = item.id;
  }
  return { ...s, owned, equipped, purchases: s.purchases.filter((p) => known(p.itemId)) };
}

function read(): HeroState {
  const raw = window.localStorage.getItem(KEY);
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    try {
      cached = raw ? sanitize({ ...DEFAULT_STATE, ...(JSON.parse(raw) as Partial<HeroState>) }) : DEFAULT_STATE;
    } catch {
      cached = DEFAULT_STATE;
    }
  }
  return cached;
}

function write(next: HeroState) {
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

/** `extra` is the one-time First-Timer Quest bonus (see src/lib/first-timer/store.ts). */
export function earnedPoints(extra = 0, donations = getDonorSnapshot().donations) {
  return donations * POINTS_PER_DONATION + DEMO_BONUS_POINTS + extra;
}

export function spendablePoints(state: HeroState, extra = 0, donations = getDonorSnapshot().donations) {
  const spent = state.purchases.reduce((sum, p) => sum + p.cost, 0);
  return Math.max(0, earnedPoints(extra, donations) - spent);
}

export function useHero() {
  const state = useSyncExternalStore(subscribe, read, () => DEFAULT_STATE);
  const extra = useFirstTimerBonus();
  const { donations } = useDonor();
  return { state, earned: earnedPoints(extra, donations), spendable: spendablePoints(state, extra, donations) };
}

// ---- actions ----

export function equipHero(id: string) {
  const hero = findHero(id);
  if (hero.id !== id || !isUnlocked(hero, donorStats(getDonorSnapshot()))) return false;
  write({ ...read(), heroId: id });
  return true;
}

const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
function voucherCode() {
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  const chars = [...bytes].map((b) => CODE_CHARS[b % CODE_CHARS.length]).join("");
  return `BQ-${chars.slice(0, 4)}-${chars.slice(4)}`;
}

export type BuyResult = { ok: true; purchase: Purchase } | { ok: false; error: string };

export function buy(item: ShopItem): BuyResult {
  const state = read();
  if (item.category === "upgrade" && state.owned.includes(item.id)) return { ok: false, error: "Already owned" };
  if (spendablePoints(state, firstTimerBonus()) < item.cost) return { ok: false, error: "Not enough points" };

  const purchase: Purchase = {
    id: crypto.randomUUID(),
    itemId: item.id,
    cost: item.cost,
    code: item.category === "reward" ? voucherCode() : undefined,
    at: new Date().toISOString(),
  };
  const next: HeroState = { ...state, purchases: [...state.purchases, purchase] };
  if (item.category === "upgrade") {
    next.owned = [...state.owned, item.id];
    next.equipped = { ...state.equipped, [item.kind]: item.id };
  }
  write(next);
  return { ok: true, purchase };
}

/** Equip an owned cosmetic, or pass null to go back to the default. */
export function equip(kind: CosmeticKind, id: string | null) {
  const state = read();
  if (id !== null && !state.owned.includes(id)) return false;
  const equipped = { ...state.equipped };
  if (id === null) delete equipped[kind];
  else equipped[kind] = id;
  write({ ...state, equipped });
  return true;
}

export function resetDemo() {
  window.localStorage.removeItem(KEY);
  listeners.forEach((l) => l());
}
