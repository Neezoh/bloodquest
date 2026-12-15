"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import LogoutButton from "@/components/LogoutButton";
import Mascot, { type MascotFrame } from "@/components/Mascot";
import PixelDrop from "@/components/PixelDrop";
import SocialLinks from "@/components/SocialLinks";
import { createClient } from "@/lib/supabase/client";
import { setAdminFlag } from "@/lib/admin-flag";
import { useSignupSpots } from "@/lib/use-signup-spots";
import { useQueryParam } from "@/lib/use-query-param";
import { useRole } from "@/lib/use-role";

const configured = Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
);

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

export default function LoginPage() {
  const router = useRouter();
  const role = useRole();
  const spots = useSignupSpots();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  // Messages from the email confirmation link (/auth/confirm).
  const confirm = useQueryParam("confirm");
  const notice =
    confirm === "done"
      ? "Your email is confirmed. Log in to continue."
      : confirm === "failed"
        ? "That confirmation link didn't work or has expired. Try logging in, or sign up again."
        : null;

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const supabase = createClient();
    const { data: signedIn, error: signInError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (signInError) {
      setBusy(false);
      setError(
        signInError.code === "email_not_confirmed"
          ? "Please confirm your email first: open the link we sent you."
          : "That email and password did not work. Please try again.",
      );
      return;
    }
    // Organisers land on their HQ; donors on the home page.
    // Admins go straight to the admin page; organisers to their HQ; everyone else to the home page.
    const [{ data: isAdmin }, { data: memberships }] = await Promise.all([
      supabase.rpc("is_admin"),
      supabase.from("organisation_members").select("profile_id").limit(1),
    ]);
    setBusy(false);
    if (isAdmin === true && signedIn.user) setAdminFlag(signedIn.user.id);
    router.push(isAdmin === true ? "/admin" : memberships && memberships.length > 0 ? "/dashboard" : "/");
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
          <p className="mt-1 text-sm text-muted">Log in, or sign up to start your quest.</p>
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
            {notice && (
              <p role="status" className="border-4 border-ink bg-gold px-3 py-2">
                {notice}
              </p>
            )}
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

          <div className="space-y-3 border-t-4 border-ink pt-5">
            <p className="px-h text-[0.6rem] text-maroon">New here?</p>
            {spots && (
              <p className="text-sm text-muted" role="status">
                Early access: {spots.donor.full ? "donor spots are full" : `${spots.donor.left} donor spots left`} ·{" "}
                {spots.organiser.full ? "organiser spots are full" : `${spots.organiser.left} organiser spots left`}
              </p>
            )}
            <div className="grid gap-3 sm:grid-cols-2">
              <Link href="/signup" className="px-btn px-btn-brand text-center">Sign up as donor</Link>
              <Link href="/signup?as=organiser" className="px-btn px-btn-light text-center">Sign up as organiser</Link>
            </div>
          </div>
        </div>
      </section>

      <SocialLinks variant="compact" />

      <p className="px-h text-center text-[0.5rem] leading-relaxed text-black">
        <span className="px-blink">Prototype</span> · student project, don&apos;t enter health details
      </p>
    </div>
  );
}
