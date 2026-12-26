import Link from "next/link";
import { BrandMark } from "@/components/ui/BrandMark";

export default function DocsApiPage() {
  return (
    <div className="min-h-dvh bg-bg text-text">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3">
          <BrandMark />
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center rounded-[var(--radius-md)] border border-border-strong px-4 text-sm font-semibold text-text hover:bg-surface-muted"
          >
            Início
          </Link>
        </div>
      </header>

      <main className="mx-auto flex max-w-4xl flex-col gap-6 px-4 py-8">
        <div>
          <span className="inline-flex rounded-[var(--radius-sm)] bg-secondary-soft px-2.5 py-1 text-[11px] font-semibold uppercase text-secondary">
            Integração para Supermercados
          </span>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-text">
            Documentação da API de Supermercados Parceiros
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-text-muted">
            Envie preços normais, ofertas com vigência e disponibilidade em loja diretamente para o
            Guia de Supermercados com autenticação por chave de loja.
          </p>
        </div>

        <section className="rounded-[var(--radius-lg)] border border-border bg-surface p-5 shadow-[var(--shadow-card)]">
          <h2 className="text-base font-semibold text-text">Rotas disponíveis (v1)</h2>
          <ul className="mt-3 flex flex-col gap-2 text-xs text-text-muted">
            <li>
              <strong className="text-text">GET / POST /api/v1/parceiros/produtos</strong> —
              Consulta de catálogo e cadastro de novos itens com código de barras válido.
            </li>
            <li>
              <strong className="text-text">POST /api/v1/parceiros/precos/lote</strong> — Envio em
              lote de até 1.000 itens com chave de idempotência e retorno item a item.
            </li>
            <li>
              <strong className="text-text">GET /api/v1/parceiros/precos</strong> — Preços e ofertas
              ativos das suas lojas autorizadas.
            </li>
            <li>
              <strong className="text-text">GET /api/v1/parceiros/lotes</strong> — Histórico de
              cargas e erros por item.
            </li>
            <li>
              <strong className="text-text">GET /api/v1/parceiros/lojas/[id]/resumo</strong> — Nota
              média agregada (1 a 5 estrelas) sem exposição de dados de clientes.
            </li>
          </ul>
        </section>
      </main>
    </div>
  );
}
