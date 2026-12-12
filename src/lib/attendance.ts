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

export async function loadAttendance(): Promise<{ rows: AttendanceRow[]; live: boolean; status: AttendanceStatus }> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return { rows: sampleRows, live: false, status: "unconfigured" };
  }
  try {
    const supabase = await createClient();
    // getClaims verifies the token locally, so it costs no round trip to Supabase. RLS still guards the data query.
    const { data: claimsData } = await supabase.auth.getClaims();
    if (!claimsData?.claims) return { rows: sampleRows, live: false, status: "signed-out" };
    const { data, error } = await supabase
      .from("event_attendance")
      .select("event_id,title,starts_at,slots,registered,attended")
      .order("starts_at", { ascending: true });
    if (error || !data || data.length === 0) return { rows: sampleRows, live: false, status: "no-events" };
    return {
      live: true,
      status: "live",
      rows: (data as AttendanceViewRow[]).map((r) => ({
        id: r.event_id,
        title: r.title,
        date: r.starts_at.slice(0, 10),
        slots: r.slots,
        registered: r.registered,
        attended: r.attended,
      })),
    };
  } catch {
    return { rows: sampleRows, live: false, status: "unconfigured" };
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
