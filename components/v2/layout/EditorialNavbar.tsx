"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { useMotion } from "@/components/motion/MotionProvider";
import { useEditorialNavTheme } from "@/components/v2/layout/useEditorialNavTheme";
import { editorialNavLeft, editorialNavRight, footerLinks, siteConfig } from "@/lib/content";
import { gsap, ScrollTrigger } from "@/lib/motion/gsap";
import { cn } from "@/lib/utils";

function isActive(href: string, pathname: string, activePrefixes?: readonly string[]): boolean {
  if (href === "/") {
    return pathname === "/";
  }
  if (pathname === href || pathname.startsWith(`${href}/`)) {
    return true;
  }
  return (activePrefixes ?? []).some((p) => pathname.startsWith(p));
}

function NavTextLink({
  href,
  label,
  pathname,
  activePrefixes,
  isLightGlass,
}: {
  href: string;
  label: string;
  pathname: string;
  activePrefixes?: readonly string[];
  isLightGlass: boolean;
}) {
  const active = isActive(href, pathname, activePrefixes);
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "group relative whitespace-nowrap rounded-full px-3 py-1.5 font-display text-[0.84rem] font-medium tracking-[-0.01em] transition-all duration-200",
        isLightGlass
          ? active
            ? "bg-black/[0.05] text-on-surface"
            : "text-on-surface/72 hover:bg-black/[0.04] hover:text-on-surface"
          : active
            ? "bg-white/[0.12] text-white"
            : "text-white/82 hover:bg-white/[0.08] hover:text-white",
      )}
    >
      {label}
    </Link>
  );
}

