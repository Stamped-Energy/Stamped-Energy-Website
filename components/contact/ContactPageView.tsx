import { ContactForm } from "@/components/ui/ContactForm";
import { RevealHeading } from "@/components/v2/shared/RevealHeading";
import { siteConfig } from "@/lib/content/site";

const STEPS = [
  { name: "Survey", detail: "A few days on your floor" },
  { name: "Pilot", detail: "One line, 8 to 12 weeks, paid" },
  { name: "Rollout", detail: "Priced after the results" },
] as const;

export function ContactPageView() {
  return (
    <section id="survey" data-nav-theme="light" className="bg-white">
      <div className="mx-auto grid max-w-[1400px] gap-14 px-5 pb-16 pt-28 sm:px-6 md:pt-44 lg:min-h-[100svh] lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-24 lg:px-10 lg:pb-20">
        <div className="flex flex-col justify-between gap-14">
          <div>
            <RevealHeading
              as="h1"
              immediate
              className="max-w-[8ch] font-display text-[clamp(2.8rem,7vw,6.6rem)] font-medium leading-[0.97] tracking-[-0.048em] text-on-surface"
            >
              Show us one line.
            </RevealHeading>
            <p style={{ ["--enter-delay" as string]: "0.4s" }} className="v2-enter mt-6 max-w-[32ch] text-balance text-[1.12rem] leading-8 text-on-surface-variant">
              One of our founders replies within 24 hours.
            </p>
          </div>
          <ol className="hidden border-t border-on-surface md:grid md:grid-cols-3">
            {STEPS.map((s) => (
              <li key={s.name} className="pr-6 pt-5">
                <p className="font-display text-[1.2rem] font-medium tracking-[-0.02em] text-on-surface">{s.name}</p>
                <p className="mt-1 text-[0.95rem] leading-6 text-on-surface-variant">{s.detail}</p>
              </li>
            ))}
          </ol>
        </div>
        <div className="lg:pt-3">
          <ContactForm />
          <p className="mt-7 text-[0.98rem] text-on-surface-variant">
            Or write to{" "}
            <a href={`mailto:${siteConfig.contactEmail}`} className="border-b border-on-surface/30 pb-0.5 text-on-surface transition-colors hover:border-primary hover:text-primary">
              {siteConfig.contactEmail}
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}
