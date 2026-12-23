"use client";
import { useOnChange } from "./useOnChange";

type Target = Window | Document | HTMLElement;

/** Subscribe to a DOM/event target for the life of the component. */
export function useEventListener<K extends keyof WindowEventMap>(
  target: Target | null,
  type: K,
  listener: (ev: WindowEventMap[K]) => void,
  options?: boolean | AddEventListenerOptions,
): void {
  useOnChange(() => {
    if (!target) return;
    target.addEventListener(type as string, listener as EventListener, options);
    return () => target.removeEventListener(type as string, listener as EventListener, options);
  }, [target, type, listener, options]);
}