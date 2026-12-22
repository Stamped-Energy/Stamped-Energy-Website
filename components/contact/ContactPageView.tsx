import { ContactForm } from "@/components/ui/ContactForm";
import { EditorialPageHero } from "@/components/v2/pages/EditorialPageHero";
import { ENGAGEMENT_STEPS } from "@/lib/content/engagement";
import { siteConfig } from "@/lib/content/site";

export function ContactPageView() {
  return (
    <>
      <EditorialPageHero
        index="01 / CONTACT"
        title="Book a site survey."
        description="We spend a few days on your floor with your plant head, quality and maintenance teams, then send a written read-out of where efficiency is being lost and what we would change first."
        imageSrc="/images/stock/hot-metal-worker.jpg"
        imageAlt="Foundry floor workers pouring molten metal"
        cta={{ label: "Fill the survey form", href: "#survey" }}
        secondaryCta={{ label: siteConfig.contactEmail, href: `mailto:${siteConfig.contactEmail}` }}
      />

      <section id="survey" data-nav-theme="light" className="bg-white py-24 md:py-32 lg:py-36">
        <div className="mx-auto grid max-w-[1400px] gap-16 px-5 sm:px-6 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-20 lg:px-10">
          <div>
            <p className="font-mono text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-primary">
              02 / WHAT HAPPENS NEXT
            </p>
            <h2 className="mt-4 font-display text-[clamp(1.85rem,3.2vw,2.75rem)] font-normal leading-[1.08] tracking-[-0.025em] text-on-surface">
              Three steps, and you decide at each one.
            </h2>
            <p className="mt-5 text-[0.98rem] leading-8 text-on-surface-variant">
              During the site survey we agree only the price of the pilot. Annual terms come later, once you have seen what the pilot did on your baseline.
            </p>

            <ol className="mt-12 divide-y divide-outline-variant border-y border-outline-variant">
              {ENGAGEMENT_STEPS.map((step, idx) => (
                <li key={step.id} className="py-7">
                  <span className="font-mono text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-primary">
                    0{idx + 1} / {step.label}
                  </span>
                  <h3 className="mt-2.5 font-display text-[1.3rem] font-medium text-on-surface">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-[0.9rem] leading-7 text-on-surface-variant">
                    {step.description}
                  </p>
                </li>
              ))}
            </ol>

            <div className="mt-10">
              <p className="font-mono text-[0.6rem] uppercase tracking-[0.18em] text-on-surface-variant">
                Direct inbox
              </p>
              <a
                href={`mailto:${siteConfig.contactEmail}`}
                className="mt-2 inline-block font-display text-xl text-on-surface transition-colors hover:text-primary"
              >
                {siteConfig.contactEmail}
              </a>
            </div>
          </div>

          <div className="border border-outline-variant bg-surface-low/55 p-6 sm:p-10 lg:p-12">
            <div className="mb-8 border-b border-outline-variant pb-5">
              <p className="font-mono text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-primary">
                Site survey request
              </p>
              <p className="mt-2 text-sm text-on-surface-variant">
                Share a few lines about your plant and main processes. We reply directly.
              </p>
            </div>
            <ContactForm />
          </div>
        </div>
      </section>
    </>
  );
}
