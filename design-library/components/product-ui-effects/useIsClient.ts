"use client";
import { useState } from "react";
import { useOnMount } from "./useOnMount";

/** False on SSR and first paint; true after mount. Use for client-only widgets without hydration mismatch. */
export function useIsClient(): boolean {
  const [ready, setReady] = useState(false);
  useOnMount(() => {
    setReady(true);
  });
  return ready;
}