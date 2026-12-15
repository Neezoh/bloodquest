"use client";

// Tells someone who signed up as an organiser that their request is waiting for approval
// (or was declined). Until approved they use BloodQuest as a donor.
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRole } from "@/lib/use-role";

type Request = { status: "pending" | "approved" | "rejected"; organisation_name: string };

export default function OrganiserRequestNotice() {
  const role = useRole();
  const [request, setRequest] = useState<Request | null>(null);

  useEffect(() => {
    if (role !== "donor") return;
    let active = true;
    createClient()
      .from("organiser_requests")
      .select("status, organisation_name")
      .maybeSingle()
      .then(({ data }) => {
        if (active) setRequest(data);
      });
    return () => {
      active = false;
    };
  }, [role]);

  if (role !== "donor" || !request || request.status === "approved") return null;
  return (
    <p role="status" className="border-b-4 border-ink bg-gold px-4 py-2 text-sm">
      {request.status === "pending"
        ? `Your organiser request for ${request.organisation_name} is waiting for approval. You can use BloodQuest as a donor meanwhile.`
        : `Your organiser request for ${request.organisation_name} was not approved. Contact the BloodQuest team if you think this is a mistake.`}
    </p>
  );
}
