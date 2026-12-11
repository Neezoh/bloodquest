"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function SignOutButton() {
  const router = useRouter();
  return (
    <button
      type="button"
      className="px-btn"
      onClick={async () => {
        await createClient().auth.signOut();
        router.refresh();
      }}
    >
      Sign out
    </button>
  );
}
