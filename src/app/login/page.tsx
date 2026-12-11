"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import PixelDrop from "@/components/PixelDrop";
import { createClient } from "@/lib/supabase/client";

const configured = Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
);

// Shared throwaway accounts for user testing. They hold dummy data only and are
// listed on the page on purpose. Remove this block before any real launch.
const TEST_PASSWORD = "Quest-Test-2026!";
const TEST_ACCOUNTS = [
  { role: "Organiser", email: "organiser1@bloodquest.test", note: "Sees the Attendance report" },
  { role: "Donor", email: "donor1@bloodquest.test", note: "Donor test account" },
  { role: "Donor", email: "donor2@bloodquest.test", note: "Donor test account" },
];

export default function LoginPage() {
  const router = useRouter();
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
    <form onSubmit={onSubmit} className="px-card mx-auto max-w-md space-y-5 p-6">
      <div className="flex justify-center">
        <PixelDrop size={48} />
      </div>
      <h1 className="px-h text-center text-xs leading-relaxed md:text-sm">Organiser sign-in</h1>
      <section aria-label="Test accounts" className="border-l-4 border-gold pl-3">
        <p className="text-muted">
          BloodQuest is in user testing. Use one of these shared test accounts. Please do not enter real personal
          details.
        </p>
        <ul className="mt-3 space-y-3">
          {TEST_ACCOUNTS.map((a) => (
            <li key={a.email} className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="px-h text-[0.55rem]">{a.role}</p>
                <p className="break-all text-sm">{a.email}</p>
                <p className="text-sm text-muted">{a.note}</p>
              </div>
              <button
                type="button"
                className="px-btn px-btn-gold"
                onClick={() => {
                  setEmail(a.email);
                  setPassword(TEST_PASSWORD);
                }}
              >
                Use
              </button>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm">
          Password for all (capital Q and T, as shown):{" "}
          <span className="px-h select-all text-[0.6rem]" style={{ textTransform: "none" }}>
            {TEST_PASSWORD}
          </span>
        </p>
      </section>
      {!configured && (
        <p role="alert" className="border-l-4 border-brand pl-3">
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
      {error && (
        <p role="alert" className="border-l-4 border-brand pl-3">
          {error}
        </p>
      )}
      <button type="submit" disabled={busy || !configured} className="px-btn px-btn-brand w-full">
        {busy ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
