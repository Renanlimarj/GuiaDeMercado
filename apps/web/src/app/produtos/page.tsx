import Link from "next/link";
import { BrandMark } from "@/components/ui/BrandMark";

const SAMPLE_PRODUCTS = [
  {
    id: "azeite-500ml",
    name: "Azeite extravirgem 500ml",
    ean: "7891000100103",
    category: "Mercearia",
    lastPrice: "R$ 34,90",
  },
  {
    id: "cafe-500g",
    name: "Café torrado 500g",
    ean: "7896005800027",
    category: "Mercearia",
    lastPrice: "R$ 24,90",
  },
  {
    id: "banana-prata",
    name: "Banana prata (kg)",
    ean: "Item de feira (sem código de barras)",
    category: "Hortifrúti",
    lastPrice: "R$ 8,50",
  },
] as const;

export default function ProdutosPage() {
  return (
    <div className="min-h-dvh bg-bg text-text">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3">
          <BrandMark />
          <Link
            href="/entrar"
            className="inline-flex min-h-[44px] items-center rounded-[var(--radius-md)] bg-primary px-4 text-sm font-semibold text-white hover:bg-primary-hover"
          >
            Entrar
          </Link>
        </div>
      </header>

      <main className="mx-auto flex max-w-4xl flex-col gap-5 px-4 py-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-text">Catálogo de produtos</h1>
          <p className="mt-1 text-sm text-text-muted">
            Consulta aberta em modo leitura com preços reais registrados pela comunidade.
          </p>
        </div>

        <div className="flex flex-col gap-3">
          {SAMPLE_PRODUCTS.map((product) => (
            <Link
              key={product.id}
              href={`/produtos/${product.id}`}
              className="flex min-h-[56px] items-center justify-between rounded-[var(--radius-lg)] border border-border bg-surface p-4 shadow-[var(--shadow-card)] hover:bg-surface-muted/40"
            >
              <div>
                <p className="text-sm font-semibold text-text">{product.name}</p>
                <p className="text-xs text-text-muted">
                  {product.category} • {product.ean}
                </p>
              </div>
              <span className="preco text-base font-bold text-secondary">{product.lastPrice}</span>
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
}
