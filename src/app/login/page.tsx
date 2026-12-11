"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import PixelDrop from "@/components/PixelDrop";
import { createClient } from "@/lib/supabase/client";

const configured = Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
);

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const form = new FormData(e.currentTarget);
    const { error: signInError } = await createClient().auth.signInWithPassword({
      email: String(form.get("email")).trim(),
      password: String(form.get("password")),
    });
    setBusy(false);
    if (signInError) {
      setError("That email and password did not work. Please try again.");
      return;
    }
    router.push("/dashboard/attendance");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="px-card mx-auto max-w-md space-y-5 p-6">
      <div className="flex justify-center">
        <PixelDrop size={48} />
      </div>
      <h1 className="px-h text-center text-xs leading-relaxed md:text-sm">Organiser sign-in</h1>
      <p className="border-l-4 border-gold pl-3 text-muted">
        Organiser accounts are set up by the BloodQuest team. If you were invited to test, sign in with the
        email and password you were given.
      </p>
      {!configured && (
        <p role="alert" className="border-l-4 border-brand pl-3">
          Supabase is not configured. Add the keys to .env.local and restart the app.
        </p>
      )}
      <label className="block">
        <span className="px-h text-[0.6rem]">Email</span>
        <input name="email" type="email" required autoComplete="email" className="px-input mt-2" />
      </label>
      <label className="block">
        <span className="px-h text-[0.6rem]">Password</span>
        <input name="password" type="password" required autoComplete="current-password" className="px-input mt-2" />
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
