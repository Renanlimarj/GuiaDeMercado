import { describe, expect, it } from "vitest";
import {
  applyOfflineMutation,
  computeListTotals,
  groupItemsByCategory,
  resolvePricePromptState,
  validateNewListItem,
} from "../src/index";

describe("@guiadesupermercados/shopping-list", () => {
  it("groups items by category and computes estimated vs completed totals", () => {
    const items = [
      {
        id: "i1",
        itemType: "catalog" as const,
        name: "Arroz 5kg",
        category: "Mercearia",
        status: "pending" as const,
        estimatedPriceCents: 2890,
        recordedPriceCents: null,
        priceBasis: "per_item" as const,
      },
      {
        id: "i2",
        itemType: "catalog" as const,
        name: "Banana (kg)",
        category: "Hortifrúti",
        status: "completed" as const,
        estimatedPriceCents: 850,
        recordedPriceCents: 790,
        priceBasis: "per_kg" as const,
      },
    ];

    expect(Object.keys(groupItemsByCategory(items))).toEqual(["Mercearia", "Hortifrúti"]);
    expect(computeListTotals(items)).toEqual({
      pendingCount: 1,
      completedCount: 1,
      estimatedTotalCents: 3680,
      recordedTotalCents: 790,
    });
  });

  it("resolves price prompt showing community and user last prices", () => {
    expect(
      resolvePricePromptState(
        { priceCents: 2890, priceBasis: "per_item", observedAt: "2026-12-25" },
        { priceCents: 2650, priceBasis: "per_item", observedAt: "2026-12-10" },
      ),
    ).toMatchObject({
      suggestedPriceCents: 2890,
      showUserLastPrice: true,
    });
  });

  it("applies offline complete and undo mutations deterministically", () => {
    const list = {
      listId: "l1",
      items: [
        {
          id: "i1",
          itemType: "catalog" as const,
          name: "Café 500g",
          category: "Mercearia",
          status: "pending" as const,
          estimatedPriceCents: 2490,
          recordedPriceCents: null,
          priceBasis: "per_item" as const,
        },
      ],
    };

    const completed = applyOfflineMutation(list, {
      clientMutationId: "m1",
      type: "complete_item",
      itemId: "i1",
      recordedPriceCents: 2390,
      occurredAt: "2026-12-26T12:00:00Z",
    });
    expect(completed.items[0]?.status).toBe("completed");
    expect(completed.items[0]?.recordedPriceCents).toBe(2390);

    const undone = applyOfflineMutation(completed, {
      clientMutationId: "m2",
      type: "undo_item",
      itemId: "i1",
      occurredAt: "2026-12-26T12:01:00Z",
    });
    expect(undone.items[0]?.status).toBe("pending");
    expect(undone.items[0]?.recordedPriceCents).toBeNull();
  });

  it("validates and adds adhoc and catalog items without duplicating catalog items", () => {
    const invalid = validateNewListItem({ name: "A", category: "Mercearia" });
    expect(invalid.ok).toBe(false);

    const validAdhoc = validateNewListItem({
      name: "  Pão francês  ",
      category: "Padaria e Confeitaria",
      priceBasis: "per_kg",
      estimatedPriceCents: 1490,
      id: "adhoc-1",
    });
    expect(validAdhoc.ok).toBe(true);
    if (!validAdhoc.ok) return;

    const baseList = { listId: "nova", items: [] };
    const withAdhoc = applyOfflineMutation(baseList, {
      clientMutationId: "m-add-1",
      type: "add_item",
      item: validAdhoc.item,
      occurredAt: "2026-12-27T10:00:00Z",
    });
    expect(withAdhoc.items).toHaveLength(1);
    expect(withAdhoc.items[0]).toMatchObject({
      id: "adhoc-1",
      itemType: "adhoc",
      name: "Pão francês",
      category: "Padaria e Confeitaria",
      priceBasis: "per_kg",
      estimatedPriceCents: 1490,
    });

    const catalogItem = {
      id: "cat-1",
      itemType: "catalog" as const,
      name: "Leite integral 1L",
      category: "Frios e Laticínios",
      status: "pending" as const,
      estimatedPriceCents: 550,
      recordedPriceCents: null,
      priceBasis: "per_item" as const,
    };

    const withCatalog = applyOfflineMutation(withAdhoc, {
      clientMutationId: "m-add-2",
      type: "add_item",
      item: catalogItem,
      occurredAt: "2026-12-27T10:01:00Z",
    });
    expect(withCatalog.items).toHaveLength(2);

    const duplicateCatalog = applyOfflineMutation(withCatalog, {
      clientMutationId: "m-add-3",
      type: "add_item",
      item: catalogItem,
      occurredAt: "2026-12-27T10:02:00Z",
    });
    expect(duplicateCatalog.items).toHaveLength(2);
  });
});
