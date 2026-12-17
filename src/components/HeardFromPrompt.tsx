"use client";

// A one-time, skippable question for members who signed up before "where did you hear about us" existed
// (or skipped it). Saves the answer to their profile; the admin page counts them.
import { useEffect, useState } from "react";
import HeardFromChoice from "@/components/HeardFromChoice";
import { createClient } from "@/lib/supabase/client";
import type { HeardFrom } from "@/lib/heard-from";
import type { Role } from "@/lib/use-role";

const SKIP_KEY = "bq.heardFrom.skipped"; // holds the user id of whoever tapped Skip on this browser

export default function HeardFromPrompt({ role }: { role: Role }) {
  const [userId, setUserId] = useState<string | null>(null);
  const [choice, setChoice] = useState<HeardFrom | "">("");
  const [state, setState] = useState<"idle" | "saving" | "done" | "error">("idle");

  useEffect(() => {
    if (role !== "donor" && role !== "organiser") return;
    let active = true;
    const supabase = createClient();
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      const user = session?.user;
      if (!user || !active || window.localStorage.getItem(SKIP_KEY) === user.id) return;
      const { data, error } = await supabase.from("profiles").select("heard_from").eq("id", user.id).maybeSingle();
      // An error means the column is not in the database yet: stay quiet. Only ask if there is no answer.
      if (active && !error && data && data.heard_from === null) setUserId(user.id);
    });
    return () => {
      active = false;
    };
  }, [role]);

  if (!userId || state === "done") {
    return state === "done" ? <p role="status" className="border-b-4 border-ink bg-gold px-4 py-2 text-sm">Thanks! That helps us reach more heroes.</p> : null;
  }

  async function save() {
    if (!choice || !userId) return;
    setState("saving");
    const { error } = await createClient().from("profiles").update({ heard_from: choice }).eq("id", userId);
    setState(error ? "error" : "done");
  }

  return (
    <section className="border-b-4 border-ink bg-gold p-4" aria-labelledby="heard-title">
      <div className="mx-auto max-w-2xl space-y-3">
        <h2 id="heard-title" className="px-h text-[0.6rem] leading-relaxed">Quick question: where did you hear about BloodQuest?</h2>
        <HeardFromChoice value={choice} onChange={setChoice} disabled={state === "saving"} />
        {state === "error" && <p role="alert" className="border-4 border-ink bg-brand px-3 py-2 text-sm text-white">Could not save that. Please try again.</p>}
        <div className="flex flex-wrap gap-3">
          <button type="button" disabled={!choice || state === "saving"} onClick={() => void save()} className="px-btn px-btn-brand disabled:opacity-60">
            {state === "saving" ? "Saving…" : "Send"}
          </button>
          <button
            type="button"
            onClick={() => {
              window.localStorage.setItem(SKIP_KEY, userId);
              setUserId(null);
            }}
            className="px-btn px-btn-light"
          >
            Skip
          </button>
        </div>
      </div>
    </section>
  );
}
