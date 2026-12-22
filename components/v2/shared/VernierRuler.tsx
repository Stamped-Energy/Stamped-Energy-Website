"use client";

import Image from "next/image";

export function VernierRuler({ className }: { className?: string }) {
  return (
    <div className={className} aria-hidden>
      <Image
        src="/brand/v2/v2-03-vernier-datum-ruler.svg"
        alt=""
        width={1200}
        height={32}
        className="block h-8 w-full max-w-none object-cover object-left opacity-80"
      />
    </div>
  );
}
