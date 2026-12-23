import Image from "next/image";
import Link from "next/link";

import { RevealHeading } from "@/components/v2/shared/RevealHeading";
import { ScrollParallax } from "@/components/v2/shared/ScrollMotion";
import { industriesContent } from "@/lib/content";
import { getSegmentImageFocus } from "@/lib/industries/imageFocus";

/** Auto-component processes, each linking to its section on the auto components page. */
export function IndustriesHubProcesses() {
  const { processes } = industriesContent.hub;

  return (
    <section data-nav-theme="light" className="bg-white py-24 md:py-32">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
        <div className="max-w-2xl">
          <RevealHeading className="text-balance font-display text-[clamp(1.9rem,3.3vw,2.85rem)] font-medium leading-[1.08] tracking-[-0.028em] text-on-surface">
            {processes.title}
          </RevealHeading>
          {processes.description ? (
            <p className="mt-4 text-[0.98rem] leading-8 text-on-surface-variant">
              {processes.description}
            </p>
          ) : null}
        </div>

        <ul className="mt-12 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-5">
          {processes.tiles.map((tile) => (
            <li key={tile.id}>
              <Link
                href={tile.href}
                className="group block outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
              >
                <ScrollParallax className="relative aspect-[4/3] rounded-2xl bg-[#F6F6F7]" yFrom={-3} yTo={3}>
                  <Image
                    src={tile.imageSrc}
                    alt={tile.imageAlt}
                    fill
                    sizes="(max-width: 1024px) 45vw, 18vw"
                    className={`${getSegmentImageFocus(tile.id)} transition-transform duration-700 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:scale-[1.04]`}
                  />
                </ScrollParallax>
                <p className="mt-3.5 font-display text-[1.06rem] font-medium tracking-[-0.015em] text-on-surface transition-colors group-hover:text-primary">
                  {tile.name}
                </p>
                <p className="mt-1 text-xs leading-5 text-on-surface-variant sm:text-[0.86rem] sm:leading-6">
                  {tile.focus}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
