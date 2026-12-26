"use client";

import { useState } from "react";
import Link from "next/link";
import { Camera, Search } from "lucide-react";
import { BarcodeScannerModal } from "@/components/catalog/BarcodeScannerModal";
import { PRODUCT_CATEGORIES, validateEan } from "@guiadesupermercados/catalog";

export default function BuscarPage() {
  const [query, setQuery] = useState("");
  const [scannerOpen, setScannerOpen] = useState(false);
  const [eanMessage, setEanMessage] = useState<string | null>(null);

  function handleEanDetected(raw: string) {
    setQuery(raw);
    const check = validateEan(raw);
    setEanMessage(check.ok ? `Código de barras válido: ${check.ean}` : check.error);
  }

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-text">Buscar produtos e pessoas</h1>
        <p className="text-xs text-text-muted">
          Pesquise por nome, marca, código de barras ou encontre outros usuários pelo identificador.
        </p>
      </div>

      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-text-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar arroz, café, sabão ou @nome..."
            aria-label="Buscar produtos e pessoas"
            className="min-h-[44px] w-full rounded-[var(--radius-md)] border border-border-strong bg-surface pr-3 pl-9 text-sm text-text"
          />
        </div>
        <button
          type="button"
          onClick={() => setScannerOpen(true)}
          aria-label="Ler código de barras com a câmera"
          className="inline-flex min-h-[44px] min-w-[44px] items-center gap-2 rounded-[var(--radius-md)] bg-primary px-3.5 text-sm font-semibold text-white hover:bg-primary-hover"
        >
          <Camera className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">Câmera</span>
        </button>
      </div>

      {eanMessage ? (
        <p className="rounded-[var(--radius-md)] border border-border bg-surface p-3 text-xs font-medium text-secondary">
          {eanMessage}
        </p>
      ) : null}

      <section className="flex flex-col gap-2">
        <h2 className="text-sm font-semibold text-text-muted">Categorias de supermercado</h2>
        <div className="flex flex-wrap gap-2">
          {PRODUCT_CATEGORIES.map((category) => (
            <Link
              key={category}
              href={`/produtos?categoria=${encodeURIComponent(category)}`}
              className="inline-flex min-h-[44px] items-center rounded-[var(--radius-md)] border border-border bg-surface px-3 text-xs font-medium text-text hover:bg-surface-muted"
            >
              {category}
            </Link>
          ))}
        </div>
      </section>

      <BarcodeScannerModal
        isOpen={scannerOpen}
        onClose={() => setScannerOpen(false)}
        onDetected={handleEanDetected}
      />
    </div>
  );
}
