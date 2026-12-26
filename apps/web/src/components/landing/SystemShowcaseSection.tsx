import type { ShowcaseSection } from "@guiadesupermercados/landing-content";
import { ShowcaseImage } from "./ShowcaseImage";

export interface SystemShowcaseSectionProps {
  readonly content: ShowcaseSection;
}

export function SystemShowcaseSection({ content }: SystemShowcaseSectionProps) {
  return (
    <section
      id={content.anchorId}
      className="scroll-mt-24 border-y border-border bg-bg py-12 sm:py-16"
    >
      <div className="mx-auto max-w-6xl px-4">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold tracking-tight text-text sm:text-3xl">
            {content.title}
          </h2>
          <p className="mt-2.5 text-base leading-relaxed text-text-muted">{content.subtitle}</p>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {content.screens.map((screen) => (
            <article
              key={screen.id}
              className="flex flex-col gap-3 rounded-[var(--radius-lg)] border border-border bg-surface p-4 shadow-[var(--shadow-card)]"
            >
              <ShowcaseImage
                src={screen.imageSrc}
                alt={screen.imageAlt}
                width={screen.width}
                height={screen.height}
                caption={screen.caption}
              />
              <div className="flex flex-col gap-1.5 pt-1">
                <h3 className="text-[15px] font-semibold text-text">{screen.title}</h3>
                <p className="text-sm leading-relaxed text-text-muted">{screen.description}</p>
                {screen.illustrativePrices && screen.illustrativePrices.length > 0 ? (
                  <p className="pt-1 text-xs font-medium text-secondary">
                    Exemplos em tela:{" "}
                    <span className="preco font-semibold">
                      {screen.illustrativePrices.slice(0, 2).join(" • ")}
                    </span>
                  </p>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
