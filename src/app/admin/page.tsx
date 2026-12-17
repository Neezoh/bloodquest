"use client";

// Admin page: visits, early-access spots, organiser approvals and Doc's announcement.
// Only admins get data: every call below is re-checked in the database (supabase/migrations/0008_admin.sql).
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { heardFromLabel } from "@/lib/heard-from";
import type { AdminComment, AdminOverview } from "@/lib/supabase/database.types";

const KIND_LABEL: Record<string, string> = { hospital: "Hospital", ngo: "NGO", corporate: "Company", college: "College" };

function Stat({ label, value, note }: { label: string; value: number | string; note?: string }) {
  return (
    <div className="px-card border-l-8 border-l-brand p-4">
      <p className="px-h text-[0.5rem] text-muted">{label}</p>
      <p className="px-h mt-2 text-lg">{value}</p>
      {note && <p className="mt-1 text-sm text-muted">{note}</p>}
    </div>
  );
}

function SpotsBar({ label, taken, capacity }: { label: string; taken: number; capacity: number }) {
  const pct = capacity === 0 ? 100 : Math.min(100, Math.round((taken / capacity) * 100));
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2">
        <span className="px-h text-[0.55rem]">{label}</span>
        <span className="text-sm text-muted">{taken} of {capacity} taken</span>
      </div>
      <div className="mt-2 h-4 border-4 border-ink bg-blush" role="progressbar" aria-label={`${label} spots taken`} aria-valuemin={0} aria-valuemax={capacity} aria-valuenow={taken}>
        <div className="h-full bg-brand" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export default function AdminPage() {
  const [data, setData] = useState<AdminOverview | null>(null);
  const [comments, setComments] = useState<AdminComment[]>([]);
  const [openRequest, setOpenRequest] = useState<string | null>(null); // which application is expanded
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [donorCap, setDonorCap] = useState("");
  const [organiserCap, setOrganiserCap] = useState("");

  const [reload, setReload] = useState(0); // bump to fetch the overview again after an action

  useEffect(() => {
    let active = true;
    createClient()
      .rpc("admin_overview")
      .then(({ data: overview, error: loadError }) => {
        if (!active) return;
        if (loadError || !overview) {
          setError("Could not load the admin overview. You may not be an admin, or the admin SQL has not been run yet.");
          return;
        }
        setError("");
        setData(overview);
        setDonorCap(String(overview.signups.donor.capacity));
        setOrganiserCap(String(overview.signups.organiser.capacity));
      });
    createClient()
      .rpc("admin_announcement_comments")
      .then(({ data: list }) => {
        if (active) setComments(list ?? []);
      });
    return () => {
      active = false;
    };
  }, [reload]);

  async function run(action: () => PromiseLike<{ error: { message: string } | null }>, done: string) {
    setBusy(true);
    setNote("");
    const { error: actionError } = await action();
    setBusy(false);
    if (actionError) return setNote(`Something went wrong: ${actionError.message}`);
    setNote(done);
    setReload((n) => n + 1);
  }

  const supabase = createClient();

  if (error)
    return (
      <div className="px-card space-y-3 p-5">
        <h1 className="px-h text-sm">Admin</h1>
        <p role="alert" className="text-maroon">{error}</p>
      </div>
    );
  if (!data) return <div className="px-card p-5 text-muted" role="status">Loading the admin overview…</div>;

  const { visits, signups, requests, announcement } = data;
  const maxViews = Math.max(1, ...visits.daily.map((d) => d.views));
  const pending = requests.filter((r) => r.status === "pending");

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <p className="px-h inline-block border-2 border-ink bg-gold px-2 py-1 text-[0.5rem]">Admin</p>
        <h1 className="px-h text-sm leading-relaxed md:text-lg">BloodQuest control room</h1>
        <p className="text-muted">Visits, early-access spots, organiser requests and Doc&apos;s announcement.</p>
      </header>

      {note && <p role="status" className="border-4 border-ink bg-gold p-3">{note}</p>}

      <section aria-labelledby="visits-title" className="space-y-4">
        <h2 id="visits-title" className="px-h text-xs">Website visits</h2>
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <Stat label="Visits today" value={visits.today} note={`${visits.unique_today} people`} />
          <Stat label="Visits, all time" value={visits.total} />
          <Stat label="People, all time" value={visits.unique_total} note="One browser = one person" />
          <Stat label="People, last 7 days" value={visits.unique_7d} />
        </div>
        <div className="px-card p-4">
          <p className="px-h text-[0.55rem]">Page views, last 14 days</p>
          <div className="mt-4 flex h-32 items-end gap-1" role="img" aria-label="Bar chart of page views per day for the last 14 days">
            {visits.daily.map((d) => (
              <div key={d.day} className="flex h-full flex-1 flex-col items-center justify-end gap-1" title={`${d.day}: ${d.views} views, ${d.visitors} people`}>
                <div className="w-full bg-brand" style={{ height: `${(d.views / maxViews) * 100}%`, minHeight: d.views > 0 ? 4 : 0 }} />
              </div>
            ))}
          </div>
          <div className="mt-2 flex justify-between text-xs text-muted">
            <span>{visits.daily[0]?.day.slice(5)}</span>
            <span>{visits.daily[visits.daily.length - 1]?.day.slice(5)}</span>
          </div>
        </div>
      </section>

      <section aria-labelledby="waitlist-title" className="space-y-4">
        <h2 id="waitlist-title" className="px-h text-xs">Early-access waitlist</h2>
        <div className="px-card space-y-4 p-4">
          <SpotsBar label="Donors" taken={signups.donor.taken} capacity={signups.donor.capacity} />
          <SpotsBar label="Organisers" taken={signups.organiser.taken} capacity={signups.organiser.capacity} />
          <p className="text-sm text-muted">{signups.confirmed} accounts have confirmed their email.</p>
          <form
            className="grid gap-3 border-t-4 border-ink pt-4 sm:grid-cols-3"
            onSubmit={(e) => {
              e.preventDefault();
              void run(async () => {
                const donor = await supabase.rpc("admin_set_capacity", { p_role: "donor", p_capacity: Number(donorCap) });
                if (donor.error) return donor;
                return supabase.rpc("admin_set_capacity", { p_role: "organiser", p_capacity: Number(organiserCap) });
              }, "Spot limits saved.");
            }}
          >
            <label className="block">
              <span className="px-h text-[0.55rem]">Donor spots</span>
              <input type="number" min={0} max={100000} required value={donorCap} onChange={(e) => setDonorCap(e.target.value)} className="px-input mt-2" />
            </label>
            <label className="block">
              <span className="px-h text-[0.55rem]">Organiser spots</span>
              <input type="number" min={0} max={100000} required value={organiserCap} onChange={(e) => setOrganiserCap(e.target.value)} className="px-input mt-2" />
            </label>
            <button type="submit" disabled={busy} className="px-btn px-btn-brand self-end disabled:opacity-60">Save limits</button>
          </form>
        </div>
      </section>

      <section aria-labelledby="sources-title" className="space-y-4">
        <h2 id="sources-title" className="px-h text-xs">Where people heard about us</h2>
        {!data.sources ? (
          <p className="px-card p-4 text-muted">Not available yet: run the &quot;heard from&quot; SQL (0013) in Supabase.</p>
        ) : data.sources.length === 0 ? (
          <p className="px-card p-4 text-muted">No answers yet.</p>
        ) : (
          <div className="px-card space-y-4 p-4">
            {(() => {
              const top = Math.max(1, ...data.sources.map((s) => s.total));
              return data.sources.map((s) => (
                <div key={s.source}>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="px-h text-[0.55rem]">{heardFromLabel(s.source)}</span>
                    <span className="text-sm text-muted">{s.total} {s.total === 1 ? "person" : "people"} · {s.donors} donor{s.donors === 1 ? "" : "s"}, {s.organisers} organiser{s.organisers === 1 ? "" : "s"}</span>
                  </div>
                  <div className="mt-2 h-4 border-4 border-ink bg-blush" role="img" aria-label={`${s.total} from ${heardFromLabel(s.source)}`}>
                    <div className={`h-full ${s.source === "unanswered" ? "bg-muted" : "bg-brand"}`} style={{ width: `${(s.total / top) * 100}%` }} />
                  </div>
                </div>
              ));
            })()}
          </div>
        )}
      </section>

      <section aria-labelledby="requests-title" className="space-y-4">
        <h2 id="requests-title" className="px-h text-xs">Organiser requests ({pending.length} waiting)</h2>
        {requests.length === 0 ? (
          <p className="px-card p-4 text-muted">No organiser requests yet.</p>
        ) : (
          <ul className="space-y-3">
            {requests.map((r) => {
              const open = openRequest === r.id;
              const when = (iso: string) => new Date(iso).toLocaleString("en-MY", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });
              const details: [string, React.ReactNode][] = [
                ["Applicant", r.nickname ?? <span className="text-muted">Not given</span>],
                ["Email", <a key="e" href={`mailto:${r.email}`} className="break-all underline underline-offset-2">{r.email}</a>],
                ["Email confirmed", r.email_confirmed === undefined ? "Not available" : r.email_confirmed ? "Yes" : "No: they have not opened the confirmation link"],
                ["Organisation", r.organisation_name],
                ["Type", KIND_LABEL[r.organisation_kind]],
                ["Applied", when(r.created_at)],
                ["Status", r.status === "pending" ? "Waiting for a decision" : r.status === "approved" ? "Approved" : "Rejected"],
                ...(r.decided_at ? ([["Decided", when(r.decided_at)]] as [string, React.ReactNode][]) : []),
              ];
              return (
                <li key={r.id} className="px-card">
                  <div className="flex flex-wrap items-center justify-between gap-3 p-4">
                    <button
                      type="button"
                      aria-expanded={open}
                      aria-controls={`application-${r.id}`}
                      onClick={() => setOpenRequest(open ? null : r.id)}
                      className="min-w-0 flex-1 text-left"
                    >
                      <span className="block font-bold break-words">{r.organisation_name} <span className="text-muted">· {KIND_LABEL[r.organisation_kind]}</span></span>
                      <span className="block break-all text-sm text-muted">{r.email}</span>
                      <span className="mt-1 flex flex-wrap items-center gap-3">
                        <span className="px-h text-[0.5rem] text-maroon">{r.status}</span>
                        <span className="px-h text-[0.5rem] underline underline-offset-2">{open ? "Hide application" : "View application"}</span>
                      </span>
                    </button>
                    {r.status === "pending" && (
                      <div className="flex gap-2">
                        <button type="button" disabled={busy} className="px-btn px-btn-brand disabled:opacity-60" onClick={() => void run(() => supabase.rpc("admin_approve_request", { request_id: r.id }), `Approved ${r.organisation_name}.`)}>
                          Approve
                        </button>
                        <button type="button" disabled={busy} className="px-btn px-btn-light disabled:opacity-60" onClick={() => void run(() => supabase.rpc("admin_reject_request", { request_id: r.id }), `Rejected ${r.organisation_name}.`)}>
                          Reject
                        </button>
                      </div>
                    )}
                  </div>
                  {open && (
                    <dl id={`application-${r.id}`} className="grid gap-px border-t-4 border-ink bg-ink sm:grid-cols-2">
                      {details.map(([label, value]) => (
                        <div key={label} className="bg-blush p-3">
                          <dt className="px-h text-[0.5rem] text-muted">{label}</dt>
                          <dd className="mt-1 break-words">{value}</dd>
                        </div>
                      ))}
                      {details.length % 2 === 1 && <div aria-hidden className="hidden bg-blush sm:block" />}
                    </dl>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section aria-labelledby="announce-title" className="space-y-4">
        <h2 id="announce-title" className="px-h text-xs">Announcement from Doc</h2>
        <div className="px-card space-y-3 p-4">
          <p className="text-sm text-muted">
            {announcement ? <>Showing now: <strong className="text-ink">{announcement.message}</strong></> : "Nothing posted. Doc shows his welcome line."}
          </p>
          <form
            className="space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              void run(() => supabase.rpc("post_announcement", { p_message: message }), "Announcement posted. It shows on the home page now.").then(() => setMessage(""));
            }}
          >
            <label className="block">
              <span className="px-h text-[0.55rem]">New message ({message.length}/240)</span>
              <textarea required maxLength={240} value={message} onChange={(e) => setMessage(e.target.value)} className="px-input mt-2 min-h-24 py-3" placeholder="e.g. Blood drive at Dewan Utama this Saturday, 9am to 1pm. See you there!" />
            </label>
            <div className="flex flex-wrap gap-3">
              <button type="submit" disabled={busy || message.trim().length === 0} className="px-btn px-btn-brand disabled:opacity-60">Post announcement</button>
              {announcement && (
                <button type="button" disabled={busy} className="px-btn px-btn-light disabled:opacity-60" onClick={() => void run(() => supabase.rpc("clear_announcement"), "Announcement removed.")}>
                  Remove current
                </button>
              )}
            </div>
          </form>
        </div>
      </section>

      <section aria-labelledby="comments-title" className="space-y-4">
        <h2 id="comments-title" className="px-h text-xs">Comments on the announcement ({comments.length})</h2>
        {comments.length === 0 ? (
          <p className="px-card p-4 text-muted">No comments yet.</p>
        ) : (
          <ul className="space-y-3">
            {comments.map((c) => (
              <li key={c.id} className={`px-card flex flex-wrap items-center justify-between gap-3 p-4 ${c.hidden ? "opacity-60" : ""}`}>
                <div className="min-w-0">
                  <p className="px-h text-[0.5rem] text-maroon">{c.nickname} <span className="text-muted normal-case">· {c.email}</span></p>
                  <p className="mt-1 break-words whitespace-pre-line">{c.message}</p>
                  {c.hidden && <p className="px-h mt-1 text-[0.5rem]">Hidden from members</p>}
                </div>
                <button
                  type="button"
                  disabled={busy}
                  className="px-btn px-btn-light disabled:opacity-60"
                  onClick={() => void run(() => supabase.rpc("admin_set_comment_hidden", { p_comment_id: c.id, p_hidden: !c.hidden }), c.hidden ? "Comment shown again." : "Comment hidden.")}
                >
                  {c.hidden ? "Show" : "Hide"}
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
