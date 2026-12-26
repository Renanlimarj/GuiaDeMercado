import { ListChecks, MapPin, Receipt, Star, TrendingUp } from "lucide-react";
import type {
  FeatureBenefitItem,
  HowItWorksSection as HowItWorksContent,
} from "@guiadesupermercados/landing-content";

export interface HowItWorksSectionProps {
  readonly content: HowItWorksContent;
}

const ICONS: Record<FeatureBenefitItem["iconName"], typeof ListChecks> = {
  lista: ListChecks,
  preco: MapPin,
  cupom: Receipt,
  inflacao: TrendingUp,
  estrela: Star,
};

export function HowItWorksSection({ content }: HowItWorksSectionProps) {
  return (
    <section id={content.anchorId} className="scroll-mt-24 bg-surface py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-4">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold tracking-tight text-text sm:text-3xl">
            {content.title}
          </h2>
          <p className="mt-2.5 text-base leading-relaxed text-text-muted">{content.subtitle}</p>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {content.items.map((item) => {
            const Icon = ICONS[item.iconName];
            return (
              <article
                key={item.id}
                className="flex flex-col gap-3 rounded-[var(--radius-lg)] border border-border bg-bg p-5 shadow-[var(--shadow-card)]"
              >
                <span
                  aria-hidden="true"
                  className="flex h-10 w-10 items-center justify-center rounded-[var(--radius-md)] bg-secondary-soft text-secondary"
                >
                  <Icon className="h-5 w-5" strokeWidth={2} />
                </span>
                <h3 className="text-base font-semibold text-text">{item.title}</h3>
                <p className="text-sm leading-relaxed text-text-muted">{item.description}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
