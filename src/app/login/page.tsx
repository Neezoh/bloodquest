"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import LogoutButton from "@/components/LogoutButton";
import Mascot, { type MascotFrame } from "@/components/Mascot";
import PixelDrop from "@/components/PixelDrop";
import { createClient } from "@/lib/supabase/client";
import { useRole } from "@/lib/use-role";

const configured = Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
);

// Shared throwaway accounts for user testing. They hold dummy data only and are
// listed on the page on purpose. Remove this block before any real launch.
const TEST_PASSWORD = "Quest-Test-2026!";
const TEST_ACCOUNTS = [
  { kind: "organiser", slot: "Organiser", email: "organiser1@bloodquest.test", note: "Sees the Attendance report" },
  { kind: "donor", slot: "Donor 1", email: "donor1@bloodquest.test", note: "Donor test account" },
  { kind: "donor", slot: "Donor 2", email: "donor2@bloodquest.test", note: "Donor test account" },
] as const;

// Blood drops floating in the background (decoration only). Positions are % of the screen.
const DROPS = [
  { top: "8%", left: "6%", size: 28, delay: "0s" },
  { top: "18%", left: "86%", size: 36, delay: "0.6s" },
  { top: "46%", left: "3%", size: 24, delay: "1.2s" },
  { top: "62%", left: "92%", size: 30, delay: "0.3s" },
  { top: "84%", left: "12%", size: 34, delay: "0.9s" },
  { top: "90%", left: "80%", size: 26, delay: "1.5s" },
];

// Doc waves hello (not when the visitor prefers reduced motion).
function WavingDoc() {
  const [frame, setFrame] = useState<MascotFrame>("idle");
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let n = 0;
    const id = window.setInterval(() => {
      n += 1;
      setFrame(n % 4 === 1 ? "wave1" : n % 4 === 3 ? "wave2" : "idle");
    }, 450);
    return () => window.clearInterval(id);
  }, []);
  return <Mascot frame={frame} scale={3} />;
}

function OrganiserIcon() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="square" className="crisp" aria-hidden>
      <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
    </svg>
  );
}

