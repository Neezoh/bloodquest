export const questOutcomeOptions = [
  { value: "donated", label: "Successfully donated at the event", shortLabel: "Success" },
  { value: "attended_not_eligible", label: "Attended, but was not eligible after further checkup", shortLabel: "Attended" },
  { value: "did_not_attend", label: "Did not attend", shortLabel: "Failed to Attend" },
] as const;

export type QuestOutcome = (typeof questOutcomeOptions)[number]["value"];
export type QuestOutcomes = Record<string, QuestOutcome>;

const storageKey = "bloodquest:event-outcomes";
const storageErrorPrefix = "bloodquest:outcome-storage-error:";
const changeEvent = "bloodquest:event-outcome-change";

export function subscribeToQuestOutcomes(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(changeEvent, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(changeEvent, onChange);
  };
}

export function getQuestOutcomesSnapshot() {
  try {
    return window.localStorage.getItem(storageKey);
  } catch {
    return `${storageErrorPrefix}unavailable`;
  }
}

export function getServerQuestOutcomesSnapshot() {
  return null;
}

export function parseQuestOutcomes(saved: string | null): QuestOutcomes {
  if (saved?.startsWith(storageErrorPrefix)) {
    throw new Error("Browser storage is unavailable. Enable browser storage to manage event outcomes.");
  }
  if (saved === null) return {};

  const parsed: unknown = JSON.parse(saved);
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    throw new Error("Saved event outcomes are invalid.");
  }

  const outcomes: QuestOutcomes = {};
  for (const [eventId, value] of Object.entries(parsed)) {
    const option = questOutcomeOptions.find((item) => item.value === value);
    if (!eventId || !option) {
      throw new Error("Saved event outcomes are invalid.");
    }
    outcomes[eventId] = option.value;
  }
  return outcomes;
}

export function saveQuestOutcome(eventId: string, outcome: QuestOutcome) {
  const outcomes = parseQuestOutcomes(getQuestOutcomesSnapshot());
  outcomes[eventId] = outcome;
  window.localStorage.setItem(storageKey, JSON.stringify(outcomes));
  window.dispatchEvent(new Event(changeEvent));
}

export function clearQuestOutcomes() {
  window.localStorage.removeItem(storageKey);
  window.dispatchEvent(new Event(changeEvent));
}
