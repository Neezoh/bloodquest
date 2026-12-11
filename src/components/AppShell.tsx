"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import PixelDrop from "@/components/PixelDrop";
import AlertBell from "@/components/reminders/AlertBell";
import LogoutButton from "@/components/LogoutButton";
import TabMascot from "@/components/TabMascot";

const tabs = [
  { href: "/", label: "Home", icon: "M3 11l9-8 9 8v9a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1z" },
  { href: "/events", label: "Quests", icon: "M7 2v3M17 2v3M3 9h18M5 5h14a2 2 0 012 2v12a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2z" },
  { href: "/badges", label: "Badges", icon: "M12 2l2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17.3 5.9 20.6l1.4-6.8L2.2 9.1l6.9-.8z" },
  { href: "/profile", label: "Hero", icon: "M12 12a4 4 0 100-8 4 4 0 000 8zM4 21a8 8 0 0116 0" },
];

// Organiser shortcut on the phone tab bar. On laptop it is reached through Organiser HQ.
const phoneOnly = [
  { href: "/dashboard/attendance", label: "Attend", icon: "M9 11l3 3 8-8M20 12v7a2 2 0 01-2 2H6a2 2 0 01-2-2V7a2 2 0 012-2h9" },
];
const phoneTabs = [...tabs, ...phoneOnly];

const sideOnly = [
  { href: "/dashboard", label: "Organiser HQ", icon: "M4 20V10M10 20V4M16 20v-7M22 20H2" },
];

function Icon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square" strokeLinejoin="miter" className="crisp" aria-hidden>
      <path d={d} />
    </svg>
  );
}

function Brand({ size, compact = false }: { size: number; compact?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-3">
      <PixelDrop size={size} />
      <span className={`px-h text-sm text-maroon ${compact ? "" : "md:text-base"}`}>BloodQuest</span>
    </Link>
  );
}

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const active = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const activeTab = Math.max(0, phoneTabs.findIndex((t) => active(t.href)));

  return (
    <div className="min-h-screen lg:flex">
      {/* Laptop: side menu */}
      <aside className="hidden border-r-4 border-ink bg-white lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-72 lg:flex-col lg:gap-3 lg:p-5">
        <div className="mb-6 flex items-center justify-between gap-2">
          <Brand size={36} compact />
          <div className="flex items-center gap-2">
            <AlertBell />
            <LogoutButton />
          </div>
        </div>
        {[...tabs, ...sideOnly].map((t) => (
          <Link
            key={t.href}
            href={t.href}
            aria-current={active(t.href) ? "page" : undefined}
            className={`px-h flex min-h-11 items-center gap-3 border-4 px-3 text-[0.65rem] ${
              active(t.href)
                ? "border-ink bg-brand text-white shadow-[4px_4px_0_#3a0f14]"
                : "border-transparent text-muted hover:border-ink hover:bg-blush"
            }`}
          >
            <Icon d={t.icon} />
            {t.label}
          </Link>
        ))}
        <p className="mt-auto text-sm text-muted">One Life, One Quest</p>
      </aside>

      <div className="flex-1">
        {/* Phone: top brand bar */}
        <header className="flex items-center justify-between border-b-4 border-ink bg-white px-4 py-3 lg:hidden">
          <Brand size={28} />
          <div className="flex items-center gap-2">
            <AlertBell />
            <LogoutButton />
          </div>
        </header>
        <main className="mx-auto max-w-5xl p-4 pb-32 md:p-8 lg:pb-8">{children}</main>
      </div>

      {/* Phone: bottom tab bar */}
      <nav className="fixed inset-x-0 bottom-0 z-10 grid grid-cols-5 border-t-4 border-ink bg-white lg:hidden">
        <TabMascot index={activeTab} count={phoneTabs.length} />
        {phoneTabs.map((t) => (
          <Link
            key={t.href}
            href={t.href}
            aria-current={active(t.href) ? "page" : undefined}
            className={`px-h flex min-h-16 flex-col items-center justify-center gap-1 text-[0.5rem] ${
              active(t.href) ? "bg-blush text-brand" : "text-muted"
            }`}
          >
            <Icon d={t.icon} />
            {t.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
