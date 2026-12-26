"use client";

import { useState } from "react";
import { MapPin, Navigation } from "lucide-react";
import { rankNearbySupermarkets, type RankedSupermarket } from "@guiadesupermercados/social";

export interface CheckinSelectorProps {
  readonly stores: readonly {
    readonly id: string;
    readonly name: string;
    readonly neighborhood?: string;
    readonly latitude: number | null;
    readonly longitude: number | null;
  }[];
  readonly onSelectStore: (storeId: string, source: "gps" | "search") => void;
}

export function CheckinSelector({ stores, onSelectStore }: CheckinSelectorProps) {
  const [nearby, setNearby] = useState<readonly RankedSupermarket[]>([]);
  const [likelyId, setLikelyId] = useState<string | null>(null);
  const [gpsMessage, setGpsMessage] = useState<string | null>(null);
  const [loadingGps, setLoadingGps] = useState(false);

  function handleLocate() {
    if (!navigator.geolocation) {
      setGpsMessage("Localização indisponível neste aparelho. Escolha um mercado abaixo.");
      return;
    }

    setLoadingGps(true);
    setGpsMessage(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLoadingGps(false);
        const result = rankNearbySupermarkets(
          {
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
            accuracyMeters: pos.coords.accuracy,
          },
          stores,
        );
        setNearby(result.nearby);
        setLikelyId(result.likelyHereId);
        if (result.nearby.length === 0) {
          setGpsMessage("Nenhum mercado cadastrado em até 2 km. Selecione manualmente.");
        }
      },
      () => {
        setLoadingGps(false);
        setGpsMessage("Não foi possível obter sua localização. Escolha um mercado manualmente.");
      },
      { enableHighAccuracy: true, timeout: 5000 },
    );
  }

  return (
    <section className="flex flex-col gap-3 rounded-[var(--radius-lg)] border border-border bg-surface p-4 shadow-[var(--shadow-card)]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-text">Registrar visita ao mercado</h2>
          <p className="text-xs text-text-muted">
            Escolha onde você está comprando para registrar os preços corretamente.
          </p>
        </div>

        <button
          type="button"
          onClick={handleLocate}
          disabled={loadingGps}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-[var(--radius-md)] bg-secondary px-3.5 py-2 text-xs font-semibold text-white hover:opacity-95"
        >
          <Navigation className="h-4 w-4" aria-hidden="true" />
          <span>{loadingGps ? "Buscando mercados próximos..." : "Usar localização próxima"}</span>
        </button>
      </div>

      {gpsMessage ? <p className="text-xs text-text-muted">{gpsMessage}</p> : null}

      <div className="flex flex-col gap-2">
        {(nearby.length > 0 ? nearby : stores).map((store) => {
          const isLikely = store.id === likelyId;
          const distance =
            "distanceMeters" in store ? (store as RankedSupermarket).distanceMeters : null;
          return (
            <button
              key={store.id}
              type="button"
              onClick={() => onSelectStore(store.id, distance !== null ? "gps" : "search")}
              className={`flex min-h-[48px] w-full items-center justify-between rounded-[var(--radius-md)] border px-3.5 py-2.5 text-left transition-colors ${
                isLikely
                  ? "border-secondary bg-secondary-soft"
                  : "border-border bg-bg hover:bg-surface-muted"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <MapPin className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                <div>
                  <p className="text-sm font-semibold text-text">{store.name}</p>
                  {isLikely ? (
                    <span className="text-[11px] font-semibold text-secondary">
                      Você parece estar aqui
                    </span>
                  ) : null}
                </div>
              </div>
              {distance !== null ? (
                <span className="text-xs font-medium text-text-muted">{distance} m</span>
              ) : null}
            </button>
          );
        })}
      </div>
    </section>
  );
}
