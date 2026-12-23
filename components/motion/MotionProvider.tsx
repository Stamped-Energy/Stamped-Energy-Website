"use client";

import Lenis from "lenis";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { gsap, registerGsap, ScrollTrigger } from "@/lib/motion/gsap";
import { resetRouteMotion as applyRouteMotionReset, shouldUseLenis } from "@/lib/motion/routeMotion";

import "lenis/dist/lenis.css";

type MotionContextValue = {
  isReady: boolean;
  prefersReducedMotion: boolean;
  resetRouteMotion: () => void;
  lockPageScroll: () => void;
  unlockPageScroll: () => void;
};

const MotionContext = createContext<MotionContextValue>({
  isReady: false,
  prefersReducedMotion: false,
  resetRouteMotion: () => undefined,
  lockPageScroll: () => undefined,
  unlockPageScroll: () => undefined,
});

export function useMotion(): MotionContextValue {
  return useContext(MotionContext);
}

type MotionProviderProps = {
  children: ReactNode;
};

export function MotionProvider({ children }: MotionProviderProps) {
  const [isReady, setIsReady] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const lenisRef = useRef<Lenis | null>(null);
  const pageScrollLockDepth = useRef(0);

  const resetRouteMotion = useCallback(() => {
    applyRouteMotionReset(lenisRef.current);
  }, []);

  const lockPageScroll = useCallback(() => {
    pageScrollLockDepth.current += 1;
    if (pageScrollLockDepth.current !== 1) return;

    document.documentElement.dataset.pageScrollLocked = "true";
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    lenisRef.current?.stop();
  }, []);

  const unlockPageScroll = useCallback(() => {
    if (pageScrollLockDepth.current === 0) return;

    pageScrollLockDepth.current -= 1;
    if (pageScrollLockDepth.current !== 0) return;

    delete document.documentElement.dataset.pageScrollLocked;
    document.documentElement.style.overflow = "";
    document.body.style.overflow = "";
    lenisRef.current?.start();
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = (event: MediaQueryListEvent) => {
      setPrefersReducedMotion(event.matches);
    };
    setPrefersReducedMotion(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useLayoutEffect(() => {
    registerGsap();
    ScrollTrigger.config({ ignoreMobileResize: true });
    ScrollTrigger.defaults({ scroller: window });

    const isReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setPrefersReducedMotion(isReducedMotion);
    document.documentElement.removeAttribute("data-motion-pending");

    const enableLenis = !isReducedMotion && shouldUseLenis();

    if (!enableLenis) {
      ScrollTrigger.refresh();
      setIsReady(true);
      return;
    }

    // Standard Lenis + ScrollTrigger integration directly on window (no scrollerProxy).
    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
      syncTouch: false,
    });

    lenisRef.current = lenis;
    document.documentElement.classList.add("lenis");

    lenis.on("scroll", ScrollTrigger.update);

    const onTicker = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(onTicker);
    gsap.ticker.lagSmoothing(0);

    const onRefresh = () => {
      lenis.resize();
    };
    ScrollTrigger.addEventListener("refresh", onRefresh);

    const refreshAfterFonts = () => {
      ScrollTrigger.refresh();
    };
    document.fonts?.ready?.then(refreshAfterFonts).catch(() => undefined);

    const onResize = () => {
      ScrollTrigger.refresh();
    };
    window.addEventListener("resize", onResize);

    ScrollTrigger.refresh();
    setIsReady(true);

    return () => {
      window.removeEventListener("resize", onResize);
      ScrollTrigger.removeEventListener("refresh", onRefresh);
      gsap.ticker.remove(onTicker);
      lenis.destroy();
      lenisRef.current = null;
      document.documentElement.classList.remove("lenis");
      ScrollTrigger.clearScrollMemory();
    };
  }, [prefersReducedMotion]);

  const value = useMemo(
    () => ({
      isReady,
      prefersReducedMotion,
      resetRouteMotion,
      lockPageScroll,
      unlockPageScroll,
    }),
    [isReady, prefersReducedMotion, resetRouteMotion, lockPageScroll, unlockPageScroll],
  );

  return <MotionContext.Provider value={value}>{children}</MotionContext.Provider>;
}
