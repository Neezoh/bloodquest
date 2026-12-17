"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import PixelDrop from "@/components/PixelDrop";
import AlertBell from "@/components/reminders/AlertBell";
import AdminShell from "@/components/AdminShell";
import LogoutButton from "@/components/LogoutButton";
import HeardFromPrompt from "@/components/HeardFromPrompt";
import OrganiserRequestNotice from "@/components/OrganiserRequestNotice";
import PendingOrganiserShell from "@/components/PendingOrganiserShell";
import { useOrganiserRequest } from "@/lib/use-organiser-request";
import { SoundToggle } from "@/components/SoundEffects";
import TabMascot from "@/components/TabMascot";
import { useRole } from "@/lib/use-role";

const tabs = [
  { href: "/", label: "Home", icon: "M3 11l9-8 9 8v9a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1z" },
  { href: "/events", label: "Quests", icon: "M7 2v3M17 2v3M3 9h18M5 5h14a2 2 0 012 2v12a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2z" },
  { href: "/badges", label: "Badges", icon: "M12 2l2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17.3 5.9 20.6l1.4-6.8L2.2 9.1l6.9-.8z" },
  { href: "/profile", label: "Hero", icon: "M12 12a4 4 0 100-8 4 4 0 000 8zM4 21a8 8 0 0116 0" },
];

// Menu for signed-in organisers (members of an organisation). Donors and visitors get `tabs`.
// `short` is the label that fits on the phone tab bar.
const organiserTabs = [
  { href: "/dashboard", label: "Organiser HQ", short: "HQ", icon: "M4 20V10M10 20V4M16 20v-7M22 20H2" },
  { href: "/dashboard/events/new", label: "Create event", short: "Create", icon: "M12 5v14M5 12h14" },
  { href: "/dashboard/attendance", label: "Attendance", short: "Attend", icon: "M9 11l3 3 8-8M20 12v7a2 2 0 01-2 2H6a2 2 0 01-2-2V7a2 2 0 012-2h9" },
  { href: "/dashboard/reminders", label: "Reminders", short: "Remind", icon: "M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 01-3.4 0" },
  { href: "/dashboard/campaigns", label: "Campaigns", short: "Stats", icon: "M3 3v18h18M7 14l4-4 4 4 5-6" },
];

function Icon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square" strokeLinejoin="miter" className="crisp" aria-hidden>
      <path d={d} />
    </svg>
  );
}

function Brand({ size, href, compact = false }: { size: number; href: string; compact?: boolean }) {
  return (
    <Link href={href} className="flex items-center gap-3">
      <PixelDrop size={size} />
      {/* One size smaller on phones under 380px so the Log out button still fits beside it. */}
      <span className={`px-h text-sm text-maroon ${compact ? "" : "max-[379px]:text-xs md:text-base"}`}>BloodQuest</span>
    </Link>
  );
}

// "Organiser mode" indicator shown only to signed-in organisers.
// pill: sits in the empty space of the header between the logo and the bell (and under the logo in the side menu).
// strip: full-width bar under the header, for phones too narrow to fit the pill in the header row.
function OrganiserBadge({ variant }: { variant: "pill" | "strip" }) {
  const base = "px-h items-center justify-center gap-1.5 whitespace-nowrap bg-brand text-[0.5rem] text-white";
  const look =
    variant === "pill"
      ? "inline-flex border-2 border-ink px-2 py-1 shadow-[2px_2px_0_#3a0f14]"
      : "flex border-b-4 border-ink px-4 py-1";
  return (
    <span className={`${base} ${look}`}>
      <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="square" className="crisp" aria-hidden>
        <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
      </svg>
      Organiser mode
    </span>
  );
}

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const role = useRole();
  const organiserRequest = useOrganiserRequest(role);
  // /dashboard is organiser-only (the proxy enforces it), so show the organiser menu there straight away.
  const isOrganiser = role === "organiser" || (role === "loading" && pathname.startsWith("/dashboard"));
  const signedIn = role === "donor" || role === "organiser";
  const home = isOrganiser ? "/dashboard" : "/";
  const menu: { href: string; label: string; short?: string; icon: string }[] = isOrganiser ? organiserTabs : tabs;
  const exact = (href: string) => href === "/" || href === "/dashboard";
  const active = (href: string) => (exact(href) ? pathname === href : pathname.startsWith(href));
  const activeTab = Math.max(0, menu.findIndex((t) => active(t.href)));
  // The admin area has its own frame, separate from the donor and organiser screens.
  if (pathname.startsWith("/admin")) return <AdminShell>{children}</AdminShell>;
  // Someone who signed up as an organiser and is still waiting for approval gets a status screen,
  // not the donor app.
  if (organiserRequest.status === "pending" || organiserRequest.status === "rejected") {
    return <PendingOrganiserShell request={organiserRequest} />;
  }
  // The sign-in page is a full-screen title screen: no header, tab bar or side menu around it.
  if (pathname === "/login" || pathname === "/signup") {
    return (
      <div className="min-h-screen">
        {children}
        <SoundToggle className="fixed right-3 top-3 z-50" />
      </div>
    );
  }

  return (
    // Organisers get a cooler page background than the donors' pink pixel pattern.
    <div className={`min-h-screen lg:flex ${isOrganiser ? "bg-slate-100" : ""}`}>
      {/* Laptop: side menu */}
      <aside className="hidden border-r-4 border-ink bg-white lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-72 lg:flex-col lg:gap-3 lg:p-5">
        <Brand size={36} href={home} compact />
        {isOrganiser && (
          <div className="flex justify-center">
            <OrganiserBadge variant="pill" />
          </div>
        )}
        <div className="mb-3" />
        {menu.map((t) => (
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
        <header className="flex items-center justify-between gap-2 border-b-4 border-ink bg-white px-4 py-3 max-[359px]:px-2 lg:hidden">
          <Brand size={28} href={home} />
          {isOrganiser && (
            <div className="hidden min-[560px]:block">
              <OrganiserBadge variant="pill" />
            </div>
          )}
          <div className="flex items-center gap-2 max-[359px]:gap-1">
            <SoundToggle />
            <AlertBell />
            {signedIn && <LogoutButton />}
          </div>
        </header>
        {/* Laptop: sound, alerts and Log out sit in the top-right corner, out of the side menu. */}
        <div className="hidden items-center justify-end gap-3 px-8 pt-6 lg:flex">
          <SoundToggle />
          <AlertBell />
          {signedIn && <LogoutButton />}
        </div>
        {/* Narrow phones have no room in the header row, so the indicator goes just below it. */}
        {isOrganiser && (
          <div className="min-[560px]:hidden lg:hidden">
            <OrganiserBadge variant="strip" />
          </div>
        )}
        <OrganiserRequestNotice />
        <HeardFromPrompt role={role} />
        <main className="mx-auto max-w-5xl p-4 pb-32 md:p-8 lg:pt-4 lg:pb-8">{children}</main>
      </div>

      {/* Phone: bottom tab bar */}
      <nav className={`fixed inset-x-0 bottom-0 z-10 grid ${isOrganiser ? "grid-cols-5" : "grid-cols-4"} border-t-4 border-ink bg-white lg:hidden`}>
        <TabMascot index={activeTab} count={menu.length} />
        {menu.map((t) => (
          <Link
            key={t.href}
            href={t.href}
            aria-current={active(t.href) ? "page" : undefined}
            className={`px-h flex min-h-16 flex-col items-center justify-center gap-1 text-[0.5rem] ${
              active(t.href) ? "bg-blush text-brand" : "text-muted"
            }`}
          >
            <Icon d={t.icon} />
            {t.short ?? t.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
