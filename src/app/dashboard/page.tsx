import Link from "next/link";
import { loadAttendance, sumRows } from "@/lib/attendance";

// Organiser HQ: the home screen for organisers (the "buyer" side of BloodQuest).
// Each card is its own page with its own owner (see docs/ui-ownership.md).
const sections = [
  {
    href: "/dashboard/events/new",
    title: "Event creation",
    note: "Set up a blood drive: date, place, slots and contact.",
    icon: "M12 5v14M5 12h14",
  },
  {
    href: "/dashboard/attendance",
    title: "Registration vs attendance",
    note: "Who signed up and who actually showed up.",
    icon: "M9 11l3 3 8-8M20 12v7a2 2 0 01-2 2H6a2 2 0 01-2-2V7a2 2 0 012-2h9",
  },
  {
    href: "/dashboard/reminders",
    title: "Reminders",
    note: "Auto reminders before the drive and post-event rewards.",
    icon: "M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 01-3.4 0",
  },
  {
    href: "/dashboard/campaigns",
    title: "Campaign summary",
    note: "How a campaign performed, at a glance.",
    icon: "M3 3v18h18M7 14l4-4 4 4 5-6",
  },
];

export default async function DashboardPage() {
  const { rows, live } = await loadAttendance();
  const totals = sumRows(rows);
  const recorded = sumRows(rows.filter((event) => event.attended > 0));
  const showUpRate = recorded.registered ? Math.round((recorded.attended / recorded.registered) * 100) : null;

  const stats = [
    { label: "Events", value: String(rows.length), note: "In your organisation" },
    { label: "Registered", value: String(totals.registered), note: "Sign-ups so far" },
    { label: "Attended", value: String(totals.attended), note: "Check-ins recorded" },
    { label: "Show-up rate", value: showUpRate === null ? "—" : `${showUpRate}%`, note: "Events with check-ins" },
  ];

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <p className="px-h inline-block border-2 border-ink bg-gold px-2 py-1 text-[0.5rem]">Organiser HQ</p>
        <h1 className="px-h text-sm leading-relaxed md:text-lg">Your blood drives at a glance</h1>
        <p className="text-muted">
          {live ? "Live numbers for your organisation." : "Sample numbers, shown until your organisation has events."}
        </p>
      </header>

      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4" aria-label="Summary">
        {stats.map((s) => (
          <div key={s.label} className="px-card border-l-8 border-l-brand p-4">
            <p className="px-h text-[0.5rem] text-muted">{s.label}</p>
            <p className="px-h mt-2 text-lg">{s.value}</p>
            <p className="mt-2 text-sm text-muted">{s.note}</p>
          </div>
        ))}
      </section>

      <section className="space-y-4" aria-label="Organiser tools">
        <h2 className="px-h text-[0.65rem] text-maroon">Tools</h2>
        <div className="grid gap-5 md:grid-cols-2">
          {sections.map((s) => (
            <Link key={s.href} href={s.href} className="px-card flex items-start gap-4 p-5 transition-transform hover:-translate-y-1">
              <span className="flex size-12 shrink-0 items-center justify-center border-4 border-ink bg-brand text-white">
                <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square" strokeLinejoin="miter" className="crisp" aria-hidden>
                  <path d={s.icon} />
                </svg>
              </span>
              <span>
                <span className="px-h block text-[0.65rem] leading-relaxed text-maroon">{s.title}</span>
                <span className="mt-2 block text-muted">{s.note}</span>
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
