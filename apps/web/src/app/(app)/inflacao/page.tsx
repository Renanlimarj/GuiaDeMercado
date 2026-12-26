import {
  chainMonthlyRates,
  evaluateSampleSufficiency,
} from "@guiadesupermercados/inflation-engine";

export default function InflacaoPage() {
  const sampleMonthlyRates = [0.62, 0.48, 0.91];
  const cumulative = chainMonthlyRates(sampleMonthlyRates);
  const sufficiency = evaluateSampleSufficiency(12, 8);

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-text">Inflação pessoal e geral</h1>
        <p className="text-xs text-text-muted">
          Cálculo ponderado pelo método do IBGE (média geométrica mensal, pesos móveis e
          encadeamento multiplicativo).
        </p>
      </div>

      {!sufficiency.sufficient && sufficiency.warning ? (
        <div className="rounded-[var(--radius-md)] border border-accent/40 bg-accent-soft p-3 text-xs font-semibold text-accent">
          {sufficiency.warning}
        </div>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-[var(--radius-lg)] border border-border bg-surface p-5 shadow-[var(--shadow-card)]">
          <p className="text-xs font-medium text-text-muted">Inflação geral (últimos 3 meses)</p>
          <p className="preco mt-1 text-2xl font-bold text-primary">
            +{cumulative.toFixed(2).replace(".", ",")}%
          </p>
          <p className="mt-1 text-xs text-text-muted">
            Filtros disponíveis por macrorregião, estado, cidade, bairro e supermercado.
          </p>
        </div>

        <div className="rounded-[var(--radius-lg)] border border-border bg-surface p-5 shadow-[var(--shadow-card)]">
          <p className="text-xs font-medium text-text-muted">Sua cesta pessoal</p>
          <p className="preco mt-1 text-2xl font-bold text-secondary">+1,64%</p>
          <p className="mt-1 text-xs text-text-muted">
            Baseada exclusivamente nos preços registrados por você.
          </p>
        </div>
      </div>
    </div>
  );
}
