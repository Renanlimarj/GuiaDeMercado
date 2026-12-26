import type { HeroContent, LandingActionSet } from "@guiadesupermercados/landing-content";
import { ActionLink } from "../ui/ActionLink";
import { ShowcaseImage } from "./ShowcaseImage";

export interface HeroSectionProps {
  readonly hero: HeroContent;
  readonly actions: LandingActionSet;
  readonly viewMode: "guest" | "authenticated";
}

export function HeroSection({ hero, actions, viewMode }: HeroSectionProps) {
  return (
    <section className="border-b border-border bg-bg py-8 sm:py-12 lg:py-16">
      <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 lg:grid-cols-12 lg:gap-12">
        <div className="flex flex-col gap-5 lg:col-span-7">
          <span className="inline-flex w-fit items-center rounded-[var(--radius-sm)] bg-primary-soft px-3 py-1.5 text-xs font-semibold tracking-wide text-primary-hover">
            {hero.badge}
          </span>

          <h1 className="text-3xl font-bold leading-tight tracking-tight text-text sm:text-4xl lg:text-[42px]">
            {hero.title}
          </h1>

          <p className="max-w-2xl text-base leading-relaxed text-text-muted sm:text-lg">
            {hero.subtitle}
          </p>

          <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:flex-wrap sm:items-center">
            <ActionLink href={actions.primary.href} variant="primary" className="w-full sm:w-auto">
              {actions.primary.label}
            </ActionLink>
            <ActionLink
              href={actions.secondary.href}
              variant="secondary"
              className="w-full sm:w-auto"
            >
              {actions.secondary.label}
            </ActionLink>
          </div>

          {viewMode === "guest" ? (
            <div className="flex flex-wrap items-center gap-2 pt-1 text-sm text-text-muted">
              <span className="pr-1 font-medium text-text-muted">Ou consulte sem cadastro:</span>
              {actions.openExploration.map((item) => (
                <ActionLink key={item.href} href={item.href} variant="ghost" className="px-3">
                  {item.label}
                </ActionLink>
              ))}
            </div>
          ) : null}
        </div>

        <div className="mx-auto w-full max-w-[340px] sm:max-w-[380px] lg:col-span-5">
          <ShowcaseImage
            src={hero.imageSrc}
            alt={hero.imageAlt}
            width={hero.imageWidth}
            height={hero.imageHeight}
            caption={hero.imageCaption}
            priority
          />
        </div>
      </div>
    </section>
  );
}
