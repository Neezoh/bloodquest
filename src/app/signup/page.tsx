"use client";

// Real sign-up for donors and organisers. Supabase sends a confirmation email; the link
// lands on /auth/confirm. Organiser sign-ups file a request that an admin approves
// (supabase/migrations/0005_signup.sql), so nobody can give themselves organiser access.
import { useState } from "react";
import Link from "next/link";
import PixelDrop from "@/components/PixelDrop";
import { createClient } from "@/lib/supabase/client";
import HeardFromChoice from "@/components/HeardFromChoice";
import SocialLinks from "@/components/SocialLinks";
import type { HeardFrom } from "@/lib/heard-from";
import { fetchSignupSpots, useSignupSpots } from "@/lib/use-signup-spots";
import { useQueryParam } from "@/lib/use-query-param";

type Kind = "donor" | "organiser";

const ORG_KINDS = [
  { value: "hospital", label: "Hospital or blood bank" },
  { value: "ngo", label: "NGO" },
  { value: "corporate", label: "Company (CSR)" },
  { value: "college", label: "University or college" },
] as const;

const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

export default function SignupPage() {
  // /signup?as=organiser opens the organiser form (the login page links here) until the visitor picks.
  const startAs = useQueryParam("as");
  const [picked, setKind] = useState<Kind | null>(null);
  const kind: Kind = picked ?? (startAs === "organiser" ? "organiser" : "donor");
  const [heard, setHeard] = useState<HeardFrom | "">("");
  const spots = useSignupSpots();
  const here = spots?.[kind];
  const full = Boolean(here?.full);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const form = new FormData(e.currentTarget);
    const text = (name: string) => String(form.get(name) ?? "").trim();
    const email = text("email");
    const password = String(form.get("password") ?? "");
    const confirm = String(form.get("confirm") ?? "");
    if (full) return setError(`All ${here?.capacity} ${kind} spots are taken.`);
    if (!heard) return setError("Please tell us where you heard about BloodQuest.");
    if (password.length < 8) return setError("Use a password of at least 8 characters.");
    if (password !== confirm) return setError("The two passwords do not match.");
    if (kind === "organiser" && text("organisation").length < 2) return setError("Enter your organisation's name.");

    setBusy(true);
    const { error: signUpError } = await createClient().auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/confirm`,
        data: {
          nickname: text("nickname"),
          role: kind,
          heard_from: heard,
          ...(kind === "organiser" ? { organisation_name: text("organisation"), organisation_kind: text("orgKind") } : {}),
        },
      },
    });
    setBusy(false);
    if (signUpError) {
      // A full side is refused by the database with a generic error: re-check the counts to tell the person why.
      const latest = await fetchSignupSpots();
      if (latest?.[kind].full) return setError(`All ${latest[kind].capacity} ${kind} spots are taken. Follow our socials for the next round.`);
      const messages: Record<string, string> = {
        over_email_send_rate_limit: "Too many sign-ups right now. Please try again in a little while.",
        over_request_rate_limit: "Too many attempts. Please wait a minute and try again.",
        weak_password: "That password is too easy to guess. Try a longer one.",
        email_address_invalid: "That email address doesn't look valid. Check it and try again.",
        email_address_not_authorized: "We can't send email to that address yet. Please contact the BloodQuest team.",
        signup_disabled: "Sign-ups are closed right now. Please try again later.",
        user_already_exists: "That email already has an account. Try logging in instead.",
        email_exists: "That email already has an account. Try logging in instead.",
      };
      // The error code is shown so a tester can tell the team exactly what went wrong.
      const code = signUpError.code ?? `status ${signUpError.status ?? "unknown"}`;
      setError(`${messages[signUpError.code ?? ""] ?? "We couldn't create your account. Please try again in a few minutes."} (${code})`);
      return;
    }
    setSentTo(email);
  }

  if (sentTo)
    return (
      <div className="px-title-bg flex min-h-screen items-center justify-center px-4 py-8">
        <section className="px-card w-full max-w-md space-y-4 p-6 text-center" role="status">
          <div className="flex justify-center"><PixelDrop size={56} /></div>
          <h1 className="px-h text-xs leading-relaxed">Check your email</h1>
          <p>
            We sent a confirmation link to <strong className="break-all">{sentTo}</strong>. Open it to activate your account, then log in.
          </p>
          {kind === "organiser" && (
            <p className="border-l-4 border-gold pl-3 text-left text-sm text-muted">
              Your organiser request will be reviewed by the BloodQuest team. Until it is approved you can use BloodQuest as a donor.
            </p>
          )}
          <p className="text-sm text-muted">No email? Check your spam folder, or sign up again in a few minutes.</p>
          <Link href="/login" className="px-btn px-btn-brand">Back to log in</Link>
        </section>
      </div>
    );

  return (
    <div className="px-title-bg flex min-h-screen flex-col items-center justify-center gap-6 px-4 py-8">
      <header className="text-center">
        <div className="mb-3 flex justify-center"><PixelDrop size={44} /></div>
        <h1 className="px-h text-xl text-white sm:text-3xl" style={{ textShadow: "4px 4px 0 #3a0f14, 2px 2px 0 #3a0f14" }}>
          Join BloodQuest
        </h1>
        <p className="px-h mt-3 text-[0.6rem] text-gold sm:text-xs">Create your player</p>
      </header>

      <section className="px-card w-full max-w-md overflow-hidden" aria-labelledby="signup-title">
        <div className="border-b-4 border-ink bg-ink px-3 py-2">
          <h2 id="signup-title" className="px-h text-[0.6rem] text-white">New player</h2>
        </div>

        <div className="space-y-5 p-5">
          <div className="grid grid-cols-2 gap-3" role="group" aria-label="I am signing up as">
            {(["donor", "organiser"] as Kind[]).map((k) => (
              <button
                key={k}
                type="button"
                aria-pressed={kind === k}
                onClick={() => {
                  setKind(k);
                  setError(null);
                }}
                className={`px-h min-h-14 border-4 border-ink px-2 text-[0.55rem] leading-relaxed ${
                  kind === k ? "bg-brand text-white shadow-[4px_4px_0_#3a0f14]" : "bg-white text-ink hover:bg-blush"
                }`}
              >
                {k === "donor" ? "I'm a donor" : "I'm an organiser"}
              </button>
            ))}
          </div>
          {here && (
            <p
              role="status"
              className={`px-h border-4 border-ink px-3 py-2 text-[0.55rem] leading-relaxed ${full ? "bg-brand text-white" : "bg-gold"}`}
            >
              {full
                ? `All ${here.capacity} ${kind} spots are taken`
                : `${here.left} of ${here.capacity} ${kind} spots left`}
            </p>
          )}
          <p className="text-sm text-muted">
            {kind === "donor"
              ? "Find blood drives, accept quests, earn badges and get reminders."
              : "Run blood drives for your hospital, NGO, company or college. Organiser access is approved by the BloodQuest team."}
          </p>

          <form onSubmit={onSubmit} className="space-y-4">
            <label className="block">
              <span className="px-h text-[0.6rem]">{kind === "donor" ? "Player name" : "Your name"}</span>
              <input name="nickname" maxLength={40} autoComplete="nickname" className="px-input mt-2" placeholder={kind === "donor" ? "What should we call you?" : "Contact person"} />
            </label>
            {kind === "organiser" && (
              <>
                <label className="block">
                  <span className="px-h text-[0.6rem]">Organisation name *</span>
                  <input name="organisation" required minLength={2} maxLength={100} autoComplete="organization" className="px-input mt-2" placeholder="e.g. Hospital Queen Elizabeth" />
                </label>
                <label className="block">
                  <span className="px-h text-[0.6rem]">Organisation type *</span>
                  <select name="orgKind" required className="px-input mt-2" defaultValue="hospital">
                    {ORG_KINDS.map((o) => (
                      <option key={o.value} value={o.value}>{o.label}</option>
                    ))}
                  </select>
                </label>
              </>
            )}
            <label className="block">
              <span className="px-h text-[0.6rem]">Email *</span>
              <input name="email" type="email" required autoComplete="email" className="px-input mt-2" />
            </label>
            <label className="block">
              <span className="px-h text-[0.6rem]">Password * (8+ characters)</span>
              <input name="password" type="password" required minLength={8} autoComplete="new-password" className="px-input mt-2" />
            </label>
            <label className="block">
              <span className="px-h text-[0.6rem]">Confirm password *</span>
              <input name="confirm" type="password" required minLength={8} autoComplete="new-password" className="px-input mt-2" />
            </label>
            <div className="space-y-2">
              <p className="px-h text-[0.6rem]">Where did you hear about BloodQuest? *</p>
              <HeardFromChoice value={heard} onChange={setHeard} />
            </div>
            <label className="flex min-h-11 items-start gap-3">
              <input type="checkbox" required className="mt-1 size-6 shrink-0 accent-brand" />
              <span className="text-sm">
                I agree that BloodQuest stores my email{kind === "organiser" ? ", name and organisation" : " and player name"} to run my account. BloodQuest is a student prototype: don&apos;t enter health details.
              </span>
            </label>
            {!configured && (
              <p role="alert" className="border-4 border-ink bg-brand px-3 py-2 text-white">Supabase is not configured.</p>
            )}
            {error && (
              <p role="alert" className="border-4 border-ink bg-brand px-3 py-2 text-white">{error}</p>
            )}
            <button type="submit" disabled={busy || !configured || full} className="px-btn px-btn-brand w-full disabled:opacity-70">
              {busy ? "Creating…" : full ? "Spots are full" : kind === "donor" ? "Sign up as donor" : "Request organiser account"}
            </button>
          </form>

          {full && (
            <div className="rounded-none border-t-4 border-ink pt-4">
              <SocialLinks variant="compact" />
            </div>
          )}

          <p className="text-center text-sm">
            Already have an account? <Link href="/login" className="underline">Log in</Link>
          </p>
        </div>
      </section>
    </div>
  );
}
