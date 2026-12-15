"use client";

// The signed-in donor, read from their BloodQuest account (profiles + registrations).
// Replaces the made-up sample donor: name and blood type come from the profile, donations
// from check-ins the organisers recorded, level from donations.
import { useSyncExternalStore } from "react";
import { createClient } from "@/lib/supabase/client";
import type { BloodType } from "@/lib/sample-data";

export const DONATIONS_PER_LEVEL = 5;
export const BLOOD_TYPES: BloodType[] = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

export type DonorSnapshot = {
  status: "loading" | "signed-out" | "ready";
  userId: string | null;
  name: string;
  bloodType: BloodType | null;
  /** Whether other players can open this person's profile. */
  publicProfile: boolean;
  /** Check-ins an organiser has recorded for this donor. */
  donations: number;
  /** Date (YYYY-MM-DD) of the latest recorded donation, or null if none yet. */
  lastDonation: string | null;
};

const LOADING: DonorSnapshot = { status: "loading", userId: null, name: "Hero", bloodType: null, publicProfile: true, donations: 0, lastDonation: null };
const SIGNED_OUT: DonorSnapshot = { ...LOADING, status: "signed-out" };

export const levelFor = (donations: number) => 1 + Math.floor(donations / DONATIONS_PER_LEVEL);
export const donorStats = (d: Pick<DonorSnapshot, "donations">) => ({
  level: levelFor(d.donations),
  donations: d.donations,
  /** Donations made toward the next level (0 to nextLevelAt - 1). */
  intoLevel: d.donations % DONATIONS_PER_LEVEL,
  nextLevelAt: DONATIONS_PER_LEVEL,
});

let snapshot: DonorSnapshot = LOADING;
let started = false;
const listeners = new Set<() => void>();

function set(next: DonorSnapshot) {
  snapshot = next;
  listeners.forEach((l) => l());
}

async function load() {
  const supabase = createClient();
  const { data: { session } } = await supabase.auth.getSession();
  const user = session?.user;
  if (!user) return set(SIGNED_OUT);

  const [{ data: profile }, { data: privacy }, { data: regs }] = await Promise.all([
    supabase.from("profiles").select("nickname, blood_type").eq("id", user.id).maybeSingle(),
    // Separate query: if the privacy column has not been added to the database yet, this fails alone and the rest still loads.
    supabase.from("profiles").select("public_profile").eq("id", user.id).maybeSingle(),
    supabase.from("registrations").select("event_id").eq("profile_id", user.id).eq("attended", true),
  ]);

  const metaName = typeof user.user_metadata?.nickname === "string" ? user.user_metadata.nickname.trim() : "";
  // Accounts made before the sign-up trigger existed have no profile row yet: create it.
  if (!profile) await supabase.from("profiles").upsert({ id: user.id, nickname: metaName || null }, { onConflict: "id", ignoreDuplicates: true });

  let lastDonation: string | null = null;
  const eventIds = (regs ?? []).map((r) => r.event_id);
  if (eventIds.length > 0) {
    const { data: events } = await supabase.from("events").select("starts_at").in("id", eventIds).order("starts_at", { ascending: false }).limit(1);
    lastDonation = events?.[0]?.starts_at?.slice(0, 10) ?? null;
  }

  const stored = profile?.blood_type;
  set({
    status: "ready",
    userId: user.id,
    name: profile?.nickname?.trim() || metaName || user.email?.split("@")[0] || "Hero",
    bloodType: BLOOD_TYPES.includes(stored as BloodType) ? (stored as BloodType) : null,
    publicProfile: privacy?.public_profile ?? true,
    donations: eventIds.length,
    lastDonation,
  });
}

function start() {
  if (started || typeof window === "undefined") return;
  started = true;
  void load();
  // Defer: Supabase calls made inside this callback can deadlock the auth client.
  createClient().auth.onAuthStateChange(() => setTimeout(() => void load(), 0));
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  start();
  return () => {
    listeners.delete(listener);
  };
}

export function useDonor() {
  return useSyncExternalStore(subscribe, () => snapshot, () => LOADING);
}

/** For code outside React components (the hero store). */
export const getDonorSnapshot = () => snapshot;

export async function savePublicProfile(value: boolean) {
  const { userId } = snapshot;
  if (!userId) return { ok: false as const, error: "Sign in to change this." };
  const { error } = await createClient().from("profiles").update({ public_profile: value }).eq("id", userId);
  if (error) return { ok: false as const, error: "Could not save. Please try again." };
  set({ ...snapshot, publicProfile: value });
  return { ok: true as const };
}

export async function saveBloodType(bloodType: BloodType | null) {
  const { userId } = snapshot;
  if (!userId) return { ok: false as const, error: "Sign in to save your blood type." };
  const { error } = await createClient().from("profiles").update({ blood_type: bloodType }).eq("id", userId);
  if (error) return { ok: false as const, error: "Could not save your blood type. Please try again." };
  set({ ...snapshot, bloodType });
  return { ok: true as const };
}
