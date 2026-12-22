"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { useEditorialNavTheme } from "@/components/v2/layout/useEditorialNavTheme";
import { editorialNavLeft, editorialNavRight, footerLinks, siteConfig } from "@/lib/content";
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
        "group relative whitespace-nowrap py-1.5 font-mono text-[0.68rem] font-medium uppercase tracking-[0.16em] transition-colors duration-200",
        isLightGlass
          ? active
            ? "text-on-surface"
            : "text-on-surface/72 hover:text-on-surface"
          : active
            ? "text-white"
            : "text-white/82 hover:text-white",
      )}
    >
      {label}
      <span
        className={cn(
          "absolute -bottom-[3px] left-1/2 h-[3px] w-[3px] -translate-x-1/2 bg-primary transition-opacity duration-200",
          active ? "opacity-100" : "opacity-0 group-hover:opacity-65",
        )}
        aria-hidden
      />
    </Link>
  );
}

export function EditorialNavbar() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [elevated, setElevated] = useState(false);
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
    const onScroll = () => setElevated(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // True architectural frosted glass surface tokens across dark hero, light sections, and orange band
  const barGlassClasses = isLightGlass
    ? cn(
        "border-[#0B0E11]/[0.11] bg-white/[0.58] text-on-surface",
        "shadow-[inset_0_1px_0_rgba(255,255,255,0.92),inset_0_-1px_0_rgba(11,14,17,0.03),0_10px_30px_rgba(11,14,17,0.08)]",
        elevated &&
          "border-[#0B0E11]/[0.14] bg-white/[0.68] shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_14px_34px_rgba(11,14,17,0.10)]",
      )
    : isOrangeZone
      ? cn(
          "border-white/[0.28] bg-[#0B0E11]/[0.36] text-white",
          "shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_12px_32px_rgba(11,14,17,0.18)]",
        )
      : cn(
          "border-white/[0.20] bg-[#0B0E11]/[0.30] text-white",
          "shadow-[inset_0_1px_0_rgba(255,255,255,0.24),inset_0_-1px_0_rgba(255,255,255,0.04),0_12px_36px_rgba(0,0,0,0.22)]",
          elevated && "border-white/[0.24] bg-[#0B0E11]/[0.40]",
        );

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5 md:pt-4">
      <div
        className={cn(
          "pointer-events-auto relative mx-auto flex h-[3.25rem] max-w-[min(100%,72rem)] items-center justify-between overflow-hidden border px-3 backdrop-blur-2xl backdrop-saturate-[180%] transition-[background-color,border-color,box-shadow,color] duration-300 sm:h-[3.5rem] sm:px-4 md:grid md:grid-cols-[1fr_auto_1fr] md:gap-4 md:pl-6 md:pr-2.5",
          // Subtle specular top glass highlight
          "before:pointer-events-none before:absolute before:inset-x-0 before:top-0 before:h-px before:bg-gradient-to-r before:from-transparent before:to-transparent",
          isLightGlass ? "before:via-white/95" : "before:via-white/45",
          barGlassClasses,
          menuOpen ? "rounded-none border-b-transparent" : "rounded-[2px]",
        )}
      >
        <nav
          className="hidden items-center justify-start gap-7 md:flex lg:gap-10"
          aria-label="Primary left"
        >
          {editorialNavLeft.map((link) => (
            <NavTextLink key={link.href} {...link} pathname={pathname} isLightGlass={isLightGlass} />
          ))}
        </nav>

        <Link
          href="/"
          aria-label="Stamped home"
          className="flex shrink-0 items-center justify-center gap-2.5 md:justify-self-center"
        >
          <Image
            src="/LogoOrange.png"
            alt=""
            width={24}
            height={24}
            className="h-6 w-6 shrink-0"
            priority
          />
          <span
            className={cn(
              "font-display text-[0.92rem] font-medium uppercase tracking-[0.22em] transition-colors duration-300 sm:text-[0.95rem]",
              isLightGlass ? "text-on-surface" : "text-white",
            )}
          >
            {siteConfig.name}
          </span>
        </Link>

        <div className="flex items-center justify-end gap-3 md:gap-6 lg:gap-8">
          <nav className="hidden items-center gap-7 md:flex lg:gap-9" aria-label="Primary right">
            {editorialNavRight.map((link) => (
              <NavTextLink key={link.href} {...link} pathname={pathname} isLightGlass={isLightGlass} />
            ))}
          </nav>

          <Link
            href={siteConfig.primaryCta.href}
            className={cn(
              "v2-cta-rect v2-cta-wipe hidden h-9 shrink-0 items-center justify-center px-4 font-mono text-[0.62rem] font-semibold uppercase tracking-[0.14em] transition-[background-color,color,filter] duration-300 sm:inline-flex md:h-10 md:px-5",
              isOrangeZone
                ? "bg-secondary text-white hover:brightness-110"
                : "bg-primary text-on-primary hover:brightness-[1.03]",
            )}
          >
            {siteConfig.primaryCta.label}
          </Link>

          <button
            type="button"
            className={cn(
              "inline-flex h-9 w-9 shrink-0 items-center justify-center border transition-colors md:hidden",
              isLightGlass
                ? "border-[#0B0E11]/[0.18] text-on-surface hover:border-[#0B0E11]/45"
                : "border-white/[0.24] text-white hover:border-white/50",
            )}
            aria-expanded={menuOpen}
            aria-controls="editorial-mobile-drawer"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            onClick={() => setMenuOpen((o) => !o)}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
              {menuOpen ? (
                <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
              ) : (
                <path d="M2 4.5h12M2 8h12M2 11.5h12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {menuOpen ? (
        <div
          id="editorial-mobile-drawer"
          className={cn(
            "pointer-events-auto mx-auto max-w-[min(100%,72rem)] overflow-hidden border border-t-0 shadow-[0_20px_52px_rgba(0,0,0,0.28)] backdrop-blur-2xl backdrop-saturate-[180%] md:hidden",
            isLightGlass
              ? "border-[#0B0E11]/[0.12] bg-white/[0.84] text-on-surface"
              : "border-white/[0.18] bg-[#0B0E11]/[0.76] text-white",
          )}
        >
          <div className="max-h-[min(76dvh,32rem)] overflow-y-auto px-5 py-4 pb-6">
            {[...editorialNavLeft, ...editorialNavRight].map((link) => {
              const active = isActive(link.href, pathname, "activePrefixes" in link ? link.activePrefixes : undefined);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "flex items-center justify-between border-b py-3.5 font-mono text-xs uppercase tracking-[0.16em]",
                    isLightGlass
                      ? cn("border-[#0B0E11]/10", active ? "text-on-surface" : "text-on-surface/75")
                      : cn("border-white/12", active ? "text-white" : "text-white/82"),
                  )}
                  onClick={() => setMenuOpen(false)}
                >
                  <span>{link.label}</span>
                  {active ? <span className="h-1.5 w-1.5 bg-primary" aria-hidden /> : null}
                </Link>
              );
            })}

            <div className="mt-5 grid grid-cols-2 gap-6">
              <div>
                <p
                  className={cn(
                    "font-mono text-[0.6rem] uppercase tracking-[0.18em]",
                    isLightGlass ? "text-on-surface-variant" : "text-white/50",
                  )}
                >
                  Solutions
                </p>
                <div className="mt-2 space-y-1.5">
                  {footerLinks.solutions.slice(0, 4).map((l) => (
                    <Link
                      key={l.href}
                      href={l.href}
                      className={cn(
                        "block py-1 text-sm",
                        isLightGlass ? "text-on-surface/80 hover:text-primary" : "text-white/75 hover:text-white",
                      )}
                      onClick={() => setMenuOpen(false)}
                    >
                      {l.label}
                    </Link>
                  ))}
                </div>
              </div>
              <div>
                <p
                  className={cn(
                    "font-mono text-[0.6rem] uppercase tracking-[0.18em]",
                    isLightGlass ? "text-on-surface-variant" : "text-white/50",
                  )}
                >
                  Industries
                </p>
                <div className="mt-2 space-y-1.5">
                  {footerLinks.industries.slice(0, 5).map((l) => (
                    <Link
                      key={l.href}
                      href={l.href}
                      className={cn(
                        "block py-1 text-sm",
                        isLightGlass ? "text-on-surface/80 hover:text-primary" : "text-white/75 hover:text-white",
                      )}
                      onClick={() => setMenuOpen(false)}
                    >
                      {l.label}
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            <Link
              href={siteConfig.primaryCta.href}
              className="v2-cta-rect mt-6 flex h-11 items-center justify-center bg-primary font-mono text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-on-primary"
              onClick={() => setMenuOpen(false)}
            >
              {siteConfig.primaryCta.label}
            </Link>
          </div>
        </div>
      ) : null}
    </header>
  );
}
