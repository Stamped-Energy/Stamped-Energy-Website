import { RevealHeading } from "@/components/v2/shared/RevealHeading";
import { ContactForm } from "@/components/ui/ContactForm";
import { ContactConnectionSchematic } from "@/components/v2/contact/ContactConnectionSchematic";
import { StampedMascot } from "@/components/v2/mascot/StampedMascot";
import { EditorialPageHero } from "@/components/v2/pages/EditorialPageHero";
import { ScrollDriftCard } from "@/components/v2/shared/ScrollMotion";
import { siteConfig } from "@/lib/content/site";

export function ContactPageView() {
  return (
    <>
      <EditorialPageHero
        index="Contact"
        title="See Stamped on your own plant data."
        description="Book a site survey to walk one line with our team, agree on a baseline and see where scrap, downtime or energy can be recovered."
        imageSrc="/images/stock/hot-metal-worker.jpg"
        imageAlt="Foundry floor workers pouring molten metal"
        cta={{ label: "Fill the survey form", href: "#survey" }}
        secondaryCta={{ label: siteConfig.contactEmail, href: `mailto:${siteConfig.contactEmail}` }}
      />

      <section id="survey" data-nav-theme="light" className="bg-white py-24 md:py-32">
        <div className="mx-auto grid max-w-[1400px] gap-14 px-5 sm:px-6 lg:grid-cols-[minmax(0,0.88fr)_minmax(0,1.12fr)] lg:gap-20 lg:px-10">
          <div>
            <RevealHeading className="text-balance font-display text-[clamp(1.9rem,3.3vw,2.85rem)] font-medium leading-[1.06] tracking-[-0.03em] text-on-surface">
              Three steps, and you decide at each one.
            </RevealHeading>
            <p className="mt-4 max-w-md text-[0.98rem] leading-7 text-on-surface-variant">
              During the site survey we agree only the price of the pilot. Annual terms follow once you see results on your baseline.
            </p>

            <div className="mt-10">
              <ContactConnectionSchematic />
            </div>

            <div className="mt-10 flex items-center justify-between gap-4 border-t border-outline-variant pt-7">
              <div>
                <p className="font-mono text-[0.6rem] font-semibold uppercase tracking-[0.16em] text-on-surface-variant">
                  Direct inbox
                </p>
                <a
                  href={`mailto:${siteConfig.contactEmail}`}
                  className="mt-1.5 inline-block font-display text-xl font-medium text-on-surface transition-colors hover:text-primary"
                >
                  {siteConfig.contactEmail}
                </a>
              </div>
              <span className="h-2 w-2 rounded-full bg-primary" aria-hidden />
            </div>
          </div>

          <ScrollDriftCard yFrom={20} yTo={0} className="rounded-[28px] border border-[#0B0E11]/[0.07] bg-[#FBFBFA] p-7 shadow-[0_20px_56px_-24px_rgba(11,14,17,0.1)] sm:p-10 lg:sticky lg:top-28 lg:self-start lg:p-12">
            <div className="mb-8 flex items-center justify-between gap-4 border-b border-outline-variant pb-6">
              <div>
                <h3 className="font-display text-[1.45rem] font-medium tracking-[-0.02em] text-on-surface">
                  Site survey request
                </h3>
                <p className="mt-1.5 text-sm leading-6 text-on-surface-variant">
                  Share a few lines about your plant and main processes. We reply directly.
                </p>
              </div>
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white shadow-[0_6px_18px_-4px_rgba(11,14,17,0.12)] ring-1 ring-[#0B0E11]/[0.06]">
                <StampedMascot
                  mode="ambient"
                  size={34}
                  seed={1402}
                  small
                  trackPointer={false}
                  label="Stamped mascot"
                />
              </div>
            </div>
            <ContactForm />
          </ScrollDriftCard>
        </div>
      </section>
    </>
  );
}
