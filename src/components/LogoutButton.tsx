"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

// Log-out button for the app header, next to the alert bell. AppShell only renders it for signed-in users.
export default function LogoutButton() {
  const router = useRouter();

  return (
    <button
      type="button"
      title="Log out and return to the sign-in page"
      onClick={async () => {
        await createClient().auth.signOut();
        router.push("/login");
        router.refresh();
      }}
      className="px-h flex min-h-11 shrink-0 items-center gap-1.5 whitespace-nowrap border-4 border-ink bg-white px-2 text-[0.5rem] text-ink shadow-[3px_3px_0_#3a0f14] lg:gap-2 lg:px-3 lg:text-[0.55rem]"
    >
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square" strokeLinejoin="miter" className="crisp" aria-hidden>
        <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9" />
      </svg>
      {/* On phones (under 440px) only the icon shows, so the header fits next to the sound and alert buttons. Screen readers still get the text. */}
      <span className="max-[439px]:sr-only">Log out</span>
    </button>
  );
}
