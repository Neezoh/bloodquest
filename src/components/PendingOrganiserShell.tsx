"use client";

// What an organiser applicant sees until the BloodQuest team approves them: their request status and
// what happens next, in an organiser-style frame. No donor menu, mascot or tab bar.
import LogoutButton from "@/components/LogoutButton";
import PixelDrop from "@/components/PixelDrop";
import SocialLinks from "@/components/SocialLinks";
import { continueAsDonor, type OrganiserRequestState } from "@/lib/use-organiser-request";

type Waiting = Extract<OrganiserRequestState, { status: "pending" | "rejected" }>;

// A full page load re-checks everything: an approved organiser lands on Organiser HQ, anyone still
// waiting is sent back to this screen.
// eslint-disable-next-line @next/next/no-location-assign-relative-destination -- a full load is needed so the role checks run again
const goToOrganiserHq = () => window.location.assign("/dashboard");

export default function PendingOrganiserShell({ request }: { request: Waiting }) {
  const org = request.organisationName ?? "your organisation";
  return (
    <div className="min-h-screen bg-slate-100">
      <header className="flex items-center justify-between gap-3 border-b-4 border-ink bg-white px-4 py-3 md:px-8">
        <span className="flex items-center gap-3">
          <PixelDrop size={28} />
          <span className="px-h text-[0.6rem] text-maroon md:text-xs">BloodQuest Organisers</span>
        </span>
        <LogoutButton />
      </header>

      <main className="mx-auto max-w-2xl space-y-6 p-4 py-8 md:p-8">
        {request.status === "pending" ? (
          <section className="px-card space-y-4 p-6" aria-labelledby="pending-title">
            <p className="px-h inline-block border-2 border-ink bg-gold px-2 py-1 text-[0.5rem]">Request received</p>
            <h1 id="pending-title" className="px-h text-sm leading-relaxed md:text-base">Your organiser account is being reviewed</h1>
            <p>
              Thanks for signing up <strong>{org}</strong>. The BloodQuest team checks every organiser before giving access to
              the organiser tools, so donors know each blood drive comes from a real organisation.
            </p>
            <ol className="space-y-2 border-l-4 border-gold pl-4">
              <li><strong>1. Done:</strong> account created and email confirmed.</li>
              <li><strong>2. Now:</strong> the team reviews your request (usually within a day).</li>
              <li><strong>3. Next:</strong> once approved, log in again and you land on Organiser HQ to create blood drives and track attendance.</li>
            </ol>
            <button type="button" onClick={goToOrganiserHq} className="px-btn px-btn-brand">Check my status</button>
          </section>
        ) : (
          <section className="px-card space-y-4 p-6" aria-labelledby="rejected-title">
            <p className="px-h inline-block border-2 border-ink bg-blush px-2 py-1 text-[0.5rem]">Not approved</p>
            <h1 id="rejected-title" className="px-h text-sm leading-relaxed md:text-base">Your organiser request was not approved</h1>
            <p>
              The request for <strong>{org}</strong> was not approved. If you think this is a mistake, message the BloodQuest team on
              one of the channels below.
            </p>
            <button
              type="button"
              onClick={() => {
                continueAsDonor(request.userId);
                // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- a full load is needed so the role checks run again
                window.location.assign("/");
              }}
              className="px-btn px-btn-light"
            >
              Use BloodQuest as a donor instead
            </button>
          </section>
        )}
        <div className="bg-maroon px-4 py-5">
          <SocialLinks variant="compact" />
        </div>
      </main>
    </div>
  );
}
