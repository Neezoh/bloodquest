import Link from "next/link";

// Organiser HQ hub. Each card is its own page with its own owner (see docs/ui-ownership.md).
const sections = [
  { href: "/dashboard/events/new", title: "Create event", note: "Set up a donation event" },
  { href: "/dashboard/attendance", title: "Registration vs attendance", note: "Who registered and who showed up" },
  { href: "/dashboard/reminders", title: "Reminders", note: "Auto reminders and post-event rewards" },
  { href: "/dashboard/campaigns", title: "Campaign summary", note: "How a campaign performed" },
];

export default function DashboardPage() {
  return (
    <div className="space-y-5">
      <h1 className="px-h text-sm md:text-lg">Organiser HQ</h1>
      <div className="grid gap-5 md:grid-cols-2">
        {sections.map((s) => (
          <Link key={s.href} href={s.href} className="px-card block p-5 transition-transform hover:-translate-y-1">
            <h2 className="px-h text-[0.65rem] leading-relaxed text-maroon">{s.title}</h2>
            <p className="mt-2 text-muted">{s.note}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
