import Link from "next/link";
import { ShoppingBasket } from "lucide-react";

export interface BrandMarkProps {
  readonly brandName?: string;
  readonly href?: string;
}

export function BrandMark({ brandName = "Guia de Supermercados", href = "/" }: BrandMarkProps) {
  return (
    <Link
      href={href}
      className="inline-flex min-h-[44px] min-w-[44px] items-center gap-2.5 rounded-[var(--radius-md)] px-1 py-1.5 text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      <span
        aria-hidden="true"
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-primary text-white"
      >
        <ShoppingBasket className="h-5 w-5" strokeWidth={2} />
      </span>
      <span className="text-base font-bold tracking-tight text-text sm:text-lg">{brandName}</span>
    </Link>
  );
}
