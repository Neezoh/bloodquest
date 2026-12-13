"use client";

import { useState, useSyncExternalStore } from "react";
import { getTodayInMalaysia } from "@/lib/event-dates";
import {
  getQuestOutcomesSnapshot,
  getServerQuestOutcomesSnapshot,
  parseQuestOutcomes,
  questOutcomeOptions,
  saveQuestOutcome,
  subscribeToQuestOutcomes,
  type QuestOutcome,
} from "@/lib/quest-outcome";

export default function QuestOutcomeControls({
  eventId,
  eventDate,
  eventTitle,
}: {
  eventId: string;
  eventDate: string;
  eventTitle: string;
}) {
  const savedSnapshot = useSyncExternalStore(
    subscribeToQuestOutcomes,
    getQuestOutcomesSnapshot,
    getServerQuestOutcomesSnapshot,
  );
  const [operationError, setOperationError] = useState("");
  let outcomes: Record<string, QuestOutcome> = {};
  let storageError = operationError;

  try {
    outcomes = parseQuestOutcomes(savedSnapshot);
  } catch (error) {
    storageError = error instanceof Error ? error.message : "Could not read saved event outcomes.";
  }

  const isPastEvent = eventDate < getTodayInMalaysia();

  function chooseOutcome(outcome: QuestOutcome) {
    try {
      saveQuestOutcome(eventId, outcome);
      setOperationError("");
    } catch (error) {
      setOperationError(error instanceof Error ? error.message : "Could not save this event outcome.");
    }
  }

  return (
    <div className="min-w-64 space-y-2 py-2">
      <p className="text-xs text-muted">Sample donor outcome · {eventTitle}</p>
      {!isPastEvent && <p className="text-xs text-muted">Outcome choices unlock after the event date.</p>}
      <div className="flex min-w-64 flex-col gap-2">
        {questOutcomeOptions.map((option) => (
          <button
            key={option.value}
            type="button"
            className={`px-btn w-full text-left text-xs ${outcomes[eventId] === option.value ? "px-btn-brand" : "px-btn-light"}`}
            aria-pressed={outcomes[eventId] === option.value}
            aria-label={`${option.label} for ${eventTitle}`}
            disabled={!isPastEvent || Boolean(storageError)}
            onClick={() => chooseOutcome(option.value)}
          >
            {option.label}
          </button>
        ))}
      </div>
      {storageError && <p className="text-sm text-maroon" role="alert">{storageError}</p>}
    </div>
  );
}
