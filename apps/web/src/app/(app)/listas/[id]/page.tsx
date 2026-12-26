"use client";

import { use, useState } from "react";
import { Check, Undo2, WifiOff } from "lucide-react";
import { formatPriceBRL } from "@guiadesupermercados/design-tokens";
import {
  applyOfflineMutation,
  computeListTotals,
  groupItemsByCategory,
  type OfflineShoppingListState,
} from "@guiadesupermercados/shopping-list";
import { CheckinSelector } from "@/components/mercados/CheckinSelector";

const INITIAL_STATE: OfflineShoppingListState = {
  listId: "semana",
  items: [
    {
      id: "i1",
      itemType: "catalog",
      name: "Banana prata (kg)",
      category: "Hortifrúti",
      status: "pending",
      estimatedPriceCents: 850,
      recordedPriceCents: null,
      priceBasis: "per_kg",
    },
    {
      id: "i2",
      itemType: "catalog",
      name: "Azeite extravirgem 500ml",
      category: "Mercearia",
      status: "pending",
      estimatedPriceCents: 3490,
      recordedPriceCents: null,
      priceBasis: "per_item",
    },
    {
      id: "i3",
      itemType: "catalog",
      name: "Café torrado 500g",
      category: "Mercearia",
      status: "pending",
      estimatedPriceCents: 2490,
      recordedPriceCents: null,
      priceBasis: "per_item",
    },
  ],
};

const STORES = [
  { id: "s1", name: "Mercado Bom Preço", latitude: -22.9068, longitude: -43.1729 },
  { id: "s2", name: "Supermercado Central", latitude: -22.912, longitude: -43.178 },
];

export default function ListaDetalhePage({ params }: { readonly params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [listState, setListState] = useState<OfflineShoppingListState>({
    ...INITIAL_STATE,
    listId: id,
  });
  const [activeStoreId, setActiveStoreId] = useState<string | null>(null);
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [priceInput, setPriceInput] = useState("24,90");

  const totals = computeListTotals(listState.items);
  const grouped = groupItemsByCategory(listState.items);
  const estimatedFormatted = formatPriceBRL(totals.estimatedTotalCents);

  function handleConfirmItem(itemId: string, cents: number | null) {
    setListState((prev) =>
      applyOfflineMutation(prev, {
        clientMutationId: `${itemId}-${Date.now()}`,
        type: "complete_item",
        itemId,
        recordedPriceCents: cents,
        occurredAt: new Date().toISOString(),
      }),
    );
    setEditingItemId(null);
  }

  function handleUndoItem(itemId: string) {
    setListState((prev) =>
      applyOfflineMutation(prev, {
        clientMutationId: `undo-${itemId}-${Date.now()}`,
        type: "undo_item",
        itemId,
        occurredAt: new Date().toISOString(),
      }),
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="rounded-[var(--radius-lg)] border border-border bg-surface p-4 shadow-[var(--shadow-card)]">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-xs font-medium text-text-muted">Total estimado</p>
            <p className="preco text-2xl font-bold text-text">
              {estimatedFormatted.ok ? estimatedFormatted.value : "R$ 0,00"}
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] bg-secondary-soft px-2.5 py-1 text-xs font-semibold text-secondary">
            <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
            Pronta para uso sem sinal
          </span>
        </div>
      </div>

      {!activeStoreId ? (
        <CheckinSelector stores={STORES} onSelectStore={(storeId) => setActiveStoreId(storeId)} />
      ) : (
        <div className="flex items-center justify-between rounded-[var(--radius-md)] border border-secondary bg-secondary-soft px-4 py-2.5 text-xs font-semibold text-secondary">
          <span>
            Mercado atual: {STORES.find((s) => s.id === activeStoreId)?.name ?? "Selecionado"}
          </span>
          <button
            type="button"
            onClick={() => setActiveStoreId(null)}
            className="min-h-[44px] px-2 underline"
          >
            Trocar mercado
          </button>
        </div>
      )}

      {Object.entries(grouped).map(([category, items]) => (
        <section key={category} className="flex flex-col gap-2">
          <h2 className="text-[15px] font-semibold text-text-muted">{category}</h2>
          {items.map((item) => {
            const displayPrice = formatPriceBRL(
              item.recordedPriceCents ?? item.estimatedPriceCents ?? 0,
            );
            const isCompleted = item.status === "completed";
            return (
              <div
                key={item.id}
                className={`rounded-[var(--radius-lg)] border p-3.5 ${
                  isCompleted
                    ? "border-border bg-surface-muted"
                    : "border-border bg-surface shadow-[var(--shadow-card)]"
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <button
                    type="button"
                    disabled={!activeStoreId}
                    onClick={() => {
                      if (isCompleted) {
                        handleUndoItem(item.id);
                      } else {
                        setEditingItemId(item.id);
                        setPriceInput(
                          ((item.estimatedPriceCents ?? 0) / 100).toFixed(2).replace(".", ","),
                        );
                      }
                    }}
                    className="flex min-h-[44px] flex-1 items-center gap-3 text-left disabled:opacity-60"
                  >
                    <span
                      aria-hidden="true"
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border ${
                        isCompleted
                          ? "border-secondary bg-secondary text-white"
                          : "border-border-strong bg-bg"
                      }`}
                    >
                      {isCompleted ? <Check className="h-4 w-4" /> : null}
                    </span>
                    <div>
                      <p
                        className={`text-sm font-medium ${
                          isCompleted ? "text-text-subtle line-through" : "text-text"
                        }`}
                      >
                        {item.name}
                      </p>
                      <p className="text-xs text-text-muted">
                        {item.priceBasis === "per_kg" ? "Preço por quilo" : "Preço do item"}
                      </p>
                    </div>
                  </button>

                  <div className="flex items-center gap-2">
                    <span className="preco text-[15px] font-bold text-text">
                      {displayPrice.ok ? displayPrice.value : "—"}
                    </span>
                    {isCompleted ? (
                      <button
                        type="button"
                        onClick={() => handleUndoItem(item.id)}
                        aria-label={`Desfazer ${item.name}`}
                        className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[var(--radius-md)] text-text-muted hover:bg-surface"
                      >
                        <Undo2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    ) : null}
                  </div>
                </div>

                {editingItemId === item.id ? (
                  <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-border pt-3">
                    <input
                      type="text"
                      inputMode="decimal"
                      aria-label={`Valor de ${item.name}`}
                      value={priceInput}
                      onChange={(e) => setPriceInput(e.target.value)}
                      className="min-h-[44px] w-32 rounded-[var(--radius-md)] border border-border-strong bg-surface px-3 text-sm preco text-text"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const parsed = Math.round(Number(priceInput.replace(",", ".")) * 100);
                        handleConfirmItem(
                          item.id,
                          Number.isFinite(parsed) && parsed > 0 ? parsed : null,
                        );
                      }}
                      className="inline-flex min-h-[44px] items-center rounded-[var(--radius-md)] bg-primary px-4 text-xs font-semibold text-white hover:bg-primary-hover"
                    >
                      Confirmar preço
                    </button>
                    <button
                      type="button"
                      onClick={() => handleConfirmItem(item.id, null)}
                      className="inline-flex min-h-[44px] items-center rounded-[var(--radius-md)] border border-border-strong px-3 text-xs font-semibold text-text-muted hover:bg-surface-muted"
                    >
                      Concluir sem preço
                    </button>
                  </div>
                ) : null}
              </div>
            );
          })}
        </section>
      ))}
    </div>
  );
}
