import Link from "next/link";
import type { FooterContent, NavAnchorItem } from "@guiadesupermercados/landing-content";
import { BrandMark } from "../ui/BrandMark";

export interface LandingFooterProps {
  readonly brandName: string;
  readonly navigation: readonly NavAnchorItem[];
  readonly footer: FooterContent;
}

export function LandingFooter({ brandName, navigation, footer }: LandingFooterProps) {
  return (
    <footer className="border-t border-border bg-surface py-10">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="flex flex-col gap-3 sm:col-span-2">
          <BrandMark brandName={brandName} href="/sobre" />
          <p className="max-w-md text-sm leading-relaxed text-text-muted">{footer.summary}</p>
        </div>

        <div className="flex flex-col gap-2">
          <h3 className="text-sm font-semibold text-text">{footer.navigationTitle}</h3>
          <ul className="flex flex-col gap-1">
            {navigation.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="inline-flex min-h-[44px] min-w-[44px] items-center rounded-[var(--radius-md)] px-2 text-sm text-text-muted hover:text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col gap-2">
          <h3 className="text-sm font-semibold text-text">{footer.publicLinksTitle}</h3>
          <ul className="flex flex-col gap-1">
            {footer.publicLinks.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="inline-flex min-h-[44px] min-w-[44px] items-center rounded-[var(--radius-md)] px-2 text-sm text-text-muted hover:text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mx-auto mt-8 max-w-6xl border-t border-border px-4 pt-6 text-xs text-text-muted">
        {footer.copyright}
      </div>
    </footer>
  );
}
