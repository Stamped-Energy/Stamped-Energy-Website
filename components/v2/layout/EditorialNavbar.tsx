"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { useMotion } from "@/components/motion/MotionProvider";
import { useEditorialNavTheme } from "@/components/v2/layout/useEditorialNavTheme";
import { editorialNavLeft, editorialNavRight, footerLinks, siteConfig } from "@/lib/content";
import { gsap } from "@/lib/motion/gsap";
import { cn } from "@/lib/utils";

/** Vector pinwheel mark matching public/brand/v2/stamped-mark.svg for razor-sharp rotation at any DPR. */
export function StampedMarkSvg({ size = 22, className }: { size?: number; className?: string }) {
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
        "whitespace-nowrap rounded-full px-3 py-1.5 font-display text-[0.84rem] font-medium tracking-[-0.01em] transition-colors duration-200",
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

const RETRACT_AFTER_PX = 72;

export function EditorialNavbar() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolledDown, setScrolledDown] = useState(false);
  const [pastTop, setPastTop] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [manualExpanded, setManualExpanded] = useState(false);

  const logoMarkRef = useRef<HTMLDivElement>(null);
  const lastScrollY = useRef(0);
  const headerRef = useRef<HTMLElement>(null);
  const { isReady, prefersReducedMotion } = useMotion();
  const navTheme = useEditorialNavTheme(pathname);

  const isLightGlass = navTheme === "light";
  const isOrangeZone = navTheme === "orange";

  // Retracted only when scrolled past top, moving down, and not hovered/focused/tapped/menuOpen.
  const retracted = pastTop && scrolledDown && !hovered && !focused && !manualExpanded && !menuOpen;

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

  // Rotate the vector brand mark smoothly with scroll progress (normal motion only).
  useEffect(() => {
    const markEl = logoMarkRef.current;
    if (!markEl) return;

    if (!isReady || prefersReducedMotion) {
      gsap.set(markEl, { rotation: 0 });
      return;
    }

    const setMarkRotation = gsap.quickSetter(markEl, "rotation", "deg");
    let rafId = 0;

    const syncFromScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const p = Math.max(0, Math.min(1, window.scrollY / maxScroll));
      setMarkRotation(p * 720);
    };

    const onScroll = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(syncFromScroll);
    };

    syncFromScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [isReady, prefersReducedMotion, pathname, retracted]);

  const barGlassClasses = isLightGlass
    ? cn(
        "border-[#0B0E11]/[0.10] bg-white/[0.82] text-on-surface",
        "shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_10px_32px_rgba(11,14,17,0.08)]",
      )
    : isOrangeZone
      ? cn(
          "border-white/[0.24] bg-[#0B0E11]/[0.62] text-white",
          "shadow-[inset_0_1px_0_rgba(255,255,255,0.20),0_12px_36px_rgba(11,14,17,0.22)]",
        )
      : cn(
          "border-white/[0.18] bg-[#0B0E11]/[0.66] text-white",
          "shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_12px_36px_rgba(0,0,0,0.24)]",
        );

  const handleCapsuleClick = () => {
    if (retracted) {
      setManualExpanded(true);
    }
  };

  return (
    <header
      ref={headerRef}
      className="pointer-events-none fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5 md:pt-4"
      onMouseEnter={() => {
        if (retracted) setHovered(true);
      }}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={(e) => {
        if (!headerRef.current?.contains(e.relatedTarget as Node | null)) {
          setFocused(false);
        }
      }}
    >
      <div
        data-nav-retracted={retracted ? "true" : "false"}
        className={cn(
          "pointer-events-auto relative mx-auto flex items-center overflow-hidden rounded-full border backdrop-blur-2xl backdrop-saturate-[185%]",
          "transition-[max-width,height,padding,background-color,border-color,box-shadow,color,opacity,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
          barGlassClasses,
          retracted
            ? "h-12 max-w-12 justify-center px-0 max-md:pointer-events-none max-md:-translate-y-4 max-md:opacity-0"
            : "h-[3.4rem] max-w-[min(100%,72rem)] justify-between px-4 sm:h-[3.65rem] sm:px-5 md:grid md:grid-cols-[1fr_auto_1fr] md:gap-4 md:pl-4 md:pr-2",
          menuOpen && "rounded-2xl",
        )}
      >
        {/* Left desktop navigation */}
        <nav
          aria-label="Primary left"
          aria-hidden={retracted}
          className={cn(
            "hidden items-center justify-start gap-1.5 transition-opacity duration-200 md:flex lg:gap-2",
            retracted ? "pointer-events-none w-0 overflow-hidden opacity-0" : "opacity-100",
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

        {/* Center brand mark + wordmark (when retracted, only the rotating mark stays visible) */}
        {retracted ? (
          <button
            type="button"
            onClick={handleCapsuleClick}
            aria-label="Expand navigation"
            className="flex h-12 w-12 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <div ref={logoMarkRef} data-nav-logo-mark className="flex h-6 w-6 items-center justify-center will-change-transform">
              <StampedMarkSvg size={22} />
            </div>
          </button>
        ) : (
          <Link
            href="/"
            aria-label="Stamped home"
            className="flex shrink-0 items-center justify-center gap-[7px] md:justify-self-center"
          >
            <div ref={logoMarkRef} data-nav-logo-mark className="flex h-6 w-6 shrink-0 items-center justify-center will-change-transform">
              <StampedMarkSvg size={22} />
            </div>
            <span
              className={cn(
                "font-display text-[1.125rem] font-medium leading-none tracking-[-0.032em] transition-colors duration-300",
                isLightGlass ? "text-on-surface" : "text-white",
              )}
            >
              {siteConfig.name}
            </span>
          </Link>
        )}

        {/* Right desktop navigation + CTA + mobile button */}
        <div
          aria-hidden={retracted}
          className={cn(
            "flex items-center justify-end gap-2 transition-opacity duration-200 md:gap-3 lg:gap-4",
            retracted ? "pointer-events-none hidden" : "opacity-100",
          )}
        >
          <nav className="hidden items-center gap-1.5 md:flex lg:gap-2" aria-label="Primary right">
            {editorialNavRight.map((link) => (
              <NavTextLink
                key={link.href}
                {...link}
                pathname={pathname}
                isLightGlass={isLightGlass}
              />
            ))}
          </nav>

          <Link
            href={siteConfig.primaryCta.href}
            className={cn(
              "v2-cta-pill v2-cta-wipe hidden h-9 shrink-0 items-center justify-center px-4 font-display text-[0.8rem] font-medium tracking-[-0.005em] transition-colors duration-300 sm:inline-flex md:h-10 md:px-5",
              isOrangeZone
                ? "bg-secondary text-white hover:brightness-110"
                : isLightGlass
                  ? "bg-on-surface text-white hover:bg-primary"
                  : "bg-white text-on-surface hover:bg-primary hover:text-white",
            )}
          >
            {siteConfig.primaryCta.label}
          </Link>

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
            onClick={() => setMenuOpen((o) => !o)}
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
            "pointer-events-auto mx-auto mt-2 max-h-[calc(100svh-5.5rem)] max-w-[min(100%,72rem)] overflow-y-auto rounded-2xl border p-6 backdrop-blur-2xl backdrop-saturate-[180%] md:hidden",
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
