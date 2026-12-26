"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ListChecks, Search, Store, User } from "lucide-react";

const TABS = [
  { href: "/listas", label: "Listas", icon: ListChecks },
  { href: "/mercados", label: "Mercados", icon: Store },
  { href: "/buscar", label: "Buscar", icon: Search },
  { href: "/perfil", label: "Perfil", icon: User },
] as const;

export function BottomTabBar() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Navegação do aplicativo"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface shadow-[var(--shadow-bar)] pb-[env(safe-area-inset-bottom)]"
    >
      <div className="mx-auto grid max-w-2xl grid-cols-4">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = pathname === tab.href || pathname.startsWith(`${tab.href}/`);
          return (
            <Link
              key={tab.href}
              href={tab.href}
              aria-current={isActive ? "page" : undefined}
              className={`flex min-h-[56px] min-w-[44px] flex-col items-center justify-center gap-1 px-2 py-1.5 text-xs font-semibold transition-colors ${
                isActive ? "text-primary" : "text-text-muted hover:text-text"
              }`}
            >
              <Icon className="h-5 w-5" strokeWidth={isActive ? 2.25 : 1.75} aria-hidden="true" />
              <span>{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
