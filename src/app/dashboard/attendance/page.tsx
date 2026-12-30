// Owner: Nufah. Buyer UI: registration vs attendance.
import Link from "next/link";
import SignOutButton from "./SignOutButton";
import { loadAttendance, sumRows } from "@/lib/attendance";
import QuestOutcomeControls from "@/components/QuestOutcomeControls";
import { events as sampleQuests } from "@/lib/sample-data";

function formatEventDate(date: string) {
  return new Intl.DateTimeFormat("en-MY", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));
}

export default async function AttendancePage() {
  const { rows: events, live, status, drives, signupsFailed } = await loadAttendance();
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
              Registrations and recorded attendance for each event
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

      {signupsFailed && (
        <p className="border-4 border-ink bg-blush p-4 text-maroon" role="alert">
          Could not load your drive sign-ups. Please refresh the page.
        </p>
      )}

      {drives.length > 0 && (
        <section className="space-y-4" aria-labelledby="signups-title">
          <h2 id="signups-title" className="px-h text-xs md:text-sm">Drive sign-ups</h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {drives.map((drive) => (
              <article key={drive.id} className="px-card space-y-3 p-4">
                <div>
                  <h3 className="font-bold">{drive.title}</h3>
                  <p className="mt-1 text-sm text-muted">
                    {formatEventDate(drive.date)} · {drive.people.length} of {drive.slots} signed up
                  </p>
                </div>
                {drive.people.length === 0 ? (
                  <p className="border-t-4 border-blush pt-3 text-sm text-muted">No sign-ups yet.</p>
                ) : (
                  <ol className="list-decimal space-y-1 border-t-4 border-blush pt-3 pl-5">
                    {drive.people.map((person, index) => (
                      <li key={index} className="break-words">
                        {person.name} <span className="text-muted">· {person.bloodType ?? "Blood type not given"}</span>
                      </li>
                    ))}
                  </ol>
                )}
              </article>
            ))}
          </div>
        </section>
      )}

      {/* From Wan's PR #19: the organiser records how the sample donor's quest turned out; the donor sees it on the quest page. */}
      <section className="space-y-4" aria-labelledby="outcomes-title">
        <div className="space-y-2">
          <h2 id="outcomes-title" className="px-h text-xs md:text-sm">Sample donor outcomes</h2>
          <p className="border-l-4 border-gold pl-3 text-sm text-muted">
            Demo only: outcome choices are stored in this browser for the sample donor&apos;s quests and are not sent anywhere. Do not record real donor outcomes.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {sampleQuests.map((quest) => (
            <div key={quest.id} className="px-card p-4">
              <QuestOutcomeControls eventId={quest.id} eventDate={quest.date} eventTitle={quest.title} />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
