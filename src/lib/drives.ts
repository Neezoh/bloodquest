"use client";

// Donor-side quest list: the sample quests plus the drives organisers have published
// (supabase/migrations/0014_published_drives.sql).
import { useEffect, useMemo, useSyncExternalStore } from "react";
import { getTodayInMalaysia } from "@/lib/event-dates";
import { events as sampleEvents, type DonationEvent } from "@/lib/sample-data";
import { createClient } from "@/lib/supabase/client";

type State = { status: "loading" | "ready" | "error"; drives: DonationEvent[] };

const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
const INITIAL: State = { status: configured ? "loading" : "ready", drives: [] };

let state = INITIAL;
let pending: Promise<void> | null = null;
const listeners = new Set<() => void>();

function set(next: State) {
  state = next;
  listeners.forEach((l) => l());
}

async function load() {
  try {
    const { data, error } = await createClient().rpc("published_drives");
    if (error || !data) throw new Error(error?.message ?? "No data");
    set({
      status: "ready",
      drives: data.map((d) => ({
        id: d.id,
        title: d.title,
        organiser: d.organiser,
        date: d.drive_date,
        location: d.location,
        slots: d.slots,
        // Sign-ups are not sent to the database yet, so there is no count to show.
        registered: 0,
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
        },
      })),
    });
  } catch {
    // Keep whatever loaded before; the quest board tells the donor something is missing.
    set({ status: "error", drives: state.drives });
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Upcoming quests first (soonest at the top), then past ones. */
export function useQuestEvents() {
  const { status, drives } = useSyncExternalStore(subscribe, () => state, () => INITIAL);

  // Reload whenever a page showing quests opens, so a newly published drive appears.
  useEffect(() => {
    if (!configured || pending) return;
    pending = load().finally(() => {
      pending = null;
    });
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
