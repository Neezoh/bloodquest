"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import QuestCancellation from "@/components/QuestCancellation";
import { getTodayInMalaysia } from "@/lib/event-dates";
import { events, type DonationEvent } from "@/lib/sample-data";
import {
  clearQuestRegistration,
  getQuestRegistrationSnapshot,
  getServerQuestRegistrationSnapshot,
  parseQuestRegistration,
  subscribeToQuestRegistration,
} from "@/lib/quest-registration";
import {
  getQuestOutcomesSnapshot,
  getServerQuestOutcomesSnapshot,
  parseQuestOutcomes,
  questOutcomeOptions,
  subscribeToQuestOutcomes,
  type QuestOutcome,
} from "@/lib/quest-outcome";

export default function EventDetails({ event }: { event: DonationEvent }) {
  const registrationSnapshot = useSyncExternalStore(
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
  const today = getTodayInMalaysia();
  const isUpcoming = event.date >= today;
  let savedEventId: string | null = null;
  let registrationError = "";
  let outcomes: Record<string, QuestOutcome> = {};
  let outcomeError = "";

  try {
    const registration = parseQuestRegistration(registrationSnapshot);
    if (registration) savedEventId = registration.eventId;
  } catch (error) {
    registrationError = error instanceof Error ? error.message : "Could not read your saved quest.";
  }
  try {
    outcomes = parseQuestOutcomes(outcomeSnapshot);
  } catch (error) {
    outcomeError = error instanceof Error ? error.message : "Could not read the organiser update.";
  }

  const isRegistered = savedEventId === event.id;
  const otherActiveEvent = savedEventId
    ? events.find((listedEvent) => listedEvent.id === savedEventId && listedEvent.id !== event.id && listedEvent.date >= today)
    : undefined;
  const outcome = questOutcomeOptions.find((option) => option.value === outcomes[event.id]);
  const date = new Date(`${event.date}T00:00:00`).toLocaleDateString("en-MY", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  function clearSavedQuest() {
    try {
      clearQuestRegistration();
      setOperationError("");
    } catch (error) {
      setOperationError(error instanceof Error ? error.message : "Could not clear the saved quest.");
    }
  }

  return (
    <div className="space-y-5">
      <section className="px-card space-y-4 p-6">
        <p className="px-h text-[0.6rem] text-brand">{date}</p>
        <h1 className="text-3xl font-bold leading-tight">{event.title}</h1>
        <p className="text-muted">{event.location} · {event.organiser}</p>
        <div className="grid grid-cols-2 gap-3 md:max-w-sm">
          <div className="border-4 border-ink p-3">
            <p className="px-h text-[0.5rem] text-muted">Slots left</p>
            <p className="px-h mt-1 text-base">{event.slots - event.registered}</p>
          </div>
          <div className="border-4 border-ink bg-gold p-3">
            <p className="px-h text-[0.5rem]">Reward</p>
            <p className="px-h mt-1 text-base">+1 XP</p>
          </div>
        </div>
        <dl className="grid gap-3 border-t-4 border-blush pt-4 sm:grid-cols-2">
          <div>
            <dt className="px-h text-[0.5rem] text-muted">Event date</dt>
            <dd className="mt-1">{date}</dd>
          </div>
          <div>
            <dt className="px-h text-[0.5rem] text-muted">Organiser</dt>
            <dd className="mt-1">{event.organiser}</dd>
          </div>
          <div>
            <dt className="px-h text-[0.5rem] text-muted">Venue</dt>
            <dd className="mt-1">{event.location}</dd>
          </div>
          <div>
            <dt className="px-h text-[0.5rem] text-muted">Available places</dt>
            <dd className="mt-1">{event.slots - event.registered}</dd>
          </div>
        </dl>
      </section>

      {registrationError && (
        <div className="px-card space-y-3 bg-blush p-4" role="alert">
          <p>{registrationError}</p>
          <button type="button" className="px-btn px-btn-brand" onClick={clearSavedQuest}>
            Clear saved quest
          </button>
        </div>
      )}
      {operationError && <p className="px-card p-4 text-maroon" role="alert">{operationError}</p>}

      {isRegistered && (
        <section className="px-card space-y-4 bg-blush p-5" aria-labelledby="registration-status-title">
          <h2 id="registration-status-title" className="px-h text-[0.6rem]">Your registered quest</h2>
          <p>You are registered for this event. Please arrive at {event.location} on {date}.</p>
          <div className="border-4 border-ink bg-white p-4" role="status" aria-live="polite">
            <p className="px-h text-[0.5rem] text-muted">Organiser outcome</p>
            {!isUpcoming && outcome && (
              <p className="mt-2 inline-block border-2 border-ink bg-gold px-2 py-1 px-h text-[0.5rem]">
                {outcome.shortLabel}
              </p>
            )}
            <p className="mt-2">
              {outcomeError
                ? "The organiser update is unavailable."
                : outcome
                  ? outcome.label
                  : isUpcoming
                    ? "The organiser can add your outcome after the event."
                    : "The organiser has not added an outcome yet."}
            </p>
            {outcomeError && <p className="mt-2 text-sm text-maroon" role="alert">{outcomeError}</p>}
          </div>
          {isUpcoming && (
            <QuestCancellation
              onCancelled={() => setCancelMessage("Your quest has been cancelled. Your feedback was not submitted in this prototype.")}
            />
          )}
        </section>
      )}

      {cancelMessage && <p className="px-card bg-gold p-4" role="status">{cancelMessage}</p>}
      {!registrationError && !isRegistered && isUpcoming && otherActiveEvent && (
        <section className="px-card space-y-3 bg-blush p-4" role="alert">
          <h2 className="px-h text-[0.55rem]">You have registered to another quest</h2>
          <p>Focus on {otherActiveEvent.title} first. You can only have one upcoming quest at a time.</p>
          <Link href={`/events/${otherActiveEvent.id}`} className="px-btn px-btn-brand">
            View your registered quest
          </Link>
        </section>
      )}
      {!registrationError && !isRegistered && isUpcoming && !otherActiveEvent && (
        <Link href={`/events/${event.id}/register`} className="px-btn px-btn-brand">
          Accept quest
        </Link>
      )}
      {!isUpcoming && !isRegistered && (
        <p className="px-card p-4 text-muted" role="status">This quest has ended.</p>
      )}
      <Link href="/events" className="px-btn px-btn-light">Back to quest board</Link>
    </div>
  );
}