export default function LoginPage() {
  const router = useRouter();
  const role = useRole();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const supabase = createClient();
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (signInError) {
      setBusy(false);
      setError("That email and password did not work. Please try again.");
      return;
    }
    // Organisers land on their HQ; donors on the home page.
    const { data: memberships } = await supabase.from("organisation_members").select("profile_id").limit(1);
    setBusy(false);
    router.push(memberships && memberships.length > 0 ? "/dashboard" : "/");
    router.refresh();
  }

  return (
    <div className="px-title-bg relative isolate flex min-h-screen flex-col items-center justify-center gap-6 overflow-hidden px-4 py-8 sm:py-12">
      {/* Floating blood drops */}
      {DROPS.map((d, i) => (
        <span
          key={i}
          aria-hidden
          className="px-bob pointer-events-none absolute -z-10 opacity-40"
          style={{ top: d.top, left: d.left, animationDelay: d.delay }}
        >
          <PixelDrop size={d.size} />
        </span>
      ))}

      {/* Title */}
      <header className="text-center">
        <div className="mb-3 flex justify-center">
          <PixelDrop size={44} />
        </div>
        <h1
          className="px-h text-2xl text-white sm:text-4xl"
          style={{ textShadow: "4px 4px 0 #3a0f14, 2px 2px 0 #3a0f14" }}
        >
          BloodQuest
        </h1>
        <p className="px-h mt-3 text-[0.6rem] text-gold sm:text-xs">One life, one quest</p>
      </header>

      {/* Doc says hello */}
      <div className="flex w-full max-w-md items-end gap-4">
        <div className="shrink-0">
          <WavingDoc />
        </div>
        <div className="px-card relative mb-4 flex-1 p-3">
          <span
            aria-hidden
            className="absolute top-1/2 -left-[10px] size-3 -translate-y-1/2 rotate-45 border-b-4 border-l-4 border-ink bg-white"
          />
          <p className="px-h text-[0.55rem] leading-relaxed text-maroon">Welcome, hero!</p>
          <p className="mt-1 text-sm text-muted">Pick a player, then hit Log in.</p>
        </div>
      </div>

      {/* Login window */}
      <section className="px-card w-full max-w-md overflow-hidden" aria-labelledby="login-title">
        <div className="flex items-center justify-between border-b-4 border-ink bg-ink px-3 py-2">
          <h2 id="login-title" className="px-h text-[0.6rem] text-white">Player login</h2>
          <span className="flex gap-1.5" aria-hidden>
            <i className="size-2.5 bg-brand" />
            <i className="size-2.5 bg-gold" />
            <i className="size-2.5 bg-white" />
          </span>
        </div>

        <div className="space-y-5 p-5">
          {(role === "donor" || role === "organiser") && (
            <div role="status" className="space-y-3 border-4 border-ink bg-gold p-3">
              <p className="px-h text-[0.55rem] leading-relaxed">You are already logged in</p>
              <div className="flex flex-wrap items-center gap-3">
                <Link href={role === "organiser" ? "/dashboard" : "/"} className="px-btn px-btn-brand">
                  Continue
                </Link>
                <LogoutButton />
              </div>
            </div>
          )}

          {/* Character select: the shared test accounts */}
          <div>
            <p className="px-h text-[0.6rem] text-maroon">Select player</p>
            <p className="mt-1 text-sm text-muted">
              BloodQuest is in user testing. Please do not enter real personal details.
            </p>
            <ul className="mt-3 space-y-3">
              {TEST_ACCOUNTS.map((a) => {
                const selected = email === a.email;
                return (
                  <li key={a.email}>
                    <button
                      type="button"
                      aria-pressed={selected}
                      onClick={() => {
                        setEmail(a.email);
                        setPassword(TEST_PASSWORD);
                        setError(null);
                      }}
                      className={`flex w-full items-center gap-3 border-4 border-ink p-2 text-left focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-brand ${
                        selected ? "bg-gold shadow-[4px_4px_0_#3a0f14]" : "bg-white hover:bg-blush"
                      }`}
                    >
                      <span className="flex size-11 shrink-0 items-center justify-center border-4 border-ink bg-blush text-brand">
                        {a.kind === "organiser" ? <OrganiserIcon /> : <PixelDrop size={20} />}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="px-h block text-[0.6rem]">{a.slot}</span>
                        <span className="block break-all text-sm">{a.email}</span>
                        <span className="block text-sm text-muted">{a.note}</span>
                      </span>
                      <span className="px-h shrink-0 pr-1 text-[0.5rem] text-brand" aria-hidden>
                        {selected ? "Ready" : ""}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          <form onSubmit={onSubmit} className="space-y-4">
            {!configured && (
              <p role="alert" className="border-4 border-ink bg-brand px-3 py-2 text-white">
                Supabase is not configured. Add the keys to .env.local and restart the app.
              </p>
            )}
            <label className="block">
              <span className="px-h text-[0.6rem]">Email</span>
              <input
                name="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="px-input mt-2"
              />
            </label>
            <label className="block">
              <span className="px-h text-[0.6rem]">Password</span>
              <input
                name="password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="px-input mt-2"
              />
            </label>
            <p className="border-l-4 border-gold pl-3 text-sm text-muted">
              Shared test password (capital Q and T):{" "}
              <span className="px-h select-all text-[0.6rem] text-ink" style={{ textTransform: "none" }}>
                {TEST_PASSWORD}
              </span>
            </p>
            {error && (
              <p role="alert" className="border-4 border-ink bg-brand px-3 py-2 text-white">
                {error}
              </p>
            )}
            <button type="submit" disabled={busy || !configured} className="px-btn px-btn-brand w-full gap-3 disabled:opacity-70">
              <svg viewBox="0 0 8 10" width="12" height="15" fill="currentColor" className="crisp" aria-hidden>
                <path d="M0 0h2v10H0zM2 1h2v8H2zM4 2h2v6H4zM6 3h2v4H6z" />
              </svg>
              {busy ? "Loading…" : "Log in"}
            </button>
          </form>
        </div>
      </section>

      <p className="px-h text-center text-[0.5rem] leading-relaxed text-white/80">
        <span className="px-blink">Prototype</span> · dummy data only
      </p>
    </div>
  );
}
