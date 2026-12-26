import Link from "next/link";
import type { ReactNode } from "react";

export interface ActionLinkProps {
  readonly href: string;
  readonly children: ReactNode;
  readonly variant?: "primary" | "secondary" | "ghost";
  readonly className?: string;
}

const VARIANT_CLASSES: Record<NonNullable<ActionLinkProps["variant"]>, string> = {
  primary:
    "bg-primary text-white hover:bg-primary-hover shadow-[var(--shadow-card)] border border-transparent",
  secondary: "bg-surface text-text border border-border-strong hover:bg-surface-muted",
  ghost: "bg-transparent text-text border border-transparent hover:bg-surface-muted",
};

export function ActionLink({
  href,
  children,
  variant = "primary",
  className = "",
}: ActionLinkProps) {
  return (
    <Link
      href={href}
      className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[var(--radius-md)] px-4 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${VARIANT_CLASSES[variant]} ${className}`}
    >
      {children}
    </Link>
  );
}
