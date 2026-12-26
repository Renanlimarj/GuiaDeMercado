import Link from "next/link";
import { BrandMark } from "@/components/ui/BrandMark";

export default async function ProdutoDetalhePage({
  params,
}: {
  readonly params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <div className="min-h-dvh bg-bg text-text">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3">
          <BrandMark />
          <Link
            href="/produtos"
            className="inline-flex min-h-[44px] items-center rounded-[var(--radius-md)] border border-border-strong px-4 text-sm font-semibold text-text hover:bg-surface-muted"
          >
            Voltar ao catálogo
          </Link>
        </div>
      </header>

      <main className="mx-auto flex max-w-3xl flex-col gap-5 px-4 py-8">
        <div className="rounded-[var(--radius-lg)] border border-border bg-surface p-5 shadow-[var(--shadow-card)]">
          <span className="inline-flex rounded-[var(--radius-sm)] bg-secondary-soft px-2.5 py-1 text-[11px] font-semibold uppercase text-secondary">
            Histórico de preços
          </span>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-text">{id}</h1>
          <p className="mt-2 text-sm text-text-muted">
            Menor valor recente: <span className="preco font-bold text-secondary">R$ 27,90</span> •
            Último registro: <span className="preco font-bold text-text">R$ 31,50</span>
          </p>
        </div>
      </main>
    </div>
  );
}
