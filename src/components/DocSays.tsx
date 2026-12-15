"use client";

// Doc, the mascot, with a speech bubble showing the latest announcement from the BloodQuest team
// (posted on the admin page), and comments from members. Uses the existing Mascot as it is.
import Link from "next/link";
import { useEffect, useState } from "react";
import Mascot from "@/components/Mascot";
import HeroSprite from "@/app/profile/_components/HeroSprite";
import { findHero } from "@/app/profile/_lib/heroes";
import { createClient } from "@/lib/supabase/client";
import type { AnnouncementComment } from "@/lib/supabase/database.types";

const DEFAULT_LINE = "Welcome, hero! Ready for your next quest?";
const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

const ERRORS: Record<string, string> = {
  too_fast: "Please wait a few seconds before commenting again.",
  comment_limit: "You have reached the limit of 5 comments on this announcement.",
  announcement_closed: "This announcement has been replaced. Reload to see the new one.",
  comment_length: "Write between 1 and 200 characters.",
  sign_in_required: "Please log in to comment.",
};

export default function DocSays() {
  const [announcement, setAnnouncement] = useState<{ id: string; message: string; created_at: string } | null>(null);
  const [comments, setComments] = useState<AnnouncementComment[]>([]);
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [reload, setReload] = useState(0); // bump to fetch the comments again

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

  const announcementId = announcement?.id;
  useEffect(() => {
    if (!configured || !announcementId) return;
    let active = true;
    createClient()
      .rpc("announcement_comments", { p_announcement_id: announcementId })
      .then(({ data }) => {
        if (active) setComments(data ?? []);
      });
    return () => {
      active = false;
    };
  }, [announcementId, reload]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (!announcement) return;
    setBusy(true);
    setNote("");
    const { error } = await createClient().rpc("add_announcement_comment", { p_announcement_id: announcement.id, p_message: text });
    setBusy(false);
    if (error) {
      const key = Object.keys(ERRORS).find((k) => error.message.includes(k));
      return setNote(key ? ERRORS[key] : "Could not post your comment. Please try again.");
    }
    setText("");
    setReload((n) => n + 1);
  }

  async function remove(id: string) {
    await createClient().rpc("delete_my_announcement_comment", { p_comment_id: id });
    setReload((n) => n + 1);
  }

  const posted = announcement ? new Date(announcement.created_at).toLocaleDateString("en-MY", { day: "numeric", month: "short" }) : null;
  return (
    <section className="space-y-3" aria-label="Message from Doc">
      <div className="flex items-end gap-4">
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
          {announcement && (
            <button
              type="button"
              aria-expanded={open}
              onClick={() => setOpen((v) => !v)}
              className="px-h mt-3 min-h-11 border-4 border-ink bg-white px-3 text-[0.5rem] hover:bg-blush"
            >
              {open ? "Hide comments" : `Comments (${comments.length})`}
            </button>
          )}
        </div>
      </div>

      {announcement && open && (
        <div className="px-card space-y-3 p-3">
          {comments.length === 0 ? (
            <p className="px-2 text-sm text-muted">No comments yet. Be the first!</p>
          ) : (
            <ul className="max-h-64 space-y-2 overflow-y-auto pr-1" aria-label="Comments">
              {comments.map((c) => {
                const avatar = (
                  <span className="flex size-10 shrink-0 items-center justify-center border-4 border-ink bg-blush">
                    <HeroSprite hero={findHero(c.hero_id)} size={26} />
                  </span>
                );
                return (
                  <li key={c.id} className="flex items-start gap-2">
                    {c.profile_id ? (
                      <Link href={`/u/${c.profile_id}`} aria-label={`Visit ${c.nickname}'s profile`} className="shrink-0 hover:brightness-95">
                        {avatar}
                      </Link>
                    ) : (
                      avatar
                    )}
                    <div className="min-w-0 flex-1 border-4 border-ink bg-white px-2 py-1">
                      <p className="flex items-baseline justify-between gap-2">
                        {c.profile_id ? (
                          <Link href={`/u/${c.profile_id}`} className="px-h truncate text-[0.45rem] text-maroon underline underline-offset-2">
                            {c.nickname}{c.mine ? " (you)" : ""}
                          </Link>
                        ) : (
                          <span className="px-h truncate text-[0.45rem] text-maroon">{c.nickname}{c.mine ? " (you)" : ""}</span>
                        )}
                        <span className="shrink-0 text-xs text-muted">
                          {new Date(c.created_at).toLocaleDateString("en-MY", { day: "numeric", month: "short" })}
                        </span>
                      </p>
                      <p className="break-words text-sm leading-snug">{c.message}</p>
                      {c.mine && (
                        <button type="button" onClick={() => void remove(c.id)} className="min-h-6 text-xs text-muted underline underline-offset-2">
                          delete
                        </button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
          <form onSubmit={send} className="space-y-2">
            <div className="flex gap-2">
              <input
                required
                maxLength={200}
                value={text}
                onChange={(e) => setText(e.target.value)}
                aria-label="Your comment"
                className="px-input min-w-0 flex-1"
                placeholder="Say something kind…"
              />
              <button type="submit" disabled={busy || text.trim().length === 0} className="px-btn px-btn-brand shrink-0 px-4! disabled:opacity-60">
                {busy ? "…" : "Send"}
              </button>
            </div>
            <p className="px-1 text-xs text-muted">{text.length}/200 · please don&apos;t share personal details</p>
            {note && <p role="alert" className="border-4 border-ink bg-brand px-3 py-2 text-sm text-white">{note}</p>}
          </form>
        </div>
      )}
    </section>
  );
}
