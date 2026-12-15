"use client";

// Saves the donor's game state (accepted quests, hero and shop choices, First-Quest progress) to their
// account, so it follows them to any device, and keeps one person's progress from leaking to the next
// person who uses the same browser. Invisible: renders nothing.
import { useEffect } from "react";
import { clearAdminFlag } from "@/lib/admin-flag";
import { createClient } from "@/lib/supabase/client";

const KEYS = ["bq.reminders.v1", "bq.hero.v1", "bq.firsttimer.v1"];
const OWNER_KEY = "bq.account.owner"; // which account the data in this browser belongs to

const snapshot = () => {
  const out: Record<string, string> = {};
  for (const k of KEYS) {
    const v = window.localStorage.getItem(k);
    if (v !== null) out[k] = v;
  }
  return out;
};

// The stores re-read when they see a "storage" event for their key.
const refreshStores = () => KEYS.forEach((key) => window.dispatchEvent(new StorageEvent("storage", { key })));

function applyState(state: Record<string, string>) {
  for (const k of KEYS) {
    if (typeof state[k] === "string") window.localStorage.setItem(k, state[k]);
    else window.localStorage.removeItem(k);
  }
  refreshStores();
}

export default function AccountSync() {
  useEffect(() => {
    const supabase = createClient();
    let timer: number | undefined;
    let userId: string | null = null;
    let lastPushed = "";

    async function push() {
      if (!userId) return;
      const state = snapshot();
      const json = JSON.stringify(state);
      if (json === lastPushed) return;
      const { error } = await supabase.from("donor_state").upsert({ profile_id: userId, state, updated_at: new Date().toISOString() });
      if (!error) lastPushed = json;
    }

    async function begin() {
      window.clearInterval(timer);
      const { data: { session } } = await supabase.auth.getSession();
      const user = session?.user;
      if (!user) return;
      userId = user.id;

      const { data: row } = await supabase.from("donor_state").select("state").eq("profile_id", user.id).maybeSingle();
      const saved = row?.state ?? null;
      const owner = window.localStorage.getItem(OWNER_KEY);
      const hasLocal = Object.keys(snapshot()).length > 0;

      let loadedFromAccount = false;
      if (owner && owner !== user.id) {
        // Another person's data is in this browser: never show it. Start from this account's saved state.
        applyState(saved ?? {});
        loadedFromAccount = true;
      } else if (!owner && saved) {
        applyState(saved); // first sign-in on this browser: the account's saved state wins
        loadedFromAccount = true;
      } else if (owner === user.id && saved && !hasLocal) {
        applyState(saved); // same person, nothing local (e.g. storage was cleared): restore
        loadedFromAccount = true;
      }
      // else: no owner yet and nothing saved, so this account adopts what is already on this browser.
      window.localStorage.setItem(OWNER_KEY, user.id);

      lastPushed = loadedFromAccount ? JSON.stringify(snapshot()) : "";
      void push();
      timer = window.setInterval(() => void push(), 3000);
    }

    void begin();
    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") {
        clearAdminFlag();
        window.clearInterval(timer);
        userId = null;
        lastPushed = "";
        KEYS.forEach((k) => window.localStorage.removeItem(k));
        window.localStorage.removeItem(OWNER_KEY);
        refreshStores();
      } else if (event === "SIGNED_IN") {
        setTimeout(() => void begin(), 0);
      }
    });
    return () => {
      window.clearInterval(timer);
      sub.subscription.unsubscribe();
    };
  }, []);

  return null;
}
