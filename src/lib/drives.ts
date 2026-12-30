"use client";

// Donor-side quest list: the sample quests plus the drives organisers have published
// (supabase/migrations/0014_published_drives.sql). Sign-ups for those drives are saved to the database
// (0015_drive_signups.sql) so the organiser can see them; sample quests stay in this browser.
import { useEffect, useMemo, useSyncExternalStore } from "react";
import { getTodayInMalaysia } from "@/lib/event-dates";
import { events as sampleEvents, type DonationEvent } from "@/lib/sample-data";
import { createClient } from "@/lib/supabase/client";

type State = { status: "loading" | "ready" | "error"; drives: DonationEvent[] };

const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
const INITIAL: State = { status: configured ? "loading" : "ready", drives: [] };

let state = INITIAL;
let latest = 0;
let watchingAuth = false;
const listeners = new Set<() => void>();

function set(next: State) {
  state = next;
  listeners.forEach((l) => l());
}

async function load() {
  const request = ++latest; // an older, slower reply must not overwrite a newer one
  try {
    const { data, error } = await createClient().rpc("published_drives");
    if (error || !data) throw new Error(error?.message ?? "No data");
    if (request !== latest) return;
    set({
      status: "ready",
      drives: data.map((d) => ({
        id: d.id,
        title: d.title,
        organiser: d.organiser,
        date: d.drive_date,
        location: d.location,
        slots: d.slots,
        registered: d.registered ?? 0,
        attended: 0,
        drive: {
          startTime: d.start_time.slice(0, 5),
          endTime: d.end_time.slice(0, 5),
          address: d.address,
          registrationDeadline: d.registration_deadline,
          contactName: d.contact_name,
          contactEmail: d.contact_email,
          contactPhone: d.contact_phone,
          description: d.description,
          donorInformation: d.donor_information,
          joined: d.joined ?? false,
        },
      })),
    });
  } catch {
    // Keep whatever loaded before; the quest board tells the donor something is missing.
    if (request === latest) set({ status: "error", drives: state.drives });
  }
}

// "Joined" belongs to one person, so reload when someone signs in or out.
function watchAuth() {
  if (watchingAuth || !configured) return;
  watchingAuth = true;
  createClient().auth.onAuthStateChange((event) => {
    // Deferred: Supabase calls made inside this callback can deadlock the auth client.
    if (event === "SIGNED_IN" || event === "SIGNED_OUT") setTimeout(() => void load(), 0);
  });
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  watchAuth();
  return () => {
    listeners.delete(listener);
  };
}

const useDriveState = () => useSyncExternalStore(subscribe, () => state, () => INITIAL);

/** undefined for sample quests; for a published drive, whether the signed-in donor has signed up. */
export function useDriveJoined(id: string) {
  return useDriveState().drives.find((d) => d.id === id)?.drive?.joined;
}

export const isSampleQuest = (id: string) => sampleEvents.some((e) => e.id === id);

const JOIN_ERRORS: Record<string, string> = {
  sign_in: "Please sign in to join this drive.",
  name_required: "Please enter a hero name.",
  not_found: "This drive is no longer available.",
  closed: "Registration for this drive has closed.",
  full: "This drive is full.",
  one_at_a_time: "You are already signed up for another upcoming drive. Cancel that one first.",
};

export async function joinDrive(driveId: string, heroName: string, bloodType: string | null) {
  const { error } = await createClient().rpc("join_drive", { p_drive_id: driveId, p_hero_name: heroName, p_blood_type: bloodType });
  await load();
  if (error) throw new Error(JOIN_ERRORS[error.message] ?? "Could not sign you up. Please try again.");
}

export async function leaveDrive(driveId: string) {
  const { error } = await createClient().rpc("leave_drive", { p_drive_id: driveId });
  await load();
  if (error) throw new Error("Could not cancel your sign-up. Please try again.");
}

/** Upcoming quests first (soonest at the top), then past ones. */
export function useQuestEvents() {
  const { status, drives } = useDriveState();

  // Reload whenever a page showing quests opens, so a newly published drive appears.
  useEffect(() => {
    if (configured) void load();
  }, []);

  const events = useMemo(() => {
    const today = getTodayInMalaysia();
    const all = [...sampleEvents, ...drives].sort((a, b) => a.date.localeCompare(b.date));
    return [...all.filter((e) => e.date >= today), ...all.filter((e) => e.date < today)];
  }, [drives]);

  return { events, status };
}

/** Organiser drives stop taking sign-ups after their registration deadline. */
export const isRegistrationClosed = (event: DonationEvent, today: string) =>
  Boolean(event.drive && today > event.drive.registrationDeadline);
