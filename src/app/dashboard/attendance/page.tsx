// Owner: Nufah. Buyer UI: registration vs attendance.
import Link from "next/link";
import SignOutButton from "./SignOutButton";
import { events as sampleEvents } from "@/lib/sample-data";
import { createClient } from "@/lib/supabase/server";

type AttendanceRow = {
  id: string;
  title: string;
  date: string;
  slots: number;
  registered: number;
  attended: number;
};

// Row shape of the public.event_attendance view (supabase/migrations/0003_attendance.sql).
type AttendanceViewRow = {
  event_id: string;
  title: string;
  starts_at: string;
  slots: number;
  registered: number;
  attended: number;
};

const sampleRows: AttendanceRow[] = sampleEvents.map(({ id, title, date, slots, registered, attended }) => ({
  id, title, date, slots, registered, attended,
}));

// Live data when Supabase is configured and the signed-in user organises events;
// otherwise (no env, not signed in, no events, query error) show the sample data.
type Status = "unconfigured" | "signed-out" | "no-events" | "live";

async function loadAttendance(): Promise<{ rows: AttendanceRow[]; live: boolean; status: Status }> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return { rows: sampleRows, live: false, status: "unconfigured" };
  }
  try {
    const supabase = await createClient();
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) return { rows: sampleRows, live: false, status: "signed-out" };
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

function sumRows(rows: AttendanceRow[]) {
  return rows.reduce(
    (acc, event) => ({
      registered: acc.registered + event.registered,
      attended: acc.attended + event.attended,
    }),
    { registered: 0, attended: 0 },
  );
}

function formatEventDate(date: string) {
  return new Intl.DateTimeFormat("en-MY", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));
}

export default async function AttendancePage() {
  const { rows: events, live, status } = await loadAttendance();
  const recordedEvents = events.filter((event) => event.attended > 0);
  const totals = sumRows(events);
  const recordedTotals = sumRows(recordedEvents);
  const showUpRate = recordedTotals.registered
    ? Math.round((recordedTotals.attended / recordedTotals.registered) * 100)
    : null;

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="px-h text-sm md:text-lg">Registration vs attendance</h1>
        <p className="text-muted">
          Compare sign-ups with check-ins.{" "}
          {live ? "Showing live data for your organisation." : "This report uses sample data."}
        </p>
        {status === "signed-out" && (
          <Link href="/login" className="px-btn px-btn-brand inline-block">
            Sign in as organiser
          </Link>
        )}
        {status === "no-events" && (
          <p className="text-sm text-muted">
            You are signed in, but no events belong to your organisation yet, so sample data is shown.
          </p>
        )}
        {(status === "live" || status === "no-events") && <SignOutButton />}
      </header>

      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4" aria-label="Attendance summary">
        <div className="px-card p-4">
          <p className="px-h text-[0.5rem] text-muted">Registered</p>
          <p className="px-h mt-2 text-lg">{totals.registered}</p>
          <p className="mt-2 text-sm text-muted">Across all events</p>
        </div>
        <div className="px-card p-4">
          <p className="px-h text-[0.5rem] text-muted">Attended</p>
          <p className="px-h mt-2 text-lg">{totals.attended}</p>
          <p className="mt-2 text-sm text-muted">Check-ins recorded</p>
        </div>
        <div className="px-card p-4">
          <p className="px-h text-[0.5rem] text-muted">Show-up rate</p>
          <p className="px-h mt-2 text-lg">{showUpRate === null ? "—" : `${showUpRate}%`}</p>
          <p className="mt-2 text-sm text-muted">Events with check-ins only</p>
        </div>
        <div className="px-card p-4">
          <p className="px-h text-[0.5rem] text-muted">Attendance reported</p>
          <p className="px-h mt-2 text-lg">
            {recordedEvents.length}/{events.length}
          </p>
          <p className="mt-2 text-sm text-muted">Events with check-ins</p>
        </div>
      </section>

      <p className="text-sm text-muted">
        Events without recorded check-ins are excluded from the show-up rate.
      </p>

      <section aria-label="Event attendance details">
        <div className="space-y-4 md:hidden">
          {events.map((event) => {
            const hasCheckIns = event.attended > 0;
            const eventRate = hasCheckIns && event.registered > 0
              ? Math.round((event.attended / event.registered) * 100)
              : null;

            return (
              <article key={event.id} className="px-card space-y-4 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-bold">{event.title}</h2>
                    <p className="mt-1 text-sm text-muted">{formatEventDate(event.date)}</p>
                  </div>
                  <span
                    className={`px-h shrink-0 border-2 border-ink px-2 py-1 text-[0.4rem] ${
                      hasCheckIns ? "bg-gold" : "bg-blush"
                    }`}
                  >
                    {hasCheckIns ? "Recorded" : "Awaiting data"}
                  </span>
                </div>
                <dl className="grid grid-cols-3 gap-2 border-t-4 border-blush pt-3">
                  <div>
                    <dt className="whitespace-nowrap text-xs text-muted">Registered</dt>
                    <dd className="px-h mt-1 whitespace-nowrap text-[0.55rem]">
                      {event.registered}/{event.slots}
                    </dd>
                  </div>
                  <div>
                    <dt className="whitespace-nowrap text-xs text-muted">Attended</dt>
                    <dd className="px-h mt-1 whitespace-nowrap text-[0.55rem]">
                      {hasCheckIns ? event.attended : "—"}
                    </dd>
                  </div>
                  <div>
                    <dt className="whitespace-nowrap text-xs text-muted">Show-up</dt>
                    <dd className="px-h mt-1 whitespace-nowrap text-[0.55rem]">
                      {eventRate === null ? "—" : `${eventRate}%`}
                    </dd>
                  </div>
                </dl>
                {!hasCheckIns && (
                  <p className="text-sm text-muted">No attendance data has been recorded yet.</p>
                )}
              </article>
            );
          })}
        </div>

        <div className="px-card hidden overflow-x-auto md:block">
          <table className="w-full text-left">
            <caption className="sr-only">
              Registrations and recorded attendance for each sample event
            </caption>
            <thead className="px-h bg-ink text-[0.55rem] text-white">
              <tr>
                {["Event", "Date", "Registered", "Attended", "Show-up", "Status"].map((heading) => (
                  <th key={heading} scope="col" className="p-4 font-normal">
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y-4 divide-blush">
              {events.map((event) => {
                const hasCheckIns = event.attended > 0;
                const eventRate = hasCheckIns && event.registered > 0
                  ? Math.round((event.attended / event.registered) * 100)
                  : null;

                return (
                  <tr key={event.id}>
                    <th scope="row" className="p-4 text-left font-bold">
                      {event.title}
                    </th>
                    <td className="whitespace-nowrap p-4">{formatEventDate(event.date)}</td>
                    <td className="whitespace-nowrap p-4">
                      {event.registered} / {event.slots}
                    </td>
                    <td className="p-4">{hasCheckIns ? event.attended : "—"}</td>
                    <td className="p-4">{eventRate === null ? "—" : `${eventRate}%`}</td>
                    <td className="p-4">{hasCheckIns ? "Recorded" : "Awaiting data"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
