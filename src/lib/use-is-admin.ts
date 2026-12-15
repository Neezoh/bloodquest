"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Role } from "@/lib/use-role";

/** True when the signed-in person is a BloodQuest admin (asks the database, which is the real check). */
export function useIsAdmin(role: Role) {
  const [isAdmin, setIsAdmin] = useState(false);
  useEffect(() => {
    if (role !== "donor" && role !== "organiser") return;
    let active = true;
    createClient()
      .rpc("is_admin")
      .then(({ data }) => {
        if (active) setIsAdmin(data === true);
      });
    return () => {
      active = false;
    };
  }, [role]);
  return role === "donor" || role === "organiser" ? isAdmin : false;
}
