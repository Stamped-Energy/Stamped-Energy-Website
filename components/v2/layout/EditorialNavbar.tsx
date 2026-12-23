"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

import { useMotion } from "@/components/motion/MotionProvider";
import { useEditorialNavTheme } from "@/components/v2/layout/useEditorialNavTheme";
import { editorialNavLeft, editorialNavRight, footerLinks, siteConfig } from "@/lib/content";
import { gsap } from "@/lib/motion/gsap";
import { cn } from "@/lib/utils";

/** Vector pinwheel mark matching public/brand/v2/stamped-mark.svg for razor-sharp rotation at any DPR. */
export function StampedMarkSvg({ size = 28, className }: { size?: number; className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="-160 -160 320 320"
      width={size}
      height={size}
      aria-hidden="true"
      className={cn("shrink-0", className)}
    >
      <path
        fill="#F75440"
        d="M-45.33 -146.16 L-44.22 -128.04 L-18.12 -105.21 L-0.05 -48.90 L46.61 -129.29 L46.57 -145.02ZM71.30 -135.40 L59.27 -121.80 L61.58 -87.20 L34.54 -34.61 L124.37 -58.46 L135.47 -69.61ZM146.16 -45.33 L128.04 -44.22 L105.21 -18.12 L48.90 -0.05 L129.29 46.61 L145.02 46.57ZM135.40 71.30 L121.80 59.27 L87.20 61.58 L34.61 34.54 L58.46 124.37 L69.61 135.47ZM45.33 146.16 L44.22 128.04 L18.12 105.21 L0.05 48.90 L-46.61 129.29 L-46.57 145.02ZM-71.30 135.40 L-59.27 121.80 L-61.58 87.20 L-34.54 34.61 L-124.37 58.46 L-135.47 69.61ZM-146.16 45.33 L-128.04 44.22 L-105.21 18.12 L-48.90 0.05 L-129.29 -46.61 L-145.02 -46.57ZM-135.40 -71.30 L-121.80 -59.27 L-87.20 -61.58 L-34.61 -34.54 L-58.46 -124.37 L-69.61 -135.47Z"
      />
    </svg>
  );
}

function isActive(href: string, pathname: string, activePrefixes?: readonly string[]): boolean {
  if (href === "/") return pathname === "/";
  if (pathname === href || pathname.startsWith(`${href}/`)) return true;
  return (activePrefixes ?? []).some((p) => pathname.startsWith(p));
}

function NavTextLink({
  href,
  label,
  pathname,
  activePrefixes,
  isLightGlass,
  tabIndex,
}: {
  href: string;
  label: string;
  pathname: string;
  activePrefixes?: readonly string[];
  isLightGlass: boolean;
  tabIndex?: number;
}) {
  const active = isActive(href, pathname, activePrefixes);
  return (
    <Link
      href={href}
      tabIndex={tabIndex}
      aria-current={active ? "page" : undefined}
      className={cn(
        "whitespace-nowrap rounded-full px-3 py-1.5 font-display text-[0.86rem] font-medium tracking-[-0.01em] transition-colors duration-200",
        isLightGlass
          ? active
            ? "bg-black/[0.06] text-on-surface"
            : "text-on-surface/75 hover:bg-black/[0.045] hover:text-on-surface"
          : active
            ? "bg-white/[0.14] text-white"
            : "text-white/84 hover:bg-white/[0.09] hover:text-white",
      )}
    >
      {label}
    </Link>
  );
}

// Measured from Forgis (125px) and stamped.ai.studio (140px)
const RETRACT_AFTER_PX = 120;
const RETRACTED_SIZE_PX = 64;
const OPEN_HEIGHT_PX = 62;
// Exact rate measured from stamped.ai.studio: 0.18 deg per px scrolled
const DEG_PER_PX = 0.18;
const MARK_SCALE_OPEN = 1;
const MARK_SCALE_RETRACTED = 1.286; // 28px -> 36px smoothly via transform

/** Exact solver for Forgis's measured cubic-bezier(0.77, 0, 0.175, 1) curve. */
function makeCubicBezier(x1: number, y1: number, x2: number, y2: number) {
  const sampleX = (t: number) => ((1 - 3 * x2 + 3 * x1) * t * t * t) + ((3 * x2 - 6 * x1) * t * t) + (3 * x1 * t);
  const sampleDX = (t: number) => (3 * (1 - 3 * x2 + 3 * x1) * t * t) + (2 * (3 * x2 - 6 * x1) * t) + 3 * x1;
  const sampleY = (t: number) => ((1 - 3 * y2 + 3 * y1) * t * t * t) + ((3 * y2 - 6 * y1) * t * t) + (3 * y1 * t);
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 6; i++) {
      const dx = sampleDX(t);
      if (Math.abs(dx) < 1e-6) break;
      t = Math.max(0, Math.min(1, t - (sampleX(t) - x) / dx));
    }
    return sampleY(t);
  };
}

