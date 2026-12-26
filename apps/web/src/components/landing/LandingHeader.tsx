import Link from "next/link";
import type { LandingActionSet, NavAnchorItem } from "@guiadesupermercados/landing-content";
import { ActionLink } from "../ui/ActionLink";
import { BrandMark } from "../ui/BrandMark";

export interface LandingHeaderProps {
  readonly brandName: string;
  readonly navigation: readonly NavAnchorItem[];
  readonly actions: LandingActionSet;
  readonly viewMode: "guest" | "authenticated";
}

export function LandingHeader({ brandName, navigation, actions, viewMode }: LandingHeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-surface/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-2.5 md:flex-row md:items-center md:justify-between md:py-3">
        <div className="flex items-center justify-between gap-2">
          <BrandMark brandName={brandName} href="/" />

          <div className="flex items-center gap-2 md:hidden">
            {viewMode === "guest" ? (
              <ActionLink href={actions.secondary.href} variant="ghost" className="px-3">
                {actions.secondary.label}
              </ActionLink>
            ) : null}
            <ActionLink href={actions.primary.href} variant="primary" className="px-3.5">
              {actions.primary.label}
            </ActionLink>
          </div>
        </div>

        <nav
          aria-label="Navegação principal"
          className="flex flex-wrap items-center gap-1 md:gap-2"
        >
          {navigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="inline-flex min-h-[44px] min-w-[44px] items-center rounded-[var(--radius-md)] px-3 py-2 text-sm font-medium text-text-muted transition-colors hover:bg-surface-muted hover:text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          {viewMode === "guest" ? (
            <ActionLink href={actions.secondary.href} variant="secondary">
              {actions.secondary.label}
            </ActionLink>
          ) : null}
          <ActionLink href={actions.primary.href} variant="primary">
            {actions.primary.label}
          </ActionLink>
        </div>
      </div>
    </header>
  );
}
