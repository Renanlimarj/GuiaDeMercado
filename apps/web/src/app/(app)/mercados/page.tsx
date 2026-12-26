import Link from "next/link";
import { MapPin, Star } from "lucide-react";

const SAMPLE_MARKETS = [
  { id: "s1", name: "Mercado Bom Preço", locality: "Centro • RJ", avg: "4,8", count: 42 },
  { id: "s2", name: "Supermercado Central", locality: "Tijuca • RJ", avg: "4,3", count: 27 },
] as const;

export default function MercadosPage() {
  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-text">Supermercados</h1>
        <p className="text-xs text-text-muted">
          Consulte avaliações da comunidade (1 a 5 estrelas) e compare preços por loja.
        </p>
      </div>

      <div className="flex flex-col gap-3">
        {SAMPLE_MARKETS.map((market) => (
          <Link
            key={market.id}
            href={`/mercados/${market.id}`}
            className="flex min-h-[56px] items-center justify-between rounded-[var(--radius-lg)] border border-border bg-surface p-4 shadow-[var(--shadow-card)] hover:bg-surface-muted/40"
          >
            <div className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className="flex h-10 w-10 items-center justify-center rounded-[var(--radius-md)] bg-secondary-soft text-secondary"
              >
                <MapPin className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-semibold text-text">{market.name}</p>
                <p className="text-xs text-text-muted">{market.locality}</p>
              </div>
            </div>
            <div className="flex items-center gap-1 text-sm font-bold text-text">
              <Star className="h-4 w-4 fill-accent text-accent" aria-hidden="true" />
              <span>{market.avg}</span>
              <span className="text-xs font-normal text-text-muted">({market.count})</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