export function EditorialNavbar() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [elevated, setElevated] = useState(false);
  const logoMarkRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLSpanElement>(null);
  const { isReady, prefersReducedMotion } = useMotion();
  const navTheme = useEditorialNavTheme(pathname);

  const isLightGlass = navTheme === "light";
  const isOrangeZone = navTheme === "orange";

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  useEffect(() => {
    if (!menuOpen) {
      return;
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  useEffect(() => {
    const onScroll = () => setElevated(window.scrollY > 56);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Continuous scroll-driven Stamped radial mark rotation (540deg across full page) + progress hairline
  useEffect(() => {
    if (!isReady || prefersReducedMotion) {
      return;
    }

    const markEl = logoMarkRef.current;
    const barEl = progressBarRef.current;
    if (!markEl && !barEl) {
      return;
    }

    const setMarkRotation = markEl ? gsap.quickSetter(markEl, "rotation", "deg") : null;
    const setBarScale = barEl ? gsap.quickSetter(barEl, "scaleX") : null;

    let rafId = 0;
    const syncFromScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const p = Math.max(0, Math.min(1, window.scrollY / maxScroll));
      setMarkRotation?.(p * 540);
      setBarScale?.(p);
    };

    const st = ScrollTrigger.create({
      trigger: document.documentElement,
      start: "top top",
      end: "bottom bottom",
      scrub: 0.45,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        const p = Math.max(0, Math.min(1, self.progress));
        setMarkRotation?.(p * 540);
        setBarScale?.(p);
      },
    });

    const onNativeScroll = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(syncFromScroll);
    };

    syncFromScroll();
    const timer = window.setTimeout(() => {
      ScrollTrigger.refresh();
      syncFromScroll();
    }, 220);

    window.addEventListener("scroll", onNativeScroll, { passive: true });
    window.addEventListener("resize", onNativeScroll, { passive: true });

    return () => {
      window.clearTimeout(timer);
      if (rafId) cancelAnimationFrame(rafId);
      st.kill();
      window.removeEventListener("scroll", onNativeScroll);
      window.removeEventListener("resize", onNativeScroll);
    };
  }, [isReady, prefersReducedMotion, pathname]);

  // Refined adaptive frosted glass pill capsule (Forgis-caliber softness + optical depth + compact morph on scroll)
  const barGlassClasses = isLightGlass
    ? cn(
        "border-[#0B0E11]/[0.08] bg-white/[0.72] text-on-surface",
        "shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_8px_28px_rgba(11,14,17,0.06)]",
        elevated &&
          "border-[#0B0E11]/[0.12] bg-white/[0.84] shadow-[inset_0_1px_0_rgba(255,255,255,0.96),0_14px_38px_rgba(11,14,17,0.11)]",
      )
    : isOrangeZone
      ? cn(
          "border-white/[0.24] bg-[#0B0E11]/[0.50] text-white",
          "shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_12px_34px_rgba(11,14,17,0.18)]",
        )
      : cn(
          "border-white/[0.18] bg-[#0B0E11]/[0.58] text-white",
          "shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_12px_34px_rgba(0,0,0,0.20)]",
          elevated && "border-white/[0.22] bg-[#0B0E11]/[0.80] shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_16px_42px_rgba(0,0,0,0.28)]",
        );

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5 md:pt-4">
      <div
        className={cn(
          "pointer-events-auto relative mx-auto flex items-center justify-between overflow-hidden border backdrop-blur-2xl backdrop-saturate-[185%] transition-[max-width,height,padding,background-color,border-color,box-shadow,color] duration-500 ease-[cubic-bezier(0.19,1,0.22,1)] md:grid md:grid-cols-[1fr_auto_1fr] md:gap-4",
          elevated
            ? "h-[3.1rem] max-w-[min(100%,65rem)] px-3 sm:h-[3.3rem] md:pl-3 md:pr-1.5"
            : "h-[3.45rem] max-w-[min(100%,72rem)] px-3 sm:h-[3.75rem] sm:px-4 md:pl-4 md:pr-2",
          "rounded-full",
          barGlassClasses,
          menuOpen && "rounded-2xl",
        )}
      >
        <nav
          className="hidden items-center justify-start gap-1.5 md:flex lg:gap-2"
          aria-label="Primary left"
        >
          {editorialNavLeft.map((link) => (
            <NavTextLink key={link.href} {...link} pathname={pathname} isLightGlass={isLightGlass} />
          ))}
        </nav>

        <Link
          href="/"
          aria-label="Stamped home"
          className="flex shrink-0 items-center justify-center gap-2.5 pl-1 md:justify-self-center md:pl-0"
        >
          <div
            ref={logoMarkRef}
            data-nav-logo-mark
            className="flex h-6 w-6 shrink-0 items-center justify-center will-change-transform"
          >
            <Image
              src="/LogoOrange.png"
              alt=""
              width={24}
              height={24}
              className="h-6 w-6 shrink-0"
              priority
            />
          </div>
          <span
            className={cn(
              "font-display text-[1rem] font-semibold tracking-[-0.02em] transition-colors duration-300 sm:text-[1.04rem]",
              isLightGlass ? "text-on-surface" : "text-white",
            )}
          >
            {siteConfig.name}
          </span>
        </Link>

        <div className="flex items-center justify-end gap-2 md:gap-3 lg:gap-4">
          <nav className="hidden items-center gap-1.5 md:flex lg:gap-2" aria-label="Primary right">
            {editorialNavRight.map((link) => (
              <NavTextLink key={link.href} {...link} pathname={pathname} isLightGlass={isLightGlass} />
            ))}
          </nav>

          <Link
            href={siteConfig.primaryCta.href}
            className={cn(
              "v2-cta-pill v2-cta-wipe hidden shrink-0 items-center justify-center px-4 font-display text-[0.8rem] font-medium tracking-[-0.005em] transition-[height,padding,background-color,color,filter] duration-300 sm:inline-flex md:px-5",
              elevated ? "h-8 md:h-9" : "h-9 md:h-10",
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

        {/* Subtle precision scroll-progress hairline tucked along the inner bottom edge */}
        <span
          ref={progressBarRef}
          data-nav-progress
          aria-hidden
          style={{ transform: "scaleX(0)" }}
          className={cn(
            "pointer-events-none absolute inset-x-6 bottom-0 h-[1.5px] origin-left rounded-full will-change-transform",
            isLightGlass ? "bg-primary/65" : "bg-primary/85",
          )}
        />
      </div>

      {menuOpen ? (
        <div
          id="editorial-mobile-drawer"
          className={cn(
            "pointer-events-auto mx-auto mt-2 max-w-[min(100%,72rem)] overflow-y-auto rounded-2xl border p-6 backdrop-blur-2xl backdrop-saturate-[180%] md:hidden max-h-[calc(100svh-5.5rem)]",
            isLightGlass
              ? "border-[#0B0E11]/[0.10] bg-white/[0.92] text-on-surface shadow-[0_20px_50px_rgba(11,14,17,0.12)]"
              : "border-white/[0.16] bg-[#0B0E11]/[0.90] text-white shadow-[0_20px_50px_rgba(0,0,0,0.40)]",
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
                <p className="font-mono text-[0.6rem] uppercase tracking-[0.16em] text-primary">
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
                <p className="font-mono text-[0.6rem] uppercase tracking-[0.16em] text-primary">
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
