import type { ReactNode } from "react";
import { BottomTabBar } from "@/components/app/BottomTabBar";
import { BrandMark } from "@/components/ui/BrandMark";

export default function AppShellLayout({ children }: { readonly children: ReactNode }) {
  return (
    <div className="min-h-dvh bg-bg pb-20 text-text">
      <header className="sticky top-0 z-30 border-b border-border bg-surface/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-2.5">
          <BrandMark href="/listas" />
          <a
            href="/sobre"
            className="inline-flex min-h-[44px] min-w-[44px] items-center rounded-[var(--radius-md)] px-3 text-sm font-medium text-text-muted hover:bg-surface-muted hover:text-text"
          >
            Sobre nós
          </a>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-5">{children}</main>

      <BottomTabBar />
    </div>
  );
}
