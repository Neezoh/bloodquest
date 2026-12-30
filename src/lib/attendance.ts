// Attendance numbers for the organiser screens (Organiser HQ and Registration vs attendance).
// Server-side only: reads the signed-in organiser's rows from the public.event_attendance view
// (supabase/migrations/0003_attendance.sql) and falls back to the sample data otherwise.
import { events as sampleEvents } from "@/lib/sample-data";
import { createClient } from "@/lib/supabase/server";

export type AttendanceRow = {
  id: string;
  title: string;
  date: string;
  slots: number;
  registered: number;
  attended: number;
};

// Row shape of the public.event_attendance view.
type AttendanceViewRow = {
  event_id: string;
  title: string;
  starts_at: string;
  slots: number;
  registered: number;
  attended: number;
};

export const sampleRows: AttendanceRow[] = sampleEvents.map(({ id, title, date, slots, registered, attended }) => ({
  id, title, date, slots, registered, attended,
}));

// Live data when Supabase is configured and the signed-in user organises events;
// otherwise (no env, not signed in, no events, query error) show the sample data.
export type AttendanceStatus = "unconfigured" | "signed-out" | "no-events" | "live";

/** One of the organiser's own drives, with the donors who signed up. */
export type DriveSignups = {
  id: string;
  title: string;
  date: string;
  slots: number;
  people: { name: string; bloodType: string | null }[];
};

type Attendance = {
  rows: AttendanceRow[];
  live: boolean;
  status: AttendanceStatus;
  drives: DriveSignups[];
  /** Set when the organiser has drives but their sign-ups could not be read. */
  signupsFailed?: boolean;
};

export async function loadAttendance(): Promise<Attendance> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return { rows: sampleRows, live: false, status: "unconfigured", drives: [] };
  }
  try {
    const supabase = await createClient();
    // getClaims verifies the token locally, so it costs no round trip to Supabase. RLS still guards the data query.
    const { data: claimsData } = await supabase.auth.getClaims();
    const userId = claimsData?.claims?.sub;
    if (!userId) return { rows: sampleRows, live: false, status: "signed-out", drives: [] };
    const [events, own, signups] = await Promise.all([
      supabase
        .from("event_attendance")
        .select("event_id,title,starts_at,slots,registered,attended")
        .order("starts_at", { ascending: true }),
      supabase.from("mobile_blood_drives").select("id,title,drive_date,slots").eq("created_by", userId),
      supabase.rpc("organiser_drive_signups"),
    ]);
    const signupsFailed = Boolean(signups.error) && Boolean(own.data?.length);
    const drives: DriveSignups[] = signups.error
      ? []
      : (own.data ?? []).map((d) => ({
          id: d.id,
          title: d.title,
          date: d.drive_date,
          slots: d.slots,
          people: (signups.data ?? [])
            .filter((s) => s.drive_id === d.id)
            .map((s) => ({ name: s.hero_name, bloodType: s.blood_type })),
        }));
    const rows: AttendanceRow[] = [
      ...((events.data ?? []) as AttendanceViewRow[]).map((r) => ({
        id: r.event_id,
        title: r.title,
        date: r.starts_at.slice(0, 10),
        slots: r.slots,
        registered: r.registered,
        attended: r.attended,
      })),
      // Check-in is not built for drives yet, so none are marked attended.
      ...drives.map((d) => ({ id: d.id, title: d.title, date: d.date, slots: d.slots, registered: d.people.length, attended: 0 })),
    ].sort((a, b) => a.date.localeCompare(b.date));
    drives.sort((a, b) => a.date.localeCompare(b.date));
    if (rows.length === 0) return { rows: sampleRows, live: false, status: "no-events", drives, signupsFailed };
    return { rows, live: true, status: "live", drives, signupsFailed };
  } catch {
    return { rows: sampleRows, live: false, status: "unconfigured", drives: [] };
  }
}

export function sumRows(rows: AttendanceRow[]) {
  return rows.reduce(
    (acc, event) => ({
      registered: acc.registered + event.registered,
      attended: acc.attended + event.attended,
    }),
    { registered: 0, attended: 0 },
  );
}
