"use client";

// Quest registration (from Wan's PR #19). Accepting goes through the shared reminders store,
// so the quest board badges and the alert bell's reminders stay in step.
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import PixelDrop from "@/components/PixelDrop";
import QuestCancellation from "@/components/QuestCancellation";
import { addCalendarMonths } from "@/lib/event-dates";
import { BLOOD_TYPES, saveBloodType, useDonor } from "@/lib/donor";
import { isRegistrationClosed, joinDrive, useQuestEvents } from "@/lib/drives";
import { acceptQuest, useQuestRegistration } from "@/lib/quest-registration";
import {
  clearQuestOutcomes,
  getQuestOutcomesSnapshot,
  getServerQuestOutcomesSnapshot,
  parseQuestOutcomes,
  subscribeToQuestOutcomes,
  type QuestOutcome,
} from "@/lib/quest-outcome";

function formatDate(date: string) {
  return new Date(`${date}T00:00:00`).toLocaleDateString("en-MY", { day: "numeric", month: "long", year: "numeric" });
}

export default function RegisterPage() {
  const { id } = useParams<{ id: string }>();
  const { events, status } = useQuestEvents();
  const event = events.find((e) => e.id === id);
  const { today, activeEvent, isAccepted } = useQuestRegistration();
  const donor = useDonor();
  const { lastDonation } = donor;
  const accountReady = donor.status === "ready";
  const outcomeSnapshot = useSyncExternalStore(subscribeToQuestOutcomes, getQuestOutcomesSnapshot, getServerQuestOutcomesSnapshot);
  const [cancelMessage, setCancelMessage] = useState("");
  const [joinError, setJoinError] = useState("");
  const [joining, setJoining] = useState(false);
  let outcomes: Record<string, QuestOutcome> = {};
  let outcomeStorageError = "";
  try {
    outcomes = parseQuestOutcomes(outcomeSnapshot);
  } catch (error) {
    outcomeStorageError = error instanceof Error ? error.message : "Could not read organiser outcomes.";
  }

  // Wait for published drives before deciding: they also count toward the one-quest limit.
  if (status === "loading") return <div className="px-card min-h-64 p-6" />;

  if (!event) return <p>{status === "error" ? "Could not load this quest. Please refresh the page." : "Event not found."}</p>;

  if (outcomeStorageError)
    return (
      <div className="px-card space-y-4 p-6">
        <p role="alert" className="text-maroon">{outcomeStorageError}</p>
        <button type="button" className="px-btn px-btn-brand" onClick={() => clearQuestOutcomes()}>
          Clear saved organiser outcomes
        </button>
      </div>
    );

  const otherActiveEvent = activeEvent && activeEvent.id !== event.id ? activeEvent : undefined;
  const successfulDonationDate = Object.entries(outcomes).reduce<string | undefined>((latestDate, [eventId, outcome]) => {
    if (outcome !== "donated") return latestDate;
    const donationEvent = events.find((listedEvent) => listedEvent.id === eventId);
    if (!donationEvent || donationEvent.date >= today) return latestDate;
    return !latestDate || donationEvent.date > latestDate ? donationEvent.date : latestDate;
  }, undefined);
  // The wait is counted from the latest donation: one recorded on the account, or one the organiser just marked.
  const latestDonationDate = [successfulDonationDate, lastDonation].filter((d): d is string => Boolean(d)).sort().pop();
  const earliestNextDonation = latestDonationDate ? addCalendarMonths(latestDonationDate, 3) : "";
  const successCooldownApplies = Boolean(
    successfulDonationDate && (!lastDonation || successfulDonationDate >= lastDonation) && today < addCalendarMonths(successfulDonationDate, 3),
  );
  const cooldownApplies = Boolean(earliestNextDonation) && today < earliestNextDonation;

  if (isAccepted(event.id))
    return (
      <div className="px-card space-y-5 p-6 text-center">
        <div className="flex justify-center"><PixelDrop size={64} /></div>
        <h1 className="px-h text-sm md:text-base">Quest accepted!</h1>
        {event.drive ? (
          <p className="text-muted">You are signed up for {event.title}. {event.organiser} can now see your sign-up.</p>
        ) : (
          <>
            <p className="text-muted">We&apos;ll remind you before {event.title}.</p>
            <p className="text-sm text-muted">
              Your quest status is saved on this browser only. Don&apos;t enter real personal details; this prototype does not send registrations to organisers.
            </p>
          </>
        )}
        {cancelMessage && <p className="bg-gold p-3" role="status">{cancelMessage}</p>}
        {event.date >= today && (
          <QuestCancellation
            questId={event.id}
            onCancelled={() => setCancelMessage("Your quest has been cancelled. Your feedback was not submitted in this prototype.")}
          />
        )}
        <Link href="/events" className="px-btn px-btn-brand">Back to quest board</Link>
      </div>
    );

  if (otherActiveEvent)
    return (
      <div className="px-card space-y-4 p-6">
        <h1 className="px-h text-xs leading-relaxed md:text-sm">You have registered to another quest</h1>
        <p>Focus on this quest first: <strong>{otherActiveEvent.title}</strong>.</p>
        <p>This prototype allows one upcoming quest at a time. Cancel the current quest before accepting another.</p>
        <Link href={`/events/${otherActiveEvent.id}`} className="px-btn px-btn-brand">Manage your quest</Link>
        <Link href="/events" className="px-btn px-btn-light">Back to quest board</Link>
      </div>
    );

  if (event.date < today)
    return (
      <div className="px-card space-y-4 p-6">
        <h1 className="px-h text-xs leading-relaxed md:text-sm">This quest has ended</h1>
        <p>You can no longer register for {event.title}.</p>
        <Link href={`/events/${event.id}`} className="px-btn px-btn-brand">View quest details</Link>
        <Link href="/events" className="px-btn px-btn-light">Back to quest board</Link>
      </div>
    );

  if (isRegistrationClosed(event, today))
    return (
      <div className="px-card space-y-4 p-6">
        <h1 className="px-h text-xs leading-relaxed md:text-sm">Registration has closed</h1>
        <p>You can no longer register for {event.title}.</p>
        <Link href={`/events/${event.id}`} className="px-btn px-btn-brand">View quest details</Link>
        <Link href="/events" className="px-btn px-btn-light">Back to quest board</Link>
      </div>
    );

  if (event.slots <= event.registered)
    return (
      <div className="px-card space-y-4 p-6">
        <h1 className="px-h text-xs leading-relaxed md:text-sm">This quest is full</h1>
        <p>There are no places left for {event.title}.</p>
        <Link href="/events" className="px-btn px-btn-brand">Back to quest board</Link>
      </div>
    );

  // An organiser's drive needs an account, so the sign-up can reach the organiser.
  if (event.drive && donor.status !== "ready") {
    if (donor.status === "loading") return <div className="px-card min-h-64 p-6" />;
    return (
      <div className="px-card space-y-4 p-6">
        <h1 className="px-h text-xs leading-relaxed md:text-sm">Sign in to join</h1>
        <p>You need a BloodQuest account to sign up for {event.title}.</p>
        <Link href="/login" className="px-btn px-btn-brand">Sign in</Link>
        <Link href={`/events/${event.id}`} className="px-btn px-btn-light">View quest details</Link>
      </div>
    );
  }

  if (cooldownApplies)
    return (
      <div className="px-card space-y-4 p-6">
        <h1 className="px-h text-xs leading-relaxed md:text-sm">
          {successCooldownApplies ? "You have donated blood" : "Please wait before donating again"}
        </h1>
        <p>
          {successCooldownApplies
            ? "You have donated blood, wait another 3 months after successful donation before accepting another quest."
            : "Based on your last recorded whole-blood donation, you can accept another quest from"}{" "}
          <strong>{formatDate(earliestNextDonation)}</strong>.
        </p>
        <p className="text-muted">
          This is a general reminder, not medical clearance. Donation-centre staff must confirm your eligibility and the required interval.
        </p>
        <Link href="/events" className="px-btn px-btn-brand">Back to quest board</Link>
      </div>
    );

  return (
    <div className="space-y-4">
      {cancelMessage && <p className="px-card bg-gold p-4" role="status">{cancelMessage}</p>}
      <form
        // Remounts once the account has loaded, so the fields below fill in with the person's own details.
        key={donor.userId ?? donor.status}
        onSubmit={async (submitEvent) => {
          submitEvent.preventDefault();
          const form = new FormData(submitEvent.currentTarget);
          const chosen = form.get("bloodType");
          // If their profile has no blood type yet, keep the one they picked here.
          if (accountReady && !donor.bloodType && typeof chosen === "string" && chosen !== "Not sure") {
            void saveBloodType(chosen as (typeof BLOOD_TYPES)[number]);
          }
          if (!event.drive) return acceptQuest(event.id);
          setJoinError("");
          setJoining(true);
          try {
            const bloodType = typeof chosen === "string" && chosen !== "Not sure" ? chosen : null;
            await joinDrive(event.id, String(form.get("heroName") ?? ""), bloodType);
          } catch (caught) {
            setJoinError(caught instanceof Error ? caught.message : "Could not sign you up. Please try again.");
          } finally {
            setJoining(false);
          }
        }}
        className="px-card space-y-5 p-6"
      >
        <p className="px-h text-[0.55rem] text-brand">Quest registration</p>
        <h1 className="px-h text-xs leading-relaxed md:text-sm">Join: {event.title}</h1>
        <p className="border-l-4 border-gold pl-3 text-muted">
          {event.drive
            ? `Your hero name and blood type are sent to ${event.organiser} so they know who is coming. A nickname is fine.`
            : "Prototype only: your quest status is saved on this browser. Registration details are not sent to organisers. Do not enter real personal data."}
        </p>
        <p className="text-sm text-muted">
          A 3-month interval is used here as a general whole-blood donation reminder. This does not confirm eligibility; donation-centre staff make the final decision.
        </p>
        <label className="block">
          <span className="px-h text-[0.6rem]">Hero name</span>
          <input name="heroName" required maxLength={40} defaultValue={accountReady ? donor.name : ""} className="px-input mt-2" />
          {accountReady && <span className="mt-1 block text-sm text-muted">Filled in from your account.</span>}
        </label>
        <label className="block">
          <span className="px-h text-[0.6rem]">Blood type</span>
          <select name="bloodType" defaultValue={donor.bloodType ?? "Not sure"} className="px-input mt-2">
            {[...BLOOD_TYPES, "Not sure"].map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
          {accountReady && (
            <span className="mt-1 block text-sm text-muted">
              {donor.bloodType ? "Filled in from your account." : "Not on your profile yet: we'll save what you pick."}
            </span>
          )}
        </label>
        <label className="flex min-h-11 items-center gap-3">
          <input type="checkbox" required className="size-6 accent-brand" />
          <span>{event.drive ? "Share these details with the organiser" : "Remind me about this event"}</span>
        </label>
        {joinError && <p className="border-4 border-ink bg-blush p-3 text-maroon" role="alert">{joinError}</p>}
        <button disabled={joining} className="px-btn px-btn-brand w-full disabled:opacity-50 md:w-auto">
          {joining ? "Signing up..." : "Accept quest"}
        </button>
      </form>
    </div>
  );
}
