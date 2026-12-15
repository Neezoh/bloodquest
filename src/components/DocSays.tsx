"use client";

// Doc, the mascot, with a speech bubble showing the latest announcement from the BloodQuest team
// (posted on the admin page). Uses the existing Mascot as it is.
import { useEffect, useState } from "react";
import Mascot from "@/components/Mascot";
import { createClient } from "@/lib/supabase/client";

const DEFAULT_LINE = "Welcome, hero! Ready for your next quest?";
const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

export default function DocSays() {
  const [announcement, setAnnouncement] = useState<{ message: string; created_at: string } | null>(null);
  useEffect(() => {
    if (!configured) return;
    let active = true;
    createClient()
      .rpc("latest_announcement")
      .then(({ data }) => {
        if (active) setAnnouncement(data);
      });
    return () => {
      active = false;
    };
  }, []);

  const posted = announcement ? new Date(announcement.created_at).toLocaleDateString("en-MY", { day: "numeric", month: "short" }) : null;
  return (
    <section className="flex items-end gap-4" aria-label="Message from Doc">
      <div className="shrink-0">
        <Mascot frame="idle" scale={3} />
      </div>
      <div className="px-card relative mb-4 flex-1 p-3">
        <span
          aria-hidden
          className="absolute top-1/2 -left-[10px] size-3 -translate-y-1/2 rotate-45 border-b-4 border-l-4 border-ink bg-white"
        />
        <p className="px-h text-[0.55rem] leading-relaxed text-maroon">{announcement ? `Doc says · ${posted}` : "Doc says"}</p>
        <p className="mt-1 whitespace-pre-line break-words">{announcement?.message ?? DEFAULT_LINE}</p>
      </div>
    </section>
  );
}
