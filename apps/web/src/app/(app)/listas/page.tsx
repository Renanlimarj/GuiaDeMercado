import Link from "next/link";
import { Plus, ShoppingCart } from "lucide-react";

const SAMPLE_LISTS = [
  { id: "semana", title: "Compras da semana", status: "Em elaboração", itemsCount: 8 },
  { id: "feira", title: "Hortifrúti de sábado", status: "Em compra", itemsCount: 5 },
] as const;

export default function ListasPage() {
  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-text">Minhas listas</h1>
          <p className="text-xs text-text-muted">
            Organize sua compra por categorias e acompanhe o total estimado.
          </p>
        </div>

        <Link
          href="/listas/semana"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-[var(--radius-md)] bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Nova lista</span>
        </Link>
      </div>

      <div className="flex flex-col gap-3">
        {SAMPLE_LISTS.map((list) => (
          <Link
            key={list.id}
            href={`/listas/${list.id}`}
            className="flex min-h-[56px] items-center justify-between rounded-[var(--radius-lg)] border border-border bg-surface p-4 shadow-[var(--shadow-card)] hover:bg-surface-muted/40"
          >
            <div className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className="flex h-10 w-10 items-center justify-center rounded-[var(--radius-md)] bg-primary-soft text-primary-hover"
              >
                <ShoppingCart className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-semibold text-text">{list.title}</p>
                <p className="text-xs text-text-muted">
                  {list.itemsCount} itens • {list.status}
                </p>
              </div>
            </div>
            <span className="text-xs font-semibold text-secondary">Abrir</span>
          </Link>
        ))}
      </div>

      <div className="rounded-[var(--radius-lg)] border border-border bg-surface p-4 shadow-[var(--shadow-card)]">
        <h2 className="text-sm font-semibold text-text">Leitura rápida pós-compra</h2>
        <p className="mt-1 text-xs text-text-muted">
          Já voltou do mercado? Leia o código QR do seu cupom fiscal para atualizar os preços.
        </p>
        <Link
          href="/cupom"
          className="mt-3 inline-flex min-h-[44px] items-center rounded-[var(--radius-md)] border border-border-strong px-4 text-sm font-semibold text-text hover:bg-surface-muted"
        >
          Ler cupom fiscal
        </Link>
      </div>
    </div>
  );
}
