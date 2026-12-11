// Owner: Rach. Buyer UI: campaign summary.
import { events } from "@/lib/sample-data";

const totalSlots = events.reduce((sum, event) => sum + event.slots, 0);
const totalRegistered = events.reduce((sum, event) => sum + event.registered, 0);
const totalAttended = events.reduce((sum, event) => sum + event.attended, 0);
const completedEvents = events.filter((event) => event.attended > 0).length;
const overallCapacity = totalSlots
  ? Math.round((totalRegistered / totalSlots) * 100)
  : 0;

function formatEventDate(date: string) {
  return new Intl.DateTimeFormat("en-MY", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));
}

export default function CampaignsPage() {
  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="px-h text-sm md:text-lg">Campaign summary</h1>
        <p className="text-muted">
          Monitor campaign reach, registrations and donations using sample data.
        </p>
      </header>

      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4" aria-label="Campaign overview">
        <div className="px-card p-4">
          <p className="px-h text-[0.5rem] text-muted">Campaigns</p>
          <p className="px-h mt-2 text-lg">{events.length}</p>
          <p className="mt-2 text-sm text-muted">Total events</p>
        </div>
        <div className="px-card p-4">
          <p className="px-h text-[0.5rem] text-muted">Registered</p>
          <p className="px-h mt-2 text-lg">{totalRegistered}</p>
          <p className="mt-2 text-sm text-muted">{overallCapacity}% of capacity</p>
        </div>
        <div className="px-card p-4">
          <p className="px-h text-[0.5rem] text-muted">Donations</p>
          <p className="px-h mt-2 text-lg">{totalAttended}</p>
          <p className="mt-2 text-sm text-muted">Recorded check-ins</p>
        </div>
        <div className="px-card p-4">
          <p className="px-h text-[0.5rem] text-muted">Completed</p>
          <p className="px-h mt-2 text-lg">{completedEvents}/{events.length}</p>
          <p className="mt-2 text-sm text-muted">With attendance</p>
        </div>
      </section>

      <section aria-label="Campaign performance">
        <div className="space-y-4 md:hidden">
          {events.map((event) => {
            const capacity = event.slots
              ? Math.round((event.registered / event.slots) * 100)
              : 0;
            const showUp = event.attended > 0 && event.registered > 0
              ? Math.round((event.attended / event.registered) * 100)
              : null;

            return (
              <article key={event.id} className="px-card space-y-4 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold">{event.title}</h2>
                    <p className="mt-1 text-sm text-muted">{event.organiser}</p>
                  </div>
                  <span
                    className={`px-h shrink-0 border-2 border-ink px-2 py-1 text-[0.4rem] ${
                      event.attended > 0 ? "bg-gold" : "bg-blush"
                    }`}
                  >
                    {event.attended > 0 ? "Completed" : "Upcoming"}
                  </span>
                </div>
                <p className="text-sm text-muted">
                  {formatEventDate(event.date)} · {event.location}
                </p>
                <dl className="grid grid-cols-3 gap-2 border-t-4 border-blush pt-3">
                  <div>
                    <dt className="text-xs text-muted">Registered</dt>
                    <dd className="px-h mt-1 text-[0.55rem]">{event.registered}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted">Capacity</dt>
                    <dd className="px-h mt-1 text-[0.55rem]">{capacity}%</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted">Show-up</dt>
                    <dd className="px-h mt-1 text-[0.55rem]">{showUp === null ? "—" : `${showUp}%`}</dd>
                  </div>
                </dl>
              </article>
            );
          })}
        </div>

        <div className="px-card hidden overflow-x-auto md:block">
          <table className="w-full text-left">
            <caption className="sr-only">Performance summary for each campaign</caption>
            <thead className="px-h bg-ink text-[0.55rem] text-white">
              <tr>
                {["Campaign", "Date", "Organiser", "Registered", "Capacity", "Donations", "Show-up", "Status"].map((heading) => (
                  <th key={heading} scope="col" className="p-4 font-normal">
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y-4 divide-blush">
              {events.map((event) => {
                const capacity = event.slots
                  ? Math.round((event.registered / event.slots) * 100)
                  : 0;
                const showUp = event.attended > 0 && event.registered > 0
                  ? Math.round((event.attended / event.registered) * 100)
                  : null;

                return (
                  <tr key={event.id}>
                    <th scope="row" className="p-4 text-left font-bold">
                      {event.title}
                    </th>
                    <td className="whitespace-nowrap p-4">{formatEventDate(event.date)}</td>
                    <td className="p-4">{event.organiser}</td>
                    <td className="whitespace-nowrap p-4">{event.registered}/{event.slots}</td>
                    <td className="p-4">{capacity}%</td>
                    <td className="p-4">{event.attended > 0 ? event.attended : "—"}</td>
                    <td className="p-4">{showUp === null ? "—" : `${showUp}%`}</td>
                    <td className="px-h p-4 text-[0.45rem]">
                      {event.attended > 0 ? "Completed" : "Upcoming"}
                    </td>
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
