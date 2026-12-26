import Link from "next/link";
import { redirect } from "next/navigation";
import { BrandMark } from "@/components/ui/BrandMark";
import { requireAdminUser } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function AdminParceirosPage() {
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
            href="/docs-api"
            className="inline-flex min-h-[44px] items-center rounded-[var(--radius-md)] border border-border-strong px-4 text-sm font-semibold text-text hover:bg-surface-muted"
          >
            Ver documentação da API
          </Link>
        </div>
      </header>

      <main className="mx-auto flex max-w-4xl flex-col gap-5 px-4 py-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-text">
            Parceiros comerciais e chaves de API
          </h1>
          <p className="mt-1 text-sm text-text-muted">
            Emita, rotacione e revogue chaves de acesso por loja autorizada. Nenhuma informação
            pessoal de clientes é exposta nas integrações.
          </p>
        </div>

        <div className="rounded-[var(--radius-lg)] border border-border bg-surface p-5 shadow-[var(--shadow-card)]">
          <p className="text-sm font-semibold text-text">Credenciais ativas</p>
          <p className="mt-1 text-xs text-text-muted">
            As chaves são exibidas apenas no momento da geração e armazenadas com resumo SHA-256.
          </p>
        </div>
      </main>
    </div>
  );
}
