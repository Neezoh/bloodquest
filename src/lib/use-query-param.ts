"use client";

import { useSyncExternalStore } from "react";

// Reads one ?name= value from the address bar without useSearchParams (which needs a Suspense
// boundary on prerendered pages). The server render sees null.
export function useQueryParam(name: string) {
  return useSyncExternalStore(
    () => () => {},
    () => new URLSearchParams(window.location.search).get(name),
    () => null,
  );
}
