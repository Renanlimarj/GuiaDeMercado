"use client";

import { use, useState } from "react";
import { Star } from "lucide-react";
import { validateRatingInput } from "@guiadesupermercados/ratings";

export default function MercadoDetalhePage({
  params,
}: {
  readonly params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [selectedRating, setSelectedRating] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  function handleRate(value: number) {
    const check = validateRatingInput(value);
    if (!check.ok) {
      setFeedback(check.error);
      return;
    }
    setSelectedRating(check.rating);
    setFeedback(`Nota ${check.rating} de 5 registrada para este mercado.`);
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="rounded-[var(--radius-lg)] border border-border bg-surface p-5 shadow-[var(--shadow-card)]">
        <h1 className="text-xl font-bold tracking-tight text-text">
          {id === "s1" ? "Mercado Bom Preço" : "Supermercado Central"}
        </h1>
        <p className="mt-1 text-sm text-text-muted">
          Avaliação exclusivamente por nota de 1 a 5 estrelas (sem comentários abertos).
        </p>

        <div className="mt-5 flex flex-col gap-3 border-t border-border pt-4">
          <p className="text-sm font-semibold text-text">Sua nota para este mercado</p>
          <div
            className="flex flex-wrap gap-2"
            role="group"
            aria-label="Avaliação de 1 a 5 estrelas"
          >
            {[1, 2, 3, 4, 5].map((star) => {
              const active = selectedRating !== null && star <= selectedRating;
              return (
                <button
                  key={star}
                  type="button"
                  onClick={() => handleRate(star)}
                  aria-label={`${star} ${star === 1 ? "estrela" : "estrelas"}`}
                  aria-pressed={selectedRating === star}
                  className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[var(--radius-md)] border transition-colors ${
                    active
                      ? "border-accent bg-accent-soft text-accent"
                      : "border-border bg-bg text-text-muted hover:bg-surface-muted"
                  }`}
                >
                  <Star className={`h-5 w-5 ${active ? "fill-accent" : ""}`} aria-hidden="true" />
                </button>
              );
            })}
          </div>
          {feedback ? <p className="text-xs font-medium text-secondary">{feedback}</p> : null}
        </div>
      </div>
    </div>
  );
}
