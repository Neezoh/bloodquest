"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";
import type { MobileBloodDrive } from "@/lib/supabase/database.types";

function getLocalDate() {
  const date = new Date();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function toLocalDate(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function addDays(date: string, days: number) {
  const d = new Date(`${date}T00:00:00`);
  d.setDate(d.getDate() + days);
  return toLocalDate(d);
}

// The next occurrence of a weekday (0 = Sunday ... 6 = Saturday), never today.
function nextWeekday(weekday: number) {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + (((weekday - d.getDay() + 7) % 7) || 7));
  return toLocalDate(d);
}

// One-tap answers for the common choices, so organisers type as little as possible.
const DATE_PRESETS = [
  { label: "Next Saturday", get: () => nextWeekday(6) },
  { label: "Next Sunday", get: () => nextWeekday(0) },
  { label: "In 2 weeks", get: () => addDays(getLocalDate(), 14) },
];
const TIME_PRESETS = [
  { label: "9 am - 1 pm", start: "09:00", end: "13:00" },
  { label: "10 am - 4 pm", start: "10:00", end: "16:00" },
  { label: "2 pm - 6 pm", start: "14:00", end: "18:00" },
];
const SLOT_PRESETS = [50, 100, 150, 200];

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`px-h min-h-11 border-4 border-ink px-3 text-[0.5rem] ${
        active ? "bg-brand text-white shadow-[3px_3px_0_#3a0f14]" : "bg-white text-ink"
      }`}
    >
      {children}
    </button>
  );
}

