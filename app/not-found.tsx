import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Page not found",
  robots: {
    index: false,
    follow: false,
  },
};

export default function NotFound() {
  return (
    <section data-nav-theme="light" className="flex min-h-[100svh] items-center bg-white">
      <div className="mx-auto w-full max-w-[1400px] px-5 py-32 sm:px-6 lg:px-10">
        <h1 className="max-w-[11ch] font-display text-[clamp(2.8rem,7vw,6.6rem)] font-medium leading-[0.97] tracking-[-0.048em] text-on-surface">
          This page has moved or gone.
        </h1>
        <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-5 font-display text-[1.05rem] font-medium">
          <Link href="/" className="v2-cta-pill v2-cta-wipe inline-flex h-12 items-center bg-primary px-7 text-[0.95rem] text-white transition-all hover:brightness-[1.05]">
            Back to home
          </Link>
          <Link href="/solutions" className="border-b border-on-surface/30 pb-0.5 text-on-surface hover:border-primary hover:text-primary">
            See the agents
          </Link>
          <Link href="/contact" className="border-b border-on-surface/30 pb-0.5 text-on-surface hover:border-primary hover:text-primary">
            Contact us
          </Link>
        </div>
      </div>
    </section>
  );
}
