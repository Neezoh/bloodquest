"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

// loading: still checking. visitor: not signed in. donor: signed in, no organisation.
// organiser: signed in and a member of an organisation (organisation_members).
export type Role = "loading" | "visitor" | "donor" | "organiser";

const configured = Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
);

export function useRole(): Role {
  const [role, setRole] = useState<Role>(configured ? "loading" : "visitor");

  useEffect(() => {
    if (!configured) return;
    const supabase = createClient();
    let active = true;

    async function resolve(signedIn: boolean) {
      if (!signedIn) {
        if (active) setRole("visitor");
        return;
      }
      // RLS only returns the signed-in user's own membership rows.
      const { data, error } = await supabase.from("organisation_members").select("profile_id").limit(1);
      if (active) setRole(!error && data && data.length > 0 ? "organiser" : "donor");
    }

    supabase.auth.getSession().then(({ data }) => resolve(Boolean(data.session)));
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      // Defer: Supabase calls made inside this callback can deadlock the auth client.
      setTimeout(() => void resolve(Boolean(session)), 0);
    });
    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, []);

  return role;
}
