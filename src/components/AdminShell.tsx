"use client";

// The admin area's own frame: no donor menu, mascot, bell, sound button or tab bar.
import Link from "next/link";
import LogoutButton from "@/components/LogoutButton";

export default function AdminShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-200">
      <header className="flex items-center justify-between gap-3 border-b-4 border-ink bg-ink px-4 py-3 text-white md:px-8">
        <Link href="/admin" className="flex items-center gap-3">
          <span aria-hidden className="size-4 bg-brand" />
          <span className="px-h text-[0.6rem] md:text-xs">BloodQuest Admin</span>
        </Link>
        <LogoutButton />
      </header>
      <main className="mx-auto max-w-5xl p-4 pb-16 md:p-8">{children}</main>
    </div>
  );
}
