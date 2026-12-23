"use client";

/** Deferred work. Use instead of raw setTimeout in product UI (easier to audit and test). */
export function scheduleTimeout(fn: () => void, ms: number): () => void {
  const id = setTimeout(fn, ms);
  return () => clearTimeout(id);
}