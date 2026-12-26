import type { AboutUsSection as AboutUsContent } from "@guiadesupermercados/landing-content";

export interface AboutUsSectionProps {
  readonly content: AboutUsContent;
}

export function AboutUsSection({ content }: AboutUsSectionProps) {
  return (
    <section id={content.anchorId} className="scroll-mt-24 bg-surface py-12 sm:py-16">
      <div className="mx-auto max-w-4xl px-4">
        <div className="rounded-[var(--radius-xl)] border border-border bg-bg p-6 shadow-[var(--shadow-card)] sm:p-8">
          <span className="inline-flex w-fit items-center rounded-[var(--radius-sm)] bg-secondary-soft px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-secondary">
            Nossa história
          </span>

          <h2 className="mt-3 text-2xl font-bold tracking-tight text-text sm:text-3xl">
            {content.title}
          </h2>

          <p className="mt-3 text-base leading-relaxed text-text sm:text-lg">
            {content.missionLead}
          </p>

          <div className="mt-6 rounded-[var(--radius-lg)] border border-border bg-surface p-5">
            <h3 className="text-base font-semibold text-text">{content.originStoryTitle}</h3>
            <div className="mt-2.5 flex flex-col gap-3">
              {content.originStoryParagraphs.map((paragraph, index) => (
                <p key={index} className="text-sm leading-relaxed text-text-muted sm:text-base">
                  {paragraph}
                </p>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
