import type { ShoppingListItemView } from "./list";

export interface OfflineShoppingListState {
  readonly listId: string;
  readonly items: readonly ShoppingListItemView[];
}

export type OfflineMutation =
  | {
      readonly clientMutationId: string;
      readonly type: "add_item";
      readonly item: ShoppingListItemView;
      readonly occurredAt: string;
    }
  | {
      readonly clientMutationId: string;
      readonly type: "complete_item";
      readonly itemId: string;
      readonly recordedPriceCents: number | null;
      readonly occurredAt: string;
    }
  | {
      readonly clientMutationId: string;
      readonly type: "undo_item";
      readonly itemId: string;
      readonly occurredAt: string;
    };

export function applyOfflineMutation(
  state: OfflineShoppingListState,
  mutation: OfflineMutation,
): OfflineShoppingListState {
  if (mutation.type === "add_item") {
    const trimmedName = mutation.item.name.trim();
    if (trimmedName.length < 2 || trimmedName.length > 100) {
      return state;
    }
    const isDuplicateCatalog =
      mutation.item.itemType === "catalog" &&
      state.items.some((existing) => existing.id === mutation.item.id);
    if (isDuplicateCatalog) {
      return state;
    }
    return {
      ...state,
      items: [
        ...state.items,
        {
          ...mutation.item,
          name: trimmedName,
        },
      ],
    };
  }

  return {
    ...state,
    items: state.items.map((item) => {
      if (item.id !== mutation.itemId) return item;
      if (mutation.type === "complete_item") {
        return {
          ...item,
          status: "completed",
          recordedPriceCents: mutation.recordedPriceCents,
        };
      }
      return {
        ...item,
        status: "pending",
        recordedPriceCents: null,
      };
    }),
  };
}
