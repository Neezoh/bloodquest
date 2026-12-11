"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import type { FormEvent } from "react";

type CreatedDrive = {
  id: string;
  title: string;
  organiser: string;
  date: string;
  startTime: string;
  endTime: string;
  location: string;
  address: string;
  slots: number;
  registrationDeadline: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  description: string;
  donorInformation: string;
};

const STORAGE_KEY = "bloodquest.organiser.mobile-drives";
const DRIVE_CHANGE_EVENT = "bloodquest:mobile-drives-updated";
const STORAGE_UNAVAILABLE = "__bloodquest_storage_unavailable__";

function getLocalDate() {
  const date = new Date();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function isCreatedDrive(value: unknown): value is CreatedDrive {
  if (typeof value !== "object" || value === null) return false;

  const drive = value as Record<string, unknown>;
  const stringFields = [
    "id",
    "title",
    "organiser",
    "date",
    "startTime",
    "endTime",
    "location",
    "address",
    "registrationDeadline",
    "contactName",
    "contactEmail",
    "contactPhone",
    "description",
    "donorInformation",
  ];

  return (
    stringFields.every((field) => typeof drive[field] === "string") &&
    typeof drive.slots === "number" &&
    Number.isInteger(drive.slots)
  );
}

function formatDate(date: string) {
  return new Date(`${date}T00:00:00`).toLocaleDateString("en-MY", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getDriveSnapshot() {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return STORAGE_UNAVAILABLE;
  }
}

function subscribeToDriveChanges(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(DRIVE_CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(DRIVE_CHANGE_EVENT, onChange);
  };
}

function readSavedDrives(snapshot: string | null) {
  if (snapshot === STORAGE_UNAVAILABLE) {
    return {
      drives: [] as CreatedDrive[],
      error: "This browser does not allow access to local storage, so drives cannot be saved.",
    };
  }
  if (snapshot === null) return { drives: [] as CreatedDrive[], error: "" };

  let parsed: unknown;
  try {
    parsed = JSON.parse(snapshot);
  } catch {
    return {
      drives: [] as CreatedDrive[],
      error: "Saved drive data could not be read. Saving a new drive will replace the unreadable data.",
    };
  }

  if (!Array.isArray(parsed) || !parsed.every(isCreatedDrive)) {
    return {
      drives: [] as CreatedDrive[],
      error: "Saved drive data has an unexpected format. Saving a new drive will replace the unreadable data.",
    };
  }
  return { drives: parsed, error: "" };
}

export default function CreateEventPage() {
  const snapshot = useSyncExternalStore(subscribeToDriveChanges, getDriveSnapshot, () => null);
  const savedDrives = useMemo(() => readSavedDrives(snapshot), [snapshot]);
  const { drives: createdDrives } = savedDrives;
  const [error, setError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [success, setSuccess] = useState("");
  const storageError = savedDrives.error || saveError;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setSaveError("");

    const form = event.currentTarget;
    const formData = new FormData(form);
    const readText = (field: string) => {
      const value = formData.get(field);
      return typeof value === "string" ? value.trim() : "";
    };

    const title = readText("title");
    const organiser = readText("organiser");
    const date = readText("date");
    const startTime = readText("startTime");
    const endTime = readText("endTime");
    const location = readText("location");
    const address = readText("address");
    const slots = Number(readText("slots"));
    const registrationDeadline = readText("registrationDeadline");
    const contactName = readText("contactName");
    const contactEmail = readText("contactEmail");
    const contactPhone = readText("contactPhone");
    const description = readText("description");
    const donorInformation = readText("donorInformation");
    const today = getLocalDate();

    if (!title || !organiser || !date || !startTime || !endTime || !location || !address || !registrationDeadline || !contactName || !contactEmail) {
      setError("Complete all required fields before saving the drive.");
      return;
    }

    if (date < today || (date === today && startTime <= new Date().toTimeString().slice(0, 5))) {
      setError("Choose a start date and time in the future.");
      return;
    }

    if (endTime <= startTime) {
      setError("The end time must be later than the start time.");
      return;
    }

    if (registrationDeadline < today || registrationDeadline > date) {
      setError("The registration deadline must be today or later, and no later than the drive date.");
      return;
    }

    if (!Number.isInteger(slots) || slots < 1 || slots > 5000) {
      setError("Enter a whole number of appointment slots from 1 to 5,000.");
      return;
    }

    const drive: CreatedDrive = {
      id: crypto.randomUUID(),
      title,
      organiser,
      date,
      startTime,
      endTime,
      location,
      address,
      slots,
      registrationDeadline,
      contactName,
      contactEmail,
      contactPhone,
      description,
      donorInformation,
    };
    const nextDrives = [drive, ...createdDrives];

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextDrives));
    } catch {
      setSaveError("This browser could not save the drive. Check local storage access and available space, then try again.");
      setError("The drive was not saved. Please resolve the storage issue and try again.");
      return;
    }

    window.dispatchEvent(new Event(DRIVE_CHANGE_EVENT));
    setSuccess(`${title} was saved in this browser.`);
    form.reset();
  }

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <p className="px-h text-[0.55rem] text-brand">Organiser HQ / Event creation</p>
        <h1 className="px-h text-sm md:text-lg">Create a mobile blood drive</h1>
        <p className="max-w-3xl text-muted">
          Add the schedule, venue, appointment capacity, and contact details donors need to plan a visit.
        </p>
      </header>

      {storageError && (
        <p className="border-4 border-ink bg-blush p-4 text-maroon" role="alert">
          {storageError}
        </p>
      )}
      {error && (
        <p className="border-4 border-ink bg-blush p-4 text-maroon" role="alert">
          {error}
        </p>
      )}
      {success && (
        <p className="border-4 border-ink bg-gold p-4" role="status">
          {success}
        </p>
      )}

      <form onSubmit={handleSubmit} className="px-card space-y-8 p-5 md:p-7">
        <section className="space-y-4">
          <h2 className="px-h border-b-4 border-ink pb-2 text-[0.65rem] text-maroon">Drive details</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="block">
              <span className="px-h text-[0.55rem]">Drive name *</span>
              <input name="title" required maxLength={100} className="px-input mt-2" placeholder="e.g. Community mobile blood drive" />
            </label>
            <label className="block">
              <span className="px-h text-[0.55rem]">Organising organisation *</span>
              <input name="organiser" required maxLength={100} className="px-input mt-2" placeholder="Organisation or event host" />
            </label>
            <label className="block md:col-span-2">
              <span className="px-h text-[0.55rem]">About this drive</span>
              <textarea
                name="description"
                maxLength={1000}
                className="px-input mt-2 min-h-28 py-3"
                placeholder="Share a short overview of the event."
              />
            </label>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="px-h border-b-4 border-ink pb-2 text-[0.65rem] text-maroon">Date and venue</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="block">
              <span className="px-h text-[0.55rem]">Drive date *</span>
              <input name="date" type="date" required className="px-input mt-2" />
            </label>
            <label className="block">
              <span className="px-h text-[0.55rem]">Registration deadline *</span>
              <input name="registrationDeadline" type="date" required className="px-input mt-2" />
            </label>
            <label className="block">
              <span className="px-h text-[0.55rem]">Start time *</span>
              <input name="startTime" type="time" required className="px-input mt-2" />
            </label>
            <label className="block">
              <span className="px-h text-[0.55rem]">End time *</span>
              <input name="endTime" type="time" required className="px-input mt-2" />
            </label>
            <label className="block">
              <span className="px-h text-[0.55rem]">Venue name *</span>
              <input name="location" required maxLength={120} className="px-input mt-2" placeholder="Building, mall, campus, or mobile unit" />
            </label>
            <label className="block">
              <span className="px-h text-[0.55rem]">Available appointment slots *</span>
              <input name="slots" type="number" min="1" max="5000" step="1" required className="px-input mt-2" placeholder="e.g. 80" />
            </label>
            <label className="block md:col-span-2">
              <span className="px-h text-[0.55rem]">Full venue address *</span>
              <textarea
                name="address"
                required
                maxLength={300}
                className="px-input mt-2 min-h-20 py-3"
                placeholder="Street address, area, postcode, and city"
              />
            </label>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="px-h border-b-4 border-ink pb-2 text-[0.65rem] text-maroon">Contact and donor information</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="block">
              <span className="px-h text-[0.55rem]">Event contact name *</span>
              <input name="contactName" required maxLength={100} className="px-input mt-2" />
            </label>
            <label className="block">
              <span className="px-h text-[0.55rem]">Event contact email *</span>
              <input name="contactEmail" type="email" required maxLength={254} className="px-input mt-2" />
            </label>
            <label className="block">
              <span className="px-h text-[0.55rem]">Event contact phone</span>
              <input name="contactPhone" type="tel" maxLength={30} className="px-input mt-2" />
            </label>
            <label className="block md:col-span-2">
              <span className="px-h text-[0.55rem]">Donor preparation or eligibility information</span>
              <textarea
                name="donorInformation"
                maxLength={1000}
                className="px-input mt-2 min-h-28 py-3"
                placeholder="Add organiser-approved instructions. Follow your health partner's official guidance."
              />
            </label>
          </div>
        </section>

        <button type="submit" className="px-btn px-btn-brand w-full md:w-auto">
          Save mobile blood drive
        </button>
      </form>

      <section className="space-y-4">
        <div>
          <h2 className="px-h text-xs md:text-sm">Upcoming drives</h2>
        </div>
        {createdDrives.length === 0 ? (
          <div className="px-card p-5 text-muted">No drives created yet.</div>
        ) : (
          <div className="grid gap-5 lg:grid-cols-2">
            {createdDrives.map((drive) => (
              <article key={drive.id} className="px-card space-y-3 p-5">
                <div>
                  <p className="px-h text-[0.55rem] text-brand">Mobile blood drive</p>
                  <h3 className="mt-2 text-xl font-bold leading-tight">{drive.title}</h3>
                  <p className="mt-1 text-muted">{drive.organiser}</p>
                </div>
                <dl className="space-y-2 border-t-4 border-ink pt-3">
                  <div>
                    <dt className="px-h text-[0.5rem] text-muted">Date and time</dt>
                    <dd>{formatDate(drive.date)} · {drive.startTime}–{drive.endTime}</dd>
                  </div>
                  <div>
                    <dt className="px-h text-[0.5rem] text-muted">Venue</dt>
                    <dd>{drive.location}<br />{drive.address}</dd>
                  </div>
                  <div>
                    <dt className="px-h text-[0.5rem] text-muted">Appointments and registration</dt>
                    <dd>{drive.slots} slots · Register by {formatDate(drive.registrationDeadline)}</dd>
                  </div>
                  <div>
                    <dt className="px-h text-[0.5rem] text-muted">Event contact</dt>
                    <dd>{drive.contactName} · {drive.contactEmail}{drive.contactPhone ? ` · ${drive.contactPhone}` : ""}</dd>
                  </div>
                  {drive.description && (
                    <div>
                      <dt className="px-h text-[0.5rem] text-muted">About this drive</dt>
                      <dd className="whitespace-pre-wrap">{drive.description}</dd>
                    </div>
                  )}
                  {drive.donorInformation && (
                    <div>
                      <dt className="px-h text-[0.5rem] text-muted">Donor information</dt>
                      <dd className="whitespace-pre-wrap">{drive.donorInformation}</dd>
                    </div>
                  )}
                </dl>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
