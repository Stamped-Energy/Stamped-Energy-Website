"use client";
import { useEffect } from "react";

/** Run once after mount. Prefer this over raw useEffect(() => {}, []) in product UI. */
export function useOnMount(effect: () => void | (() => void)): void {
  // eslint-disable-next-line react-hooks/exhaustive-deps -- intentional mount-only
  useEffect(effect, []);
}