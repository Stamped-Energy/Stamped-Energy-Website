"use client";
import { useEffect, type DependencyList } from "react";

/** Run when deps change (includes mount). Wraps useEffect for the effects allowlist only. */
export function useOnChange(effect: () => void | (() => void), deps: DependencyList): void {
  useEffect(effect, deps);
}