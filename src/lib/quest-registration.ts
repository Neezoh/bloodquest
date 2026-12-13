export type QuestRegistration = {
  eventId: string;
};

const storageKey = "bloodquest:active-quest-registration";
const storageErrorPrefix = "bloodquest:storage-error:";
const changeEvent = "bloodquest:quest-registration-change";

export function subscribeToQuestRegistration(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(changeEvent, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(changeEvent, onChange);
  };
}

export function getQuestRegistrationSnapshot() {
  try {
    return window.localStorage.getItem(storageKey);
  } catch {
    return `${storageErrorPrefix}unavailable`;
  }
}

export function getServerQuestRegistrationSnapshot() {
  return null;
}

export function parseQuestRegistration(saved: string | null): QuestRegistration | null {
  if (saved?.startsWith(storageErrorPrefix)) {
    throw new Error("Browser storage is unavailable. Enable browser storage to manage your quest.");
  }
  if (saved === null) return null;

  const parsed: unknown = JSON.parse(saved);
  if (
    typeof parsed !== "object" ||
    parsed === null ||
    !("eventId" in parsed) ||
    typeof parsed.eventId !== "string"
  ) {
    throw new Error("Saved quest registration is invalid.");
  }

  return { eventId: parsed.eventId };
}

export function readQuestRegistration() {
  return parseQuestRegistration(getQuestRegistrationSnapshot());
}

export function saveQuestRegistration(registration: QuestRegistration) {
  window.localStorage.setItem(storageKey, JSON.stringify(registration));
  window.dispatchEvent(new Event(changeEvent));
}

export function clearQuestRegistration() {
  window.localStorage.removeItem(storageKey);
  window.dispatchEvent(new Event(changeEvent));
}
