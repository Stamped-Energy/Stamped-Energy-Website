"use client";
/** The one Needs a person count, shared by the rail badge, the menu bar Inbox button and the Home Inspector. */
import { useNeedsPersonOpenCount } from "@/components/home/NeedsPersonQueueContext";
import { usePackageChosen, useWays } from "@/lib/package.client";
import { plantQueue } from "@/lib/twin/queue";

export function useQueueCount(): number {
  const waiting = useNeedsPersonOpenCount();
  const ways = useWays();
  const chosen = usePackageChosen();
  return chosen ? plantQueue(ways).length : waiting;
}
