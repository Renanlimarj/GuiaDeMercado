import Link from "next/link";
import { redirect } from "next/navigation";
import { BrandMark } from "@/components/ui/BrandMark";
import { requireAdminUser } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const admin = await requireAdminUser();
  if (!admin && process.env.NEXT_PUBLIC_SUPABASE_URL) {
    redirect("/entrar");
  }

  return (
    <div className="min-h-dvh bg-bg text-text">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <BrandMark href="/admin" />
          <Link
            href="/listas"
            className="inline-flex min-h-[44px] items-center rounded-[var(--radius-md)] border border-border-strong px-4 text-sm font-semibold text-text hover:bg-surface-muted"
          >
            Ir para o aplicativo
          </Link>
        </div>
      </header>

      <main className="mx-auto flex max-w-5xl flex-col gap-5 px-4 py-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-text">Administração do sistema</h1>
          <p className="mt-1 text-sm text-text-muted">
            Curadoria de itens sem código de barras, revisão de supermercados e gestão de parceiros.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-[var(--radius-lg)] border border-border bg-surface p-5 shadow-[var(--shadow-card)]">
            <h2 className="text-base font-semibold text-text">Itens sem código de barras</h2>
            <p className="mt-1 text-xs text-text-muted">
              Cadastro exclusivo de hortifrúti e itens a granel por item ou por quilo.
            </p>
          </div>
          <div className="rounded-[var(--radius-lg)] border border-border bg-surface p-5 shadow-[var(--shadow-card)]">
            <h2 className="text-base font-semibold text-text">Supermercados pendentes</h2>
            <p className="mt-1 text-xs text-text-muted">
              Verificação e fusão de lojas enviadas pela comunidade.
            </p>
          </div>
          <Link
            href="/admin/parceiros"
            className="rounded-[var(--radius-lg)] border border-border bg-surface p-5 shadow-[var(--shadow-card)] hover:bg-surface-muted/40"
          >
            <h2 className="text-base font-semibold text-primary-hover">
              Parceiros comerciais (API)
            </h2>
            <p className="mt-1 text-xs text-text-muted">
              Emissão, rotação e revogação de chaves de acesso por loja.
            </p>
          </Link>
        </div>
      </main>
    </div>
  );
}
