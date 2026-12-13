"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import PixelDrop from "@/components/PixelDrop";
import QuestCancellation from "@/components/QuestCancellation";
import { addCalendarMonths, getTodayInMalaysia } from "@/lib/event-dates";
import { donor, events } from "@/lib/sample-data";
import {
  clearQuestRegistration,
  getQuestRegistrationSnapshot,
  getServerQuestRegistrationSnapshot,
  parseQuestRegistration,
  readQuestRegistration,
  saveQuestRegistration,
  subscribeToQuestRegistration,
  type QuestRegistration,
} from "@/lib/quest-registration";
import {
  clearQuestOutcomes,
  getQuestOutcomesSnapshot,
  getServerQuestOutcomesSnapshot,
  parseQuestOutcomes,
  subscribeToQuestOutcomes,
  type QuestOutcome,
} from "@/lib/quest-outcome";

function formatDate(date: string) {
  return new Date(`${date}T00:00:00`).toLocaleDateString("en-MY", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function RegisterPage() {
  const { id } = useParams<{ id: string }>();
  const event = events.find((e) => e.id === id);
  const savedSnapshot = useSyncExternalStore(
    subscribeToQuestRegistration,
    getQuestRegistrationSnapshot,
    getServerQuestRegistrationSnapshot,
  );
  const outcomeSnapshot = useSyncExternalStore(
    subscribeToQuestOutcomes,
    getQuestOutcomesSnapshot,
    getServerQuestOutcomesSnapshot,
  );
  const [operationError, setOperationError] = useState("");
  const [cancelMessage, setCancelMessage] = useState("");
  let registration: QuestRegistration | null = null;
  let registrationStorageError = "";
  let outcomes: Record<string, QuestOutcome> = {};
  let outcomeStorageError = "";
  try {
    registration = parseQuestRegistration(savedSnapshot);
    if (registration && !events.some((listedEvent) => listedEvent.id === registration?.eventId)) {
      registrationStorageError = "Your saved quest is no longer on the quest board.";
    }
  } catch (error) {
    registrationStorageError = error instanceof Error ? error.message : "Could not read your saved quest.";
  }
  try {
    outcomes = parseQuestOutcomes(outcomeSnapshot);
  } catch (error) {
    outcomeStorageError = error instanceof Error ? error.message : "Could not read organiser outcomes.";
  }

  if (!event) return <p>Event not found.</p>;

  if (registrationStorageError || outcomeStorageError)
    return (
      <div className="px-card space-y-4 p-6">
        {registrationStorageError && (
          <>
            <p role="alert" className="text-maroon">{registrationStorageError}</p>
            <button
              type="button"
              className="px-btn px-btn-brand"
              onClick={() => {
                try {
                  clearQuestRegistration();
                  setOperationError("");
                } catch (error) {
                  setOperationError(error instanceof Error ? error.message : "Could not clear the saved quest.");
                }
              }}
            >
              Clear saved quest
            </button>
          </>
        )}
        {outcomeStorageError && (
          <>
            <p role="alert" className="text-maroon">{outcomeStorageError}</p>
            <button
              type="button"
              className="px-btn px-btn-brand"
              onClick={() => {
                try {
                  clearQuestOutcomes();
                  setOperationError("");
                } catch (error) {
                  setOperationError(error instanceof Error ? error.message : "Could not clear saved organiser outcomes.");
                }
              }}
            >
              Clear saved organiser outcomes
            </button>
          </>
        )}
        {operationError && <p role="alert" className="text-maroon">{operationError}</p>}
      </div>
    );

  const todayString = getTodayInMalaysia();
  const registeredEvent = registration
    ? events.find((listedEvent) => listedEvent.id === registration.eventId)
    : undefined;
  const activeEvent = registeredEvent && registeredEvent.date >= todayString
    ? registeredEvent
    : undefined;
  const alreadyRegisteredForThisEvent = activeEvent?.id === event.id;
  const otherActiveEvent = activeEvent && activeEvent.id !== event.id ? activeEvent : undefined;
  const successfulDonationDate = Object.entries(outcomes).reduce<string | undefined>(
    (latestDate, [eventId, outcome]) => {
      if (outcome !== "donated") return latestDate;
      const donationEvent = events.find((listedEvent) => listedEvent.id === eventId);
      if (!donationEvent || donationEvent.date >= todayString) return latestDate;
      return !latestDate || donationEvent.date > latestDate ? donationEvent.date : latestDate;
    },
    undefined,
  );
  const latestDonationDate = successfulDonationDate && successfulDonationDate > donor.lastDonation
    ? successfulDonationDate
    : donor.lastDonation;
  const earliestNextDonation = addCalendarMonths(latestDonationDate, 3);
  const successCooldownApplies = Boolean(
    successfulDonationDate &&
    successfulDonationDate >= donor.lastDonation &&
    todayString < addCalendarMonths(successfulDonationDate, 3),
  );
  const cooldownApplies = todayString < earliestNextDonation;

  if (alreadyRegisteredForThisEvent)
    return (
      <div className="px-card space-y-5 p-6 text-center">
        <div className="flex justify-center"><PixelDrop size={64} /></div>
        <h1 className="px-h text-sm md:text-base">Quest accepted!</h1>
        <p className="text-muted">We&apos;ll remind you before {event.title}.</p>
        <p className="text-sm text-muted">Your quest status is saved on this browser only. Don&apos;t enter real personal details; this prototype does not send registrations to organisers.</p>
        <QuestCancellation
          onCancelled={() => setCancelMessage("Your quest has been cancelled. Your feedback was not submitted in this prototype.")}
        />
        <Link href="/events" className="px-btn px-btn-brand">Back to quest board</Link>
      </div>
    );

  if (otherActiveEvent)
    return (
      <div className="px-card space-y-4 p-6">
        <h1 className="px-h text-xs leading-relaxed md:text-sm">You have registered to another quest</h1>
        <p>Focus on this quest first: <strong>{otherActiveEvent.title}</strong>.</p>
        <p>This prototype allows one active quest per browser at a time. Cancel the current quest before accepting another.</p>
        <Link href={`/events/${otherActiveEvent.id}`} className="px-btn px-btn-brand">
          Manage your quest
        </Link>
        <Link href="/events" className="px-btn px-btn-light">Back to quest board</Link>
      </div>
    );

  if (event.date < todayString)
    return (
      <div className="px-card space-y-4 p-6">
        <h1 className="px-h text-xs leading-relaxed md:text-sm">This quest has ended</h1>
        <p>You can no longer register for {event.title}.</p>
        <Link href={`/events/${event.id}`} className="px-btn px-btn-brand">View quest details</Link>
        <Link href="/events" className="px-btn px-btn-light">Back to quest board</Link>
      </div>
    );

  if (cooldownApplies)
    return (
      <div className="px-card space-y-4 p-6">
        <h1 className="px-h text-xs leading-relaxed md:text-sm">
          {successCooldownApplies ? "You have donated blood" : "Please wait before donating again"}
        </h1>
        <p>
          {successCooldownApplies
            ? "You have donated blood, wait another 3 months after successful donation before accepting another quest."
            : "Based on the sample profile's last recorded whole-blood donation, you can accept another quest from"}{" "}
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
      {operationError && <p className="px-card p-4 text-maroon" role="alert">{operationError}</p>}
      <form
        onSubmit={(submitEvent) => {
          submitEvent.preventDefault();
          try {
            const currentRegistration = readQuestRegistration();
            const currentEvent = currentRegistration
              ? events.find((item) => item.id === currentRegistration.eventId)
              : undefined;
            if (currentRegistration && currentEvent && currentEvent.date >= todayString) {
              saveQuestRegistration(currentRegistration);
              setOperationError(
                currentEvent.id === event.id
                  ? "You are already registered for this quest."
                  : `You have registered to another quest: ${currentEvent.title}. Focus on it first.`,
              );
              return;
            }
            const nextRegistration = { eventId: event.id };
            saveQuestRegistration(nextRegistration);
            setOperationError("");
          } catch (error) {
            setOperationError(error instanceof Error ? error.message : "Could not save your quest.");
          }
        }}
        className="px-card space-y-5 p-6"
      >
        <h1 className="px-h text-xs leading-relaxed md:text-sm">Join: {event.title}</h1>
        <p className="border-l-4 border-gold pl-3 text-muted">
          Prototype only: your quest status is saved on this browser. Registration details are not sent to organisers. Do not enter real personal data.
        </p>
        <p className="text-sm text-muted">
          A 3-month interval is used here as a general whole-blood donation reminder. This does not confirm eligibility; donation-centre staff make the final decision.
        </p>
        <label className="block">
          <span className="px-h text-[0.6rem]">Hero name</span>
          <input required className="px-input mt-2" />
        </label>
        <label className="block">
          <span className="px-h text-[0.6rem]">Blood type</span>
          <select className="px-input mt-2">
            {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-", "Not sure"].map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
        <label className="flex min-h-11 items-center gap-3">
          <input type="checkbox" required className="size-6 accent-brand" />
          <span>Remind me about this event</span>
        </label>
        <button className="px-btn px-btn-brand w-full md:w-auto">Accept quest</button>
      </form>
    </div>
  );
}
