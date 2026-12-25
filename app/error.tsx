"use client";

import Link from "next/link";
import { useEffect } from "react";

type ErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function GlobalError({ error, reset }: ErrorProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section data-nav-theme="light" className="flex min-h-[100svh] items-center bg-white">
      <div className="mx-auto w-full max-w-[1400px] px-5 py-32 sm:px-6 lg:px-10">
        <h1 className="max-w-[12ch] font-display text-[clamp(2.8rem,7vw,6.6rem)] font-medium leading-[0.97] tracking-[-0.048em] text-on-surface">
          This page did not load.
        </h1>
        <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-5 font-display text-[1.05rem] font-medium">
          <button type="button" onClick={reset} className="v2-cta-pill v2-cta-wipe inline-flex h-12 cursor-pointer items-center bg-primary px-7 text-[0.95rem] text-white transition-all hover:brightness-[1.05]">
            Try again
          </button>
          <Link href="/" className="border-b border-on-surface/30 pb-0.5 text-on-surface hover:border-primary hover:text-primary">
            Back to home
          </Link>
        </div>
      </div>
    </section>
  );
}
