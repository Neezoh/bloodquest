"use client";

// Anonymous visit counter for the admin page. Sends only the page path and a random id kept in this
// browser (no name, email or IP address). Admin pages are not counted.
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const KEY = "bq.visitor";
const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

function visitorId() {
  try {
    let id = window.localStorage.getItem(KEY);
    if (!id) {
      id = crypto.randomUUID();
      window.localStorage.setItem(KEY, id);
    }
    return id;
  } catch {
    return null; // storage blocked: skip counting
  }
}

export default function VisitTracker() {
  const pathname = usePathname();
  useEffect(() => {
    if (!configured || pathname.startsWith("/admin")) return;
    const id = visitorId();
    if (!id) return;
    // The request is only sent once something waits for the answer (calling rpc() alone sends nothing),
    // so .then() is what actually records the visit. Errors are ignored: counting must never break a page.
    createClient()
      .rpc("record_visit", { p_visitor: id, p_path: pathname.slice(0, 120) })
      .then(
        () => undefined,
        () => undefined,
      );
  }, [pathname]);
  return null;
}