const FORGIS_EASE = makeCubicBezier(0.77, 0, 0.175, 1);

export function EditorialNavbar() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolledDown, setScrolledDown] = useState(false);
  const [pastTop, setPastTop] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [manualExpanded, setManualExpanded] = useState(false);
  const [isDesktop, setIsDesktop] = useState(true);

  const headerRef = useRef<HTMLElement>(null);
  const shellRef = useRef<HTMLDivElement>(null);
  const capsuleRef = useRef<HTMLDivElement>(null);
  const leftNavRef = useRef<HTMLElement>(null);
  const rightNavRef = useRef<HTMLDivElement>(null);
  const wordmarkRef = useRef<HTMLSpanElement>(null);
  const brandCenterRef = useRef<HTMLDivElement>(null);
  const logoMarkRef = useRef<HTMLDivElement>(null);
  const lastScrollY = useRef(0);
  const morphTlRef = useRef<gsap.core.Timeline | null>(null);
  const prevRetractedRef = useRef(false);

  const { isReady, prefersReducedMotion } = useMotion();
  const navTheme = useEditorialNavTheme(pathname);

  const isLightGlass = navTheme === "light";
  const isOrangeZone = navTheme === "orange";

  const retracted = pastTop && scrolledDown && !hovered && !focused && !manualExpanded && !menuOpen;

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const sync = () => setIsDesktop(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setManualExpanded(false);
    setScrolledDown(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  useEffect(() => {
    lastScrollY.current = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const delta = y - lastScrollY.current;
      setPastTop(y > RETRACT_AFTER_PX);

      if (y <= RETRACT_AFTER_PX) {
        setScrolledDown(false);
        setManualExpanded(false);
      } else if (delta > 6) {
        setScrolledDown(true);
        setManualExpanded(false);
      } else if (delta < -6) {
        setScrolledDown(false);
      }

      lastScrollY.current = y;
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Continuous, damped, reversible rotation tied directly to scrollY (0.18 deg/px) on the single always-mounted mark
  useEffect(() => {
    const markEl = logoMarkRef.current;
    if (!markEl) return;

    if (!isReady || prefersReducedMotion) {
      gsap.set(markEl, { rotation: 0 });
      return;
    }

    const rotateTo = gsap.quickTo(markEl, "rotation", {
      duration: 0.38,
      ease: "power3.out",
    });

    const syncRotation = () => {
      rotateTo(window.scrollY * DEG_PER_PX);
    };

    gsap.set(markEl, { rotation: window.scrollY * DEG_PER_PX });
    window.addEventListener("scroll", syncRotation, { passive: true });
    window.addEventListener("resize", syncRotation, { passive: true });

    return () => {
      window.removeEventListener("scroll", syncRotation);
      window.removeEventListener("resize", syncRotation);
      gsap.killTweensOf(markEl, "rotation");
    };
  }, [isReady, prefersReducedMotion, pathname]);

  // Measure open desktop width cleanly without reflowing siblings
  const getOpenWidth = useCallback(() => {
    const shell = shellRef.current;
    if (!shell) return 1152;
    return Math.min(shell.clientWidth, 1216);
  }, []);

  // Single interruptible GSAP morph timeline for desktop:
  // Retract: 1) links/CTA/wordmark fade FIRST, 2) capsule narrows to 64x64px, 3) SAME mounted mark stays centered & scales 28 -> 36px (zero jump!)
  // Expand:  1) capsule widens FIRST, 2) mark scales back 36 -> 28px, 3) links/CTA/wordmark fade in cleanly
  useEffect(() => {
    const capsule = capsuleRef.current;
    const leftNav = leftNavRef.current;
    const rightNav = rightNavRef.current;
    const wordmark = wordmarkRef.current;
    const brandCenter = brandCenterRef.current;
    const markEl = logoMarkRef.current;
    if (!capsule || !leftNav || !rightNav || !wordmark || !brandCenter || !markEl) return;

    if (!isDesktop) {
      // Mobile: clear any inline desktop widths so responsive flex layout stays exact (logo left, menu right)
      morphTlRef.current?.kill();
      gsap.set(capsule, { clearProps: "width,height" });
      gsap.set([leftNav, rightNav, wordmark], { clearProps: "opacity,x" });
      gsap.set(brandCenter, { clearProps: "x" });
      gsap.set(markEl, { scale: 1 });
      prevRetractedRef.current = retracted;
      return;
    }

    const openW = getOpenWidth();
    const fadeEls = [leftNav, rightNav, wordmark];

    // On first mount, snap immediately to correct geometry
    if (prevRetractedRef.current === retracted && !morphTlRef.current) {
      gsap.set(capsule, {
        width: retracted ? RETRACTED_SIZE_PX : openW,
        height: retracted ? RETRACTED_SIZE_PX : OPEN_HEIGHT_PX,
      });
      gsap.set(fadeEls, { opacity: retracted ? 0 : 1 });
      gsap.set(brandCenter, { x: retracted ? 34 : 0 });
      gsap.set(markEl, { scale: retracted ? MARK_SCALE_RETRACTED : MARK_SCALE_OPEN });
      return;
    }

    prevRetractedRef.current = retracted;
    morphTlRef.current?.kill();

    if (prefersReducedMotion) {
      gsap.set(capsule, {
        width: retracted ? RETRACTED_SIZE_PX : openW,
        height: retracted ? RETRACTED_SIZE_PX : OPEN_HEIGHT_PX,
      });
      gsap.set(fadeEls, { opacity: retracted ? 0 : 1, x: 0 });
      gsap.set(brandCenter, { x: retracted ? 34 : 0 });
      gsap.set(markEl, { scale: retracted ? MARK_SCALE_RETRACTED : MARK_SCALE_OPEN });
      return;
    }

    // Center the mark mathematically: inside brandCenter (flex gap 7px + "Stamped" ~68px), shift half the wordmark+gap width right when wordmark fades so the pinwheel NEVER moves off exact viewport center!
    const wordmarkW = wordmark.offsetWidth || 68;
    const centerShiftX = (wordmarkW + 7) / 2;

    const tl = gsap.timeline({ defaults: { overwrite: "auto" } });
    morphTlRef.current = tl;

    if (retracted) {
      // Measured Forgis cadence: links/wordmark fade over 0.22s with gentle overlap as the bar glides closed on cubic-bezier(0.77, 0, 0.175, 1) over 0.56s
      tl.to(fadeEls, {
        opacity: 0,
        duration: 0.22,
        ease: "sine.inOut",
      }, 0)
        .to(brandCenter, {
          x: centerShiftX,
          duration: 0.54,
          ease: FORGIS_EASE,
        }, 0.06)
        .to(capsule, {
          width: RETRACTED_SIZE_PX,
          height: RETRACTED_SIZE_PX,
          duration: 0.56,
          ease: FORGIS_EASE,
        }, 0.08)
        .to(markEl, {
          scale: MARK_SCALE_RETRACTED,
          duration: 0.54,
          ease: FORGIS_EASE,
        }, 0.08);
    } else {
      // Smooth symmetric expand: capsule glides open on cubic-bezier(0.77, 0, 0.175, 1) over 0.56s while links/wordmark fade in softly
      tl.to(capsule, {
        width: openW,
        height: OPEN_HEIGHT_PX,
        duration: 0.56,
        ease: FORGIS_EASE,
      }, 0)
        .to(brandCenter, {
          x: 0,
          duration: 0.5,
          ease: FORGIS_EASE,
        }, 0.02)
        .to(markEl, {
          scale: MARK_SCALE_OPEN,
          duration: 0.5,
          ease: FORGIS_EASE,
        }, 0.02)
        .to(fadeEls, {
          opacity: 1,
          duration: 0.24,
          ease: "sine.inOut",
        }, 0.28);
    }

    return () => {
      tl.kill();
    };
  }, [retracted, isDesktop, prefersReducedMotion, getOpenWidth]);

  // Keep open desktop capsule width responsive on resize without jarring animations
  useEffect(() => {
    if (!isDesktop) return;
    const onResize = () => {
      if (!retracted && capsuleRef.current) {
        gsap.set(capsuleRef.current, { width: getOpenWidth() });
      }
    };
    window.addEventListener("resize", onResize, { passive: true });
    return () => window.removeEventListener("resize", onResize);
  }, [isDesktop, retracted, getOpenWidth]);

  const barGlassClasses = isLightGlass
    ? cn(
        "border-[#0B0E11]/[0.11] bg-white/[0.84] text-on-surface",
        "shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_12px_36px_rgba(11,14,17,0.09)]",
      )
    : isOrangeZone
      ? cn(
          "border-white/[0.24] bg-[#0B0E11]/[0.64] text-white",
          "shadow-[inset_0_1px_0_rgba(255,255,255,0.20),0_14px_40px_rgba(11,14,17,0.24)]",
        )
      : cn(
          "border-white/[0.18] bg-[#0B0E11]/[0.68] text-white",
          "shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_14px_40px_rgba(0,0,0,0.28)]",
        );

  return (
    <header
      ref={headerRef}
      className="pointer-events-none fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5 md:pt-4"
      onMouseEnter={() => {
        if (retracted && isDesktop) setHovered(true);
      }}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={(e) => {
        if (!headerRef.current?.contains(e.relatedTarget as Node | null)) {
          setFocused(false);
        }
      }}
    >
      <div ref={shellRef} className="mx-auto flex w-full max-w-[76rem] justify-center">
        <div
          ref={capsuleRef}
          data-nav-retracted={retracted ? "true" : "false"}
          onClick={() => {
            if (retracted && isDesktop) setManualExpanded(true);
          }}
          className={cn(
            "pointer-events-auto relative mx-auto flex h-[3.5rem] w-full items-center overflow-hidden rounded-full border backdrop-blur-2xl backdrop-saturate-[185%]",
            "transition-[background-color,border-color,box-shadow,color] duration-300 ease-out",
            "max-md:justify-between max-md:px-4 md:h-[62px] md:justify-center",
            barGlassClasses,
            // Mobile: cleanly hide on scroll down and bring back on scroll up
            "max-md:transition-[background-color,border-color,box-shadow,color,opacity,transform] max-md:duration-300",
            retracted && "max-md:pointer-events-none max-md:-translate-y-4 max-md:opacity-0 md:cursor-pointer",
            menuOpen && "rounded-2xl",
          )}
        >
          {/* Left desktop nav overlay (absolute so narrowing capsule never squashes or reflows text) */}
          <nav
            ref={leftNavRef}
            aria-label="Primary left"
            aria-hidden={retracted}
            className={cn(
              "hidden items-center gap-1.5 whitespace-nowrap md:absolute md:left-5 md:top-1/2 md:flex md:-translate-y-1/2 lg:gap-2",
              retracted && "pointer-events-none",
            )}
          >
            {editorialNavLeft.map((link) => (
              <NavTextLink
                key={link.href}
                {...link}
                pathname={pathname}
                isLightGlass={isLightGlass}
                tabIndex={retracted ? -1 : undefined}
              />
            ))}
          </nav>

          {/* SINGLE continuous centered brand mark + wordmark (never unmounted, zero jump!) */}
          <div
            ref={brandCenterRef}
            className="relative z-10 flex shrink-0 items-center justify-center gap-[7px] will-change-transform md:absolute md:left-1/2 md:top-1/2 md:-translate-x-1/2 md:-translate-y-1/2"
          >
            <Link
              href="/"
              aria-label={retracted && isDesktop ? "Expand navigation" : "Stamped home"}
              onClick={(e) => {
                if (retracted && isDesktop) {
                  e.preventDefault();
                  setManualExpanded(true);
                }
              }}
              className="flex shrink-0 items-center gap-[7px] rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
            >
              <div
                ref={logoMarkRef}
                data-nav-logo-mark
                className="flex h-7 w-7 shrink-0 items-center justify-center will-change-transform"
              >
                <StampedMarkSvg size={28} />
              </div>
              <span
                ref={wordmarkRef}
                aria-hidden={retracted && isDesktop}
                className={cn(
                  "whitespace-nowrap font-display text-[1.15rem] font-medium leading-none tracking-[-0.03em] transition-colors duration-300",
                  isLightGlass ? "text-on-surface" : "text-white",
                )}
              >
                {siteConfig.name}
              </span>
            </Link>
          </div>

          {/* Right desktop nav + CTA overlay (absolute so narrowing capsule never squashes or reflows text) */}
          <div
            ref={rightNavRef}
            aria-hidden={retracted}
            className={cn(
              "hidden items-center gap-3 whitespace-nowrap md:absolute md:right-2.5 md:top-1/2 md:flex md:-translate-y-1/2 lg:gap-4",
              retracted && "pointer-events-none",
            )}
          >
            <nav className="flex items-center gap-1.5 lg:gap-2" aria-label="Primary right">
              {editorialNavRight.map((link) => (
                <NavTextLink
                  key={link.href}
                  {...link}
                  pathname={pathname}
                  isLightGlass={isLightGlass}
                  tabIndex={retracted ? -1 : undefined}
                />
              ))}
            </nav>

            <Link
              href={siteConfig.primaryCta.href}
              tabIndex={retracted ? -1 : undefined}
              className={cn(
                "v2-cta-pill v2-cta-wipe inline-flex h-10 shrink-0 items-center justify-center px-5 font-display text-[0.84rem] font-medium tracking-[-0.005em] transition-colors duration-300",
                isOrangeZone
                  ? "bg-secondary text-white hover:brightness-110"
                  : isLightGlass
                    ? "bg-on-surface text-white hover:bg-primary"
                    : "bg-white text-on-surface hover:bg-primary hover:text-white",
              )}
            >
              {siteConfig.primaryCta.label}
            </Link>
          </div>

          {/* Mobile menu button (right-aligned via max-md:justify-between) */}
          <button
            type="button"
            className={cn(
              "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-colors md:hidden",
              isLightGlass
                ? "border-[#0B0E11]/[0.14] text-on-surface hover:bg-black/[0.04]"
                : "border-white/[0.20] text-white hover:bg-white/[0.10]",
            )}
            aria-expanded={menuOpen}
            aria-controls="editorial-mobile-drawer"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            onClick={(e) => {
              e.stopPropagation();
              setMenuOpen((o) => !o);
            }}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
              {menuOpen ? (
                <>
                  <path d="M3.5 3.5L12.5 12.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                  <path d="M12.5 3.5L3.5 12.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </>
              ) : (
                <>
                  <path d="M2.5 5.25H13.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                  <path d="M2.5 10.75H13.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </>
              )}
            </svg>
          </button>
        </div>
      </div>

      {menuOpen && !retracted ? (
        <div
          id="editorial-mobile-drawer"
          className={cn(
            "pointer-events-auto mx-auto mt-2 max-h-[calc(100svh-5.5rem)] max-w-[76rem] overflow-y-auto rounded-2xl border p-6 backdrop-blur-2xl backdrop-saturate-[180%] md:hidden",
            isLightGlass
              ? "border-[#0B0E11]/[0.10] bg-white/[0.94] text-on-surface shadow-[0_20px_50px_rgba(11,14,17,0.12)]"
              : "border-white/[0.16] bg-[#0B0E11]/[0.92] text-white shadow-[0_20px_50px_rgba(0,0,0,0.40)]",
          )}
        >
          <div className="grid gap-8">
            <div className="flex flex-col gap-3">
              {[...editorialNavLeft, ...editorialNavRight].map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className={cn(
                    "font-display text-2xl font-medium tracking-[-0.02em] transition-colors",
                    isLightGlass ? "text-on-surface hover:text-primary" : "text-white hover:text-primary",
                  )}
                >
                  {link.label}
                </Link>
              ))}
            </div>

            <div className={cn("grid grid-cols-2 gap-6 border-t pt-6", isLightGlass ? "border-outline-variant" : "border-white/[0.12]")}>
              <div>
                <p className="font-display text-[0.78rem] font-medium text-primary">
                  Solutions
                </p>
                <ul className="mt-3 space-y-2 text-sm">
                  {footerLinks.solutions.map((l) => (
                    <li key={l.href}>
                      <Link
                        href={l.href}
                        onClick={() => setMenuOpen(false)}
                        className={isLightGlass ? "text-on-surface-variant hover:text-on-surface" : "text-white/72 hover:text-white"}
                      >
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="font-display text-[0.78rem] font-medium text-primary">
                  Industries
                </p>
                <ul className="mt-3 space-y-2 text-sm">
                  {footerLinks.industries.map((l) => (
                    <li key={l.href}>
                      <Link
                        href={l.href}
                        onClick={() => setMenuOpen(false)}
                        className={isLightGlass ? "text-on-surface-variant hover:text-on-surface" : "text-white/72 hover:text-white"}
                      >
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <Link
              href={siteConfig.primaryCta.href}
              onClick={() => setMenuOpen(false)}
              className="v2-cta-pill inline-flex h-12 items-center justify-center bg-primary px-6 font-display text-sm font-medium text-on-primary transition-opacity hover:opacity-92"
            >
              {siteConfig.primaryCta.label}
            </Link>
          </div>
        </div>
      ) : null}
    </header>
  );
}