function formatDate(date: string) {
  return new Date(`${date}T00:00:00`).toLocaleDateString("en-MY", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatTime(time: string) {
  return time.slice(0, 5);
}

export default function CreateEventPage() {
  const supabaseConfigured = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  );
  const [createdDrives, setCreatedDrives] = useState<MobileBloodDrive[]>([]);
  const [loadError, setLoadError] = useState("");
  /** Sign-ups per drive id; null until known. */
  const [signups, setSignups] = useState<Record<string, number> | null>(null);
  const [error, setError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [success, setSuccess] = useState("");
  const [isLoading, setIsLoading] = useState(supabaseConfigured);
  const [isSaving, setIsSaving] = useState(false);
  // Fields that quick-pick buttons and prefill can set (the rest stay plain uncontrolled inputs).
  const [organiser, setOrganiser] = useState("");
  const [date, setDate] = useState("");
  const [deadline, setDeadline] = useState("");
  const [deadlineEdited, setDeadlineEdited] = useState(false);
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [slots, setSlots] = useState("");
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [formKey, setFormKey] = useState(0);

  // Choosing the drive date also suggests a registration deadline 2 days before (never in the past).
  function chooseDate(next: string) {
    setDate(next);
    if (next && !deadlineEdited) {
      const suggested = addDays(next, -2);
      const today = getLocalDate();
      setDeadline(suggested < today ? today : suggested);
    }
  }

  useEffect(() => {
    if (!supabaseConfigured) return;

    let active = true;

    async function loadDrives() {
      try {
        const supabase = createClient();
        const { data: { user }, error: authError } = await supabase.auth.getUser();

        if (authError) {
          if (active) setLoadError(`Could not verify your Supabase session: ${authError.message}`);
          return;
        }
        if (!user) {
          if (active) setLoadError("Sign in to Supabase with an organiser account to view saved drives.");
          return;
        }

        const { data, error: queryError } = await supabase
          .from("mobile_blood_drives")
          .select("*")
          .order("drive_date", { ascending: true });

        if (queryError) {
          if (active) setLoadError(`Could not load saved drives: ${queryError.message}`);
          return;
        }

        if (active) {
          setCreatedDrives(data);
          setLoadError("");
        }

        const { data: people, error: signupError } = await supabase.rpc("organiser_drive_signups");
        if (active && !signupError && people) {
          const counts: Record<string, number> = {};
          for (const p of people) counts[p.drive_id] = (counts[p.drive_id] ?? 0) + 1;
          setSignups(counts);
        }
      } catch (caught) {
        if (active) {
          const detail = caught instanceof Error ? caught.message : "Unexpected error.";
          setLoadError(`Could not connect to Supabase: ${detail}`);
        }
      } finally {
        if (active) setIsLoading(false);
      }
    }

    void loadDrives();
    return () => {
      active = false;
    };
  }, [supabaseConfigured]);

  // Prefill what we already know about the signed-in organiser: their organisation and contact details.
  useEffect(() => {
    if (!supabaseConfigured) return;
    let active = true;
    (async () => {
      try {
        const supabase = createClient();
        const { data: { session } } = await supabase.auth.getSession();
        const user = session?.user;
        if (!user || !active) return;
        setContactEmail((current) => current || user.email || "");
        const [{ data: profile }, { data: member }] = await Promise.all([
          supabase.from("profiles").select("nickname").eq("id", user.id).maybeSingle(),
          supabase.from("organisation_members").select("organisation_id").limit(1).maybeSingle(),
        ]);
        if (active && profile?.nickname) setContactName((current) => current || profile.nickname || "");
        if (member) {
          const { data: org } = await supabase.from("organisations").select("name").eq("id", member.organisation_id).maybeSingle();
          if (active && org?.name) setOrganiser((current) => current || org.name);
        }
      } catch {
        // Prefill is a convenience: the organiser can always type the details instead.
      }
    })();
    return () => {
      active = false;
    };
  }, [supabaseConfigured]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoadError("");
    setSuccess("");
    setSaveError("");

    const formData = new FormData(event.currentTarget);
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

    if (!supabaseConfigured) {
      setSaveError("Supabase is not configured. Add the project URL and anon key to .env.local, then restart the app.");
      return;
    }

    setIsSaving(true);
    try {
      const supabase = createClient();
      const { data: { user }, error: authError } = await supabase.auth.getUser();

      if (authError) {
        setSaveError(`Could not verify your Supabase session: ${authError.message}`);
        return;
      }
      if (!user) {
        setSaveError("Sign in to Supabase with an organiser account before saving a drive.");
        return;
      }

      const { data: drive, error: insertError } = await supabase
        .from("mobile_blood_drives")
        .insert({
          title,
          organiser,
          drive_date: date,
          start_time: startTime,
          end_time: endTime,
          location,
          address,
          slots,
          registration_deadline: registrationDeadline,
          contact_name: contactName,
          contact_email: contactEmail,
          contact_phone: contactPhone || null,
          description: description || null,
          donor_information: donorInformation || null,
        })
        .select("*")
        .single();

      if (insertError) {
        setSaveError(`Could not save the drive to Supabase: ${insertError.message}`);
        return;
      }
      if (!drive) {
        setSaveError("Supabase did not return the saved drive. Please try again.");
        return;
      }

      setCreatedDrives((drives) =>
        [...drives, drive].sort((a, b) => a.drive_date.localeCompare(b.drive_date)),
      );
      setSuccess(`${title} was saved to Supabase.`);
      // Start a fresh form but keep the organisation and contact details for the next drive.
      setDate("");
      setDeadline("");
      setDeadlineEdited(false);
      setStartTime("");
      setEndTime("");
      setSlots("");
      setFormKey((k) => k + 1);
    } catch (caught) {
      const detail = caught instanceof Error ? caught.message : "Unexpected error.";
      setSaveError(`Could not connect to Supabase: ${detail}`);
    } finally {
      setIsSaving(false);
    }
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

      {!supabaseConfigured && (
        <p className="border-4 border-ink bg-blush p-4 text-maroon" role="alert">
          Supabase is not configured. Add the project URL and anon key to .env.local, then restart the app.
        </p>
      )}
      {loadError && (
        <p className="border-4 border-ink bg-blush p-4 text-maroon" role="alert">
          {loadError}
        </p>
      )}
      {saveError && (
        <p className="border-4 border-ink bg-blush p-4 text-maroon" role="alert">
          {saveError}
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

      <form key={formKey} onSubmit={handleSubmit} className="px-card space-y-8 p-5 md:p-7">
        <p className="border-l-4 border-gold pl-3 text-sm text-muted">
          Quick start: your organisation and contact details are filled in for you, and common dates, times and slot
          counts are one tap. Required fields are marked *.
        </p>

        <section className="space-y-4">
          <h2 className="px-h border-b-4 border-ink pb-2 text-[0.65rem] text-maroon">Drive details</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="block">
              <span className="px-h text-[0.55rem]">Drive name *</span>
              <input name="title" required maxLength={100} className="px-input mt-2" placeholder="e.g. Community mobile blood drive" />
            </label>
            <label className="block">
              <span className="px-h text-[0.55rem]">Organising organisation *</span>
              <input
                name="organiser"
                required
                maxLength={100}
                className="px-input mt-2"
                placeholder="Organisation or event host"
                value={organiser}
                onChange={(e) => setOrganiser(e.target.value)}
              />
            </label>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="px-h border-b-4 border-ink pb-2 text-[0.65rem] text-maroon">Date and time</h2>
          <div className="space-y-2">
            <p className="px-h text-[0.55rem]">Quick pick a date</p>
            <div className="flex flex-wrap gap-2">
              {DATE_PRESETS.map((p) => (
                <Chip key={p.label} active={date === p.get()} onClick={() => chooseDate(p.get())}>{p.label}</Chip>
              ))}
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="block">
              <span className="px-h text-[0.55rem]">Drive date *</span>
              <input name="date" type="date" required className="px-input mt-2" value={date} onChange={(e) => chooseDate(e.target.value)} />
            </label>
            <label className="block">
              <span className="px-h text-[0.55rem]">Registration deadline *</span>
              <input
                name="registrationDeadline"
                type="date"
                required
                className="px-input mt-2"
                value={deadline}
                onChange={(e) => {
                  setDeadline(e.target.value);
                  setDeadlineEdited(true);
                }}
              />
              <span className="mt-1 block text-sm text-muted">Set to 2 days before the drive. Change it if you like.</span>
            </label>
          </div>
          <div className="space-y-2">
            <p className="px-h text-[0.55rem]">Quick pick a time</p>
            <div className="flex flex-wrap gap-2">
              {TIME_PRESETS.map((p) => (
                <Chip
                  key={p.label}
                  active={startTime === p.start && endTime === p.end}
                  onClick={() => {
                    setStartTime(p.start);
                    setEndTime(p.end);
                  }}
                >
                  {p.label}
                </Chip>
              ))}
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="block">
              <span className="px-h text-[0.55rem]">Start time *</span>
              <input name="startTime" type="time" required className="px-input mt-2" value={startTime} onChange={(e) => setStartTime(e.target.value)} />
            </label>
            <label className="block">
              <span className="px-h text-[0.55rem]">End time *</span>
              <input name="endTime" type="time" required className="px-input mt-2" value={endTime} onChange={(e) => setEndTime(e.target.value)} />
            </label>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="px-h border-b-4 border-ink pb-2 text-[0.65rem] text-maroon">Venue and capacity</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="block">
              <span className="px-h text-[0.55rem]">Venue name *</span>
              <input name="location" required maxLength={120} className="px-input mt-2" placeholder="Building, mall, campus, or mobile unit" />
            </label>
            <div>
              <label className="block">
                <span className="px-h text-[0.55rem]">Available appointment slots *</span>
                <input
                  name="slots"
                  type="number"
                  min="1"
                  max="5000"
                  step="1"
                  required
                  className="px-input mt-2"
                  placeholder="e.g. 80"
                  value={slots}
                  onChange={(e) => setSlots(e.target.value)}
                />
              </label>
              <div className="mt-2 flex flex-wrap gap-2">
                {SLOT_PRESETS.map((n) => (
                  <Chip key={n} active={slots === String(n)} onClick={() => setSlots(String(n))}>{n}</Chip>
                ))}
              </div>
            </div>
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
          <h2 className="px-h border-b-4 border-ink pb-2 text-[0.65rem] text-maroon">Contact</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="block">
              <span className="px-h text-[0.55rem]">Event contact name *</span>
              <input
                name="contactName"
                required
                maxLength={100}
                className="px-input mt-2"
                placeholder="Who should donors ask?"
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
              />
            </label>
            <label className="block">
              <span className="px-h text-[0.55rem]">Event contact email *</span>
              <input
                name="contactEmail"
                type="email"
                required
                maxLength={254}
                className="px-input mt-2"
                placeholder="name@organisation.org"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
              />
            </label>
          </div>
        </section>

        <details className="border-4 border-ink bg-blush p-4">
          <summary className="px-h min-h-11 cursor-pointer py-3 text-[0.55rem] text-maroon">
            Optional details: about the drive, phone, donor information
          </summary>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <label className="block md:col-span-2">
              <span className="px-h text-[0.55rem]">About this drive</span>
              <textarea
                name="description"
                maxLength={1000}
                className="px-input mt-2 min-h-28 py-3"
                placeholder="Share a short overview of the event."
              />
            </label>
            <label className="block">
              <span className="px-h text-[0.55rem]">Event contact phone</span>
              <input name="contactPhone" type="tel" maxLength={30} className="px-input mt-2" placeholder="e.g. 012-345 6789" />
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
        </details>

        <button type="submit" disabled={isSaving} className="px-btn px-btn-brand w-full disabled:cursor-not-allowed disabled:opacity-50 md:w-auto">
          {isSaving ? "Saving..." : "Save mobile blood drive"}
        </button>
      </form>

      <section className="space-y-4">
        <div>
          <h2 className="px-h text-xs md:text-sm">Upcoming drives</h2>
        </div>
        {!supabaseConfigured || loadError ? (
          <div className="px-card p-5 text-muted">Upcoming drives appear here after Supabase is configured and you sign in.</div>
        ) : isLoading ? (
          <div className="px-card p-5 text-muted">Loading saved drives...</div>
        ) : createdDrives.length === 0 ? (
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
                    <dd>{formatDate(drive.drive_date)} · {formatTime(drive.start_time)}–{formatTime(drive.end_time)}</dd>
                  </div>
                  <div>
                    <dt className="px-h text-[0.5rem] text-muted">Venue</dt>
                    <dd>{drive.location}<br />{drive.address}</dd>
                  </div>
                  <div>
                    <dt className="px-h text-[0.5rem] text-muted">Appointments and registration</dt>
                    <dd>{drive.slots} slots · Register by {formatDate(drive.registration_deadline)}</dd>
                  </div>
                  {signups && (
                    <div>
                      <dt className="px-h text-[0.5rem] text-muted">Sign-ups</dt>
                      <dd>
                        {signups[drive.id] ?? 0} of {drive.slots} ·{" "}
                        <Link href="/dashboard/attendance" className="underline">See names</Link>
                      </dd>
                    </div>
                  )}
                  <div>
                    <dt className="px-h text-[0.5rem] text-muted">Event contact</dt>
                    <dd>{drive.contact_name} · {drive.contact_email}{drive.contact_phone ? ` · ${drive.contact_phone}` : ""}</dd>
                  </div>
                  {drive.description && (
                    <div>
                      <dt className="px-h text-[0.5rem] text-muted">About this drive</dt>
                      <dd className="whitespace-pre-wrap">{drive.description}</dd>
                    </div>
                  )}
                  {drive.donor_information && (
                    <div>
                      <dt className="px-h text-[0.5rem] text-muted">Donor information</dt>
                      <dd className="whitespace-pre-wrap">{drive.donor_information}</dd>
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
