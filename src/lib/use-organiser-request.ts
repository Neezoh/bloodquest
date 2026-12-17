"use client";

// The organiser-request state of the signed-in person, so someone who signed up as an organiser
// is not dropped into the donor app while they wait for approval.
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Role } from "@/lib/use-role";

export type OrganiserRequestState =
  | { status: "none" } // not an organiser applicant (or already approved: their role is then "organiser")
  | { status: "loading" }
  | { status: "pending" | "rejected"; organisationName: string | null; userId: string };

const DONOR_OK_KEY = "bq.organiser.continueAsDonor"; // a rejected applicant chose to use BloodQuest as a donor

export function continueAsDonor(userId: string) {
  window.localStorage.setItem(DONOR_OK_KEY, userId);
}

export function useOrganiserRequest(role: Role): OrganiserRequestState {
  const [state, setState] = useState<OrganiserRequestState>({ status: "loading" });

  useEffect(() => {
    // Only signed-in people without organiser access can be waiting applicants.
    if (role !== "donor") return;
    let active = true;
    const supabase = createClient();
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      const user = session?.user;
      if (!active) return;
      if (!user || user.user_metadata?.role !== "organiser") return setState({ status: "none" });
      const { data } = await supabase.from("organiser_requests").select("status, organisation_name").maybeSingle();
      if (!active) return;
      if (data?.status === "approved") return setState({ status: "none" });
      if (data?.status === "rejected" && window.localStorage.getItem(DONOR_OK_KEY) === user.id) return setState({ status: "none" });
      setState({
        status: data?.status === "rejected" ? "rejected" : "pending",
        organisationName: data?.organisation_name ?? null,
        userId: user.id,
      });
    });
    return () => {
      active = false;
    };
  }, [role]);

  if (role === "loading") return { status: "loading" };
  if (role !== "donor") return { status: "none" };
  return state;
}
