"use client";

// Quest details (from Wan's PR #19): registration status, organiser outcome and cancellation.
// Accepted quests come from the shared reminders store, outcomes from src/lib/quest-outcome.ts.
import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import QuestCancellation from "@/components/QuestCancellation";
import { isRegistrationClosed } from "@/lib/drives";
import type { DonationEvent } from "@/lib/sample-data";
import { useQuestRegistration } from "@/lib/quest-registration";
import {
  getQuestOutcomesSnapshot,
  getServerQuestOutcomesSnapshot,
  parseQuestOutcomes,
  questOutcomeOptions,
  subscribeToQuestOutcomes,
  type QuestOutcome,
} from "@/lib/quest-outcome";

export default function EventDetails({ event }: { event: DonationEvent }) {
  const { today, activeEvent, isAccepted } = useQuestRegistration();
  const outcomeSnapshot = useSyncExternalStore(subscribeToQuestOutcomes, getQuestOutcomesSnapshot, getServerQuestOutcomesSnapshot);
  const [cancelMessage, setCancelMessage] = useState("");
  const isUpcoming = event.date >= today;
  const closed = isRegistrationClosed(event, today);
  const { drive } = event;
  let outcomes: Record<string, QuestOutcome> = {};
  let outcomeError = "";
  try {
    outcomes = parseQuestOutcomes(outcomeSnapshot);
  } catch (error) {
    outcomeError = error instanceof Error ? error.message : "Could not read the organiser update.";
  }

  const isRegistered = isAccepted(event.id);
  const otherActiveEvent = activeEvent && activeEvent.id !== event.id ? activeEvent : undefined;
  const outcome = questOutcomeOptions.find((option) => option.value === outcomes[event.id]);
  const left = event.slots - event.registered;
  const full = left <= 0;
  const capacity = Math.min(100, Math.round((event.registered / event.slots) * 100));
  const date = new Date(`${event.date}T00:00:00`).toLocaleDateString("en-MY", { day: "numeric", month: "long", year: "numeric" });

  return (
    <div className="space-y-5">
      <section className="px-card space-y-5 p-5 md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="px-h text-[0.6rem] text-brand">{date}</p>
          <span className="flex flex-wrap gap-2">
            {isRegistered && <span className="px-h border-2 border-ink bg-brand px-2 py-1 text-[0.45rem] text-white">Quest accepted</span>}
            <span className={`px-h border-2 border-ink px-2 py-1 text-[0.45rem] ${isUpcoming && !closed ? "bg-gold" : "bg-blush"}`}>
              {!isUpcoming ? "Quest ended" : closed ? "Registration closed" : full && !isRegistered ? "Full" : "Quest available"}
            </span>
          </span>
        </div>
        <h1 className="text-3xl font-bold leading-tight md:text-4xl">{event.title}</h1>
        <p className="text-lg text-muted">{event.location} · {event.organiser}</p>
        <div className="grid grid-cols-2 gap-3 md:max-w-lg">
          <div className="border-4 border-ink bg-white p-3">
            <p className="px-h text-[0.5rem] text-muted">Slots left</p>
            <p className="px-h mt-2 text-base md:text-xl">{left}</p>
          </div>
          <div className="border-4 border-ink bg-gold p-3">
            <p className="px-h text-[0.5rem]">Reward</p>
            <p className="px-h mt-2 text-base md:text-xl">+1 XP</p>
          </div>
        </div>
        <div>
          <div className="mb-2 flex items-center justify-between text-sm">
            <span className="text-muted">{event.registered} of {event.slots} heroes registered</span>
            <span className="px-h text-[0.5rem] text-maroon">{capacity}% full</span>
          </div>
          <div className="h-4 border-4 border-ink bg-blush" role="progressbar" aria-label={`${capacity}% of quest slots registered`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={capacity}>
            <div className="h-full bg-brand" style={{ width: `${capacity}%` }} />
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
            <dd className="mt-1">{left}</dd>
          </div>
          {drive && (
            <>
              <div>
                <dt className="px-h text-[0.5rem] text-muted">Time</dt>
                <dd className="mt-1">{drive.startTime} to {drive.endTime}</dd>
              </div>
              <div>
                <dt className="px-h text-[0.5rem] text-muted">Register by</dt>
                <dd className="mt-1">{new Date(`${drive.registrationDeadline}T00:00:00`).toLocaleDateString("en-MY", { day: "numeric", month: "long", year: "numeric" })}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="px-h text-[0.5rem] text-muted">Address</dt>
                <dd className="mt-1 whitespace-pre-wrap break-words">{drive.address}</dd>
              </div>
              {drive.description && (
                <div className="sm:col-span-2">
                  <dt className="px-h text-[0.5rem] text-muted">About this drive</dt>
                  <dd className="mt-1 whitespace-pre-wrap break-words">{drive.description}</dd>
                </div>
              )}
              {drive.donorInformation && (
                <div className="sm:col-span-2">
                  <dt className="px-h text-[0.5rem] text-muted">Donor information</dt>
                  <dd className="mt-1 whitespace-pre-wrap break-words">{drive.donorInformation}</dd>
                </div>
              )}
              {drive.contactEmail && (
                <div className="sm:col-span-2">
                  <dt className="px-h text-[0.5rem] text-muted">Event contact</dt>
                  <dd className="mt-1 break-words">
                    {[drive.contactName, drive.contactEmail, drive.contactPhone].filter(Boolean).join(" · ")}
                  </dd>
                </div>
              )}
            </>
          )}
        </dl>
      </section>

      {isRegistered && (
        <section className="px-card space-y-4 bg-blush p-5" aria-labelledby="registration-status-title">
          <h2 id="registration-status-title" className="px-h text-[0.6rem]">Your registered quest</h2>
          <p>You are registered for this event. Please arrive at {event.location} on {date}.</p>
          {!drive && (
          <div className="border-4 border-ink bg-white p-4" role="status" aria-live="polite">
            <p className="px-h text-[0.5rem] text-muted">Organiser outcome</p>
            {!isUpcoming && outcome && (
              <p className="px-h mt-2 inline-block border-2 border-ink bg-gold px-2 py-1 text-[0.5rem]">{outcome.shortLabel}</p>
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
          )}
          {isUpcoming && (
            <QuestCancellation
              questId={event.id}
              onCancelled={() => setCancelMessage("Your quest has been cancelled. Your feedback was not submitted in this prototype.")}
            />
          )}
        </section>
      )}

      {cancelMessage && <p className="px-card bg-gold p-4" role="status">{cancelMessage}</p>}
      {!isRegistered && isUpcoming && !closed && !full && otherActiveEvent && (
        <section className="px-card space-y-3 bg-blush p-4" role="alert">
          <h2 className="px-h text-[0.55rem]">You have registered to another quest</h2>
          <p>Focus on {otherActiveEvent.title} first. You can only have one upcoming quest at a time.</p>
          <Link href={`/events/${otherActiveEvent.id}`} className="px-btn px-btn-brand">View your registered quest</Link>
        </section>
      )}
      {!isRegistered && isUpcoming && !closed && !full && !otherActiveEvent && (
        <Link href={`/events/${event.id}/register`} className="px-btn px-btn-brand">Accept quest</Link>
      )}
      {!isUpcoming && !isRegistered && <p className="px-card p-4 text-muted" role="status">This quest has ended.</p>}
      {!isRegistered && isUpcoming && closed && <p className="px-card p-4 text-muted" role="status">Registration for this quest has closed.</p>}
      {!isRegistered && isUpcoming && !closed && full && <p className="px-card p-4 text-muted" role="status">This quest is full.</p>}
      <Link href="/events" className="px-btn px-btn-light">Back to quest board</Link>
    </div>
  );
}
