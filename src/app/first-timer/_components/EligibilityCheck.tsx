"use client";

import Link from "next/link";
import { useState } from "react";
import { playSound } from "@/lib/sound";
import { DISCLAIMER, EMPTY_FORM, RULES, evaluate, questions, type Answer, type Form, type Note, type Outcome, type Result } from "@/lib/first-timer/eligibility";
import PixelIcon from "./PixelIcon";

const CHOICES: { value: Exclude<Answer, "">; label: string }[] = [
  { value: "yes", label: "Yes" },
  { value: "no", label: "No" },
  { value: "unsure", label: "Not sure" },
];

function Choice({ legend, value, onChange }: { legend: string; value: Answer; onChange: (a: Answer) => void }) {
  return (
    <fieldset className="space-y-2">
      <legend className="text-base">{legend}</legend>
      <div className="grid grid-cols-3 gap-2">
        {CHOICES.map((c) => (
          <button
            key={c.value}
            type="button"
            aria-pressed={value === c.value}
            onClick={() => onChange(c.value)}
            className={`px-h min-h-11 border-4 border-ink px-1 text-[0.55rem] ${value === c.value ? "bg-brand text-white shadow-[3px_3px_0_#3a0f14]" : "bg-white text-muted"}`}
          >
            {c.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

const TITLES: Record<Outcome, { head: string; icon: "shieldGreen" | "heart" | "clipboard"; blurb: string }> = {
  ready: { head: "Quest ready!", icon: "shieldGreen", blurb: "Everything looks good. You are ready to join a drive." },
  later: { head: "Not ready today", icon: "heart", blurb: "Almost there! A few small things to sort out, then you are good to go." },
  medical: { head: "Medical check needed", icon: "clipboard", blurb: "Nothing here stops you, but please confirm with the medical staff at the blood drive." },
};

function Notes({ heading, notes }: { heading?: string; notes: Note[] }) {
  if (!notes.length) return null;
  return (
    <div className="space-y-2">
      {heading && <p className="px-h text-[0.5rem] text-muted">{heading}</p>}
      <ul className="space-y-2">
        {notes.map((n, i) => (
          <li key={i} className="border-4 border-ink bg-blush p-3 text-sm">
            <span className="px-h mr-2 text-[0.5rem] text-brand">{n.title}</span>
            {n.advice}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function EligibilityCheck({ onChecked, onWalk }: { onChecked: (o: Outcome) => void; onWalk: () => void }) {
  const [form, setForm] = useState<Form>(EMPTY_FORM);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const set = <K extends keyof Form>(k: K, v: Form[K]) => setForm((f) => ({ ...f, [k]: v }));

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const r = evaluate(form);
    if ("error" in r) return setError(r.error);
    setError("");
    setResult(r.result);
    playSound(r.result.outcome === "ready" ? "success" : "tap");
    onChecked(r.result.outcome);
  }

  if (result) {
    const t = TITLES[result.outcome];
    return (
      <section className="space-y-5" aria-label="Readiness result" aria-live="polite">
        <div className={`px-card space-y-3 p-5 text-center md:p-8 ${result.outcome === "ready" ? "border-[#2e9e4f]" : ""}`}>
          <div className="flex justify-center">
            <div className={result.outcome === "ready" ? "px-bob" : undefined}>
              <PixelIcon name={t.icon} scale={8} />
            </div>
          </div>
          <h2 className="px-h text-sm leading-relaxed md:text-base">{t.head}</h2>
          <p>{t.blurb}</p>
        </div>
        <Notes notes={result.later} heading={result.outcome === "later" ? "What to do" : undefined} />
        <Notes notes={result.medical} heading={result.later.length ? "Also check with staff" : "Ask the medical staff"} />
        <p className="border-4 border-dashed border-ink bg-white p-3 text-sm">{DISCLAIMER}</p>
        <div className="grid gap-3 md:grid-cols-2">
          <button type="button" className="px-btn px-btn-brand" onClick={onWalk}>Start the walkthrough</button>
          <Link href="/events" className="px-btn px-btn-gold">Browse drives</Link>
        </div>
        <button type="button" className="px-btn px-btn-light w-full" onClick={() => setResult(null)}>Check again</button>
      </section>
    );
  }

  return (
    <form className="space-y-5" onSubmit={submit} noValidate aria-label="Quest readiness check">
      <div className="px-card space-y-4 p-5 md:p-8">
        <p className="px-h text-[0.55rem] text-brand">Quest readiness check</p>
        <p className="text-sm text-muted">Quick questions, no judgement. Your answers stay on this screen and are never saved.</p>
        <div className="grid grid-cols-2 gap-3">
          <label className="space-y-1">
            <span className="px-h block text-[0.5rem]">Age</span>
            <input className="px-input" type="number" inputMode="numeric" min={1} max={120} value={form.age} onChange={(e) => set("age", e.target.value)} placeholder="e.g. 20" />
          </label>
          <label className="space-y-1">
            <span className="px-h block text-[0.5rem]">Weight (kg)</span>
            <input className="px-input" type="number" inputMode="decimal" min={1} max={400} value={form.weight} onChange={(e) => set("weight", e.target.value)} placeholder="e.g. 55" />
          </label>
        </div>
        {form.age === String(RULES.minorAge) && (
          <Choice legend="Do you have a parent or guardian's written consent?" value={form.consent} onChange={(a) => set("consent", a)} />
        )}
        {questions.map((q) => (
          <Choice key={q.key} legend={q.text} value={form[q.key]} onChange={(a) => set(q.key, a)} />
        ))}
      </div>
      {error && (
        <p role="alert" className="border-4 border-ink bg-white p-3 text-sm text-brand">{error}</p>
      )}
      <button type="submit" className="px-btn px-btn-brand w-full">Check my readiness</button>
    </form>
  );
}
