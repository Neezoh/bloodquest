// Owner: Nufah. Buyer UI: registration vs attendance.
import QuestOutcomeControls from "@/components/QuestOutcomeControls";
import { events } from "@/lib/sample-data";

export default function AttendancePage() {
  const totals = events.reduce(
    (a, e) => ({ reg: a.reg + e.registered, att: a.att + e.attended }),
    { reg: 0, att: 0 },
  );
  return (
    <div className="space-y-5">
      <h1 className="px-h text-sm md:text-lg">Registration vs attendance</h1>
      <p className="text-muted">Registrations versus actual attendance (sample data).</p>
      <p className="border-l-4 border-gold pl-3 text-sm text-muted">
        Demo only: organiser outcome choices are stored in this browser for the sample donor. There is no login or backend, so do not use real donor outcomes.
      </p>

      <div className="grid grid-cols-2 gap-4 md:max-w-md">
        <div className="px-card p-4">
          <p className="px-h text-[0.5rem] text-muted">Registered</p>
          <p className="px-h mt-2 text-lg">{totals.reg}</p>
        </div>
        <div className="px-card p-4">
          <p className="px-h text-[0.5rem] text-muted">Attended</p>
          <p className="px-h mt-2 text-lg">{totals.att}</p>
        </div>
      </div>

      <div className="px-card overflow-x-auto">
        <table className="w-full text-left">
          <thead className="px-h bg-ink text-[0.55rem] text-white">
            <tr>
              {["Event", "Date", "Registered", "Attended", "Show-up", "Sample donor outcome"].map((h) => (
                <th key={h} className="p-4 font-normal">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y-4 divide-blush">
            {events.map((e) => (
              <tr key={e.id}>
                <td className="p-4 font-bold">{e.title}</td>
                <td className="p-4">{e.date}</td>
                <td className="p-4">{e.registered} / {e.slots}</td>
                <td className="p-4">{e.attended || "n/a"}</td>
                <td className="p-4">{e.attended ? `${Math.round((e.attended / e.registered) * 100)}%` : "n/a"}</td>
                <td className="p-4">
                  <QuestOutcomeControls eventId={e.id} eventDate={e.date} eventTitle={e.title} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
