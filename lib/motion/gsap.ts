import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

let isRegistered = false;

export function registerGsap(): void {
  if (isRegistered) {
    return;
  }

  gsap.registerPlugin(ScrollTrigger, useGSAP);
  isRegistered = true;
}

// Register immediately on the client so child useGSAP hooks never run before MotionProvider's layout effect.
if (typeof window !== "undefined") {
  registerGsap();
}

export { gsap, ScrollTrigger, useGSAP };
