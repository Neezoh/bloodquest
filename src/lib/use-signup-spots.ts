"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export type Spots = { capacity: number; taken: number; left: number; full: boolean };
export type SignupSpots = { donor: Spots; organiser: Spots };

const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
const spots = (s: { capacity: number; taken: number }): Spots => {
  const left = Math.max(0, s.capacity - s.taken);
  return { ...s, left, full: left === 0 };
};

/** Spots left for each kind of account, or null while loading / if the limit has not been set up yet. */
export function useSignupSpots(): SignupSpots | null {
  const [value, setValue] = useState<SignupSpots | null>(null);
  useEffect(() => {
    if (!configured) return;
    let active = true;
    createClient()
      .rpc("signup_spots")
      .then(({ data }) => {
        if (active && data) setValue({ donor: spots(data.donor), organiser: spots(data.organiser) });
      });
    return () => {
      active = false;
    };
  }, []);
  return value;
}

/** Re-read the counts (used after a failed sign-up to tell "full" from other errors). */
export async function fetchSignupSpots(): Promise<SignupSpots | null> {
  if (!configured) return null;
  const { data } = await createClient().rpc("signup_spots");
  return data ? { donor: spots(data.donor), organiser: spots(data.organiser) } : null;
}
