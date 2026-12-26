import { Trophy } from "lucide-react";

const SAMPLE_LEADERS = [
  { position: 1, name: "Mariana Costa", points: 340, prices: 48 },
  { position: 2, name: "Carlos Eduardo", points: 295, prices: 41 },
  { position: 3, name: "Fernanda Lima", points: 240, prices: 34 },
] as const;

export default function MaisAtivosPage() {
  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-text">Mais ativos neste mês</h1>
        <p className="text-xs text-text-muted">
          +10 pontos no primeiro preço de um item no mercado e +5 pontos ao atualizar ou confirmar
          (limite de 100 pontos por dia).
        </p>
      </div>

      <div className="flex flex-col gap-3">
        {SAMPLE_LEADERS.map((entry) => (
          <div
            key={entry.position}
            className="flex items-center justify-between rounded-[var(--radius-lg)] border border-border bg-surface p-4 shadow-[var(--shadow-card)]"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-md)] bg-accent-soft text-sm font-bold text-accent">
                {entry.position}º
              </span>
              <div>
                <p className="text-sm font-semibold text-text">{entry.name}</p>
                <p className="text-xs text-text-muted">{entry.prices} preços registrados</p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 text-sm font-bold text-secondary">
              <Trophy className="h-4 w-4" aria-hidden="true" />
              <span>{entry.points} pts</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
