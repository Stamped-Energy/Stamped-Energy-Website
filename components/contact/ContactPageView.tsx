import { ContactForm } from "@/components/ui/ContactForm";
import { EditorialPageHero } from "@/components/v2/pages/EditorialPageHero";
import { ScrollDriftCard, ScrollRuleDraw } from "@/components/v2/shared/ScrollMotion";
import { ENGAGEMENT_STEPS } from "@/lib/content/engagement";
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
        <div className="mx-auto grid max-w-[1400px] gap-14 px-5 sm:px-6 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-20 lg:px-10">
          <div>
            <h2 className="text-balance font-display text-[clamp(1.9rem,3.3vw,2.85rem)] font-medium leading-[1.06] tracking-[-0.03em] text-on-surface">
              Three steps, and you decide at each one.
            </h2>
            <p className="mt-5 text-[0.98rem] leading-8 text-on-surface-variant">
              During the site survey we agree only the price of the pilot. Annual terms come later, once you have seen what the pilot did on your baseline.
            </p>

            <ScrollRuleDraw className="mt-10" />

            <ol className="divide-y divide-outline-variant border-b border-outline-variant">
              {ENGAGEMENT_STEPS.map((step, idx) => (
                <li key={step.id} className="py-7">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#F6F6F7] font-mono text-[0.62rem] font-semibold text-primary">
                      0{idx + 1}
                    </span>
                    <span className="font-mono text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-on-surface-variant">
                      {step.label}
                    </span>
                  </div>
                  <h3 className="mt-3 font-display text-[1.32rem] font-medium tracking-[-0.015em] text-on-surface">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-[0.92rem] leading-7 text-on-surface-variant">
                    {step.description}
                  </p>
                </li>
              ))}
            </ol>

            <div className="mt-10 rounded-2xl bg-[#F6F6F7] p-6">
              <p className="font-mono text-[0.6rem] font-semibold uppercase tracking-[0.16em] text-on-surface-variant">
                Direct inbox
              </p>
              <a
                href={`mailto:${siteConfig.contactEmail}`}
                className="mt-2 inline-block font-display text-xl font-medium text-on-surface transition-colors hover:text-primary"
              >
                {siteConfig.contactEmail}
              </a>
            </div>
          </div>

          <ScrollDriftCard yFrom={24} yTo={0} className="rounded-[28px] bg-[#F6F6F7] p-7 sm:p-10 lg:p-12">
            <div className="mb-8 border-b border-outline-variant pb-5">
              <h3 className="font-display text-[1.45rem] font-medium tracking-[-0.02em] text-on-surface">
                Site survey request
              </h3>
              <p className="mt-2 text-sm leading-6 text-on-surface-variant">
                Share a few lines about your plant and main processes. We reply directly.
              </p>
            </div>
            <ContactForm />
          </ScrollDriftCard>
        </div>
      </section>
    </>
  );
}
