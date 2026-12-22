"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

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
}: {
  href: string;
  label: string;
  pathname: string;
  activePrefixes?: readonly string[];
}) {
  const active = isActive(href, pathname, activePrefixes);
  return (
    <Link
      href={href}
      className="group relative py-1 text-[0.72rem] font-medium uppercase tracking-[0.16em] text-white/88 transition-colors hover:text-white"
    >
      {label}
      <span
        className={cn(
          "absolute -bottom-2 left-1/2 h-1 w-1 -translate-x-1/2 bg-primary transition-opacity",
          active ? "opacity-100" : "opacity-0 group-hover:opacity-70",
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
    const onScroll = () => setElevated(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-0 z-50 px-3 pt-4 sm:px-5 md:pt-5">
        <div
          className={cn(
            "pointer-events-auto relative mx-auto grid h-[3.25rem] max-w-[min(100%,56rem)] grid-cols-[1fr_auto_1fr] items-center gap-2 rounded-2xl border border-white/10 bg-secondary/88 px-3 shadow-[0_8px_32px_rgba(0,0,0,0.35)] backdrop-blur-xl transition-[box-shadow,background-color,border-color] duration-300 sm:h-14 sm:px-4 md:max-w-4xl lg:max-w-5xl",
            elevated && "border-white/14 bg-secondary/94 shadow-[0_12px_40px_rgba(0,0,0,0.45)]",
            menuOpen && "rounded-b-none border-b-transparent",
          )}
        >
          <nav
            className="hidden items-center justify-end gap-6 md:flex md:gap-8 lg:gap-9"
            aria-label="Primary left"
          >
            {editorialNavLeft.map((link) => (
              <NavTextLink key={link.href} {...link} pathname={pathname} />
            ))}
          </nav>

          <Link href="/" aria-label="Stamped home" className="flex shrink-0 items-center justify-center gap-2.5">
            <Image src="/LogoOrange.png" alt="" width={26} height={26} className="h-[1.625rem] w-[1.625rem]" priority />
            <span className="font-display text-[0.9rem] font-medium tracking-[0.2em] text-white uppercase sm:text-[0.95rem]">
              {siteConfig.name}
            </span>
          </Link>

          <div className="flex items-center justify-end gap-2 sm:gap-3 md:gap-5">
            <nav className="hidden items-center gap-7 md:flex lg:gap-9" aria-label="Primary right">
              {editorialNavRight.map((link) => (
                <NavTextLink key={link.href} {...link} pathname={pathname} />
              ))}
            </nav>
            <Link
              href={siteConfig.primaryCta.href}
              className="v2-cta-rect hidden h-9 items-center justify-center bg-primary px-3 font-mono text-[0.58rem] font-semibold uppercase tracking-[0.12em] text-on-primary transition-[filter,transform] hover:brightness-[1.05] sm:inline-flex md:h-10 md:px-5 md:text-[0.65rem] md:tracking-[0.14em]"
            >
              {siteConfig.primaryCta.label}
            </Link>
            <button
              type="button"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/15 text-white transition-colors hover:border-white/30 md:hidden"
              aria-expanded={menuOpen}
              aria-label="Toggle menu"
              onClick={() => setMenuOpen((o) => !o)}
            >
              <span className="text-lg leading-none" aria-hidden>
                {menuOpen ? "×" : "≡"}
              </span>
            </button>
          </div>
        </div>

        {menuOpen ? (
          <div className="pointer-events-auto mx-auto max-w-[min(100%,56rem)] overflow-hidden rounded-b-2xl border border-t-0 border-white/10 bg-secondary/96 shadow-[0_16px_48px_rgba(0,0,0,0.5)] backdrop-blur-xl md:max-w-4xl lg:max-w-5xl">
            <div className="max-h-[min(70dvh,28rem)] overflow-y-auto px-4 py-4 pb-6">
              {[...editorialNavLeft, ...editorialNavRight].map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="block border-b border-white/10 py-3.5 font-mono text-xs uppercase tracking-[0.14em] text-white/90"
                  onClick={() => setMenuOpen(false)}
                >
                  {link.label}
                </Link>
              ))}
              <p className="pt-4 font-mono text-[0.6rem] uppercase tracking-[0.18em] text-white/45">Solutions</p>
              {footerLinks.solutions.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  className="block py-2 text-sm text-white/65"
                  onClick={() => setMenuOpen(false)}
                >
                  {l.label}
                </Link>
              ))}
              <p className="pt-3 font-mono text-[0.6rem] uppercase tracking-[0.18em] text-white/45">Industries</p>
              {footerLinks.industries.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  className="block py-2 text-sm text-white/65"
                  onClick={() => setMenuOpen(false)}
                >
                  {l.label}
                </Link>
              ))}
              <Link
                href={siteConfig.primaryCta.href}
                className="v2-cta-rect mt-5 flex h-11 items-center justify-center bg-primary font-mono text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-on-primary"
                onClick={() => setMenuOpen(false)}
              >
                {siteConfig.primaryCta.label}
              </Link>
            </div>
          </div>
        ) : null}
      </header>
    </>
  );
}