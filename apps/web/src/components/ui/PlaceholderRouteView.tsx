import { ActionLink } from "./ActionLink";
import { BrandMark } from "./BrandMark";

export interface PlaceholderRouteViewProps {
  readonly badge: string;
  readonly title: string;
  readonly description: string;
  readonly note?: string;
}

export function PlaceholderRouteView({
  badge,
  title,
  description,
  note,
}: PlaceholderRouteViewProps) {
  return (
    <div className="min-h-dvh bg-bg text-text">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3">
          <BrandMark />
          <ActionLink href="/sobre" variant="ghost">
            Sobre nós
          </ActionLink>
        </div>
      </header>

      <main className="mx-auto flex max-w-xl flex-col gap-5 px-4 py-12">
        <span className="inline-flex w-fit items-center rounded-[var(--radius-sm)] bg-secondary-soft px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-secondary">
          {badge}
        </span>

        <h1 className="text-2xl font-bold tracking-tight text-text">{title}</h1>
        <p className="text-base leading-relaxed text-text-muted">{description}</p>

        {note ? (
          <div className="rounded-[var(--radius-lg)] border border-border bg-surface p-4 text-sm text-text-muted shadow-[var(--shadow-card)]">
            {note}
          </div>
        ) : null}

        <div className="flex flex-wrap gap-3 pt-2">
          <ActionLink href="/" variant="primary">
            Voltar para o início
          </ActionLink>
          <ActionLink href="/sobre" variant="secondary">
            Conhecer o projeto
          </ActionLink>
        </div>
      </main>
    </div>
  );
}
