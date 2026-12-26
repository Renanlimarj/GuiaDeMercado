import type {
  FinalCalloutSection as FinalCalloutContent,
  LandingActionSet,
} from "@guiadesupermercados/landing-content";
import { ActionLink } from "../ui/ActionLink";

export interface FinalCalloutSectionProps {
  readonly content: FinalCalloutContent;
  readonly actions: LandingActionSet;
}

export function FinalCalloutSection({ content, actions }: FinalCalloutSectionProps) {
  return (
    <section className="border-t border-border bg-primary-soft/50 py-12 sm:py-16">
      <div className="mx-auto flex max-w-4xl flex-col items-start gap-5 px-4 sm:items-center sm:text-center">
        <h2 className="text-2xl font-bold tracking-tight text-text sm:text-3xl">{content.title}</h2>
        <p className="max-w-2xl text-base leading-relaxed text-text-muted">{content.description}</p>

        <div className="flex w-full flex-col gap-3 pt-1 sm:w-auto sm:flex-row sm:flex-wrap sm:justify-center">
          <ActionLink href={actions.primary.href} variant="primary" className="w-full sm:w-auto">
            {actions.primary.label}
          </ActionLink>
          <ActionLink
            href={actions.openExploration[0]?.href ?? "/produtos"}
            variant="secondary"
            className="w-full sm:w-auto"
          >
            {actions.openExploration[0]?.label ?? "Explorar produtos"}
          </ActionLink>
          <ActionLink
            href={actions.openExploration[1]?.href ?? "/inflacao"}
            variant="secondary"
            className="w-full sm:w-auto"
          >
            {actions.openExploration[1]?.label ?? "Ver inflação geral"}
          </ActionLink>
        </div>
      </div>
    </section>
  );
}
