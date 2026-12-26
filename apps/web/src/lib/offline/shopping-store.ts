import { openDB, type IDBPDatabase } from "idb";
import type { OfflineMutation, OfflineShoppingListState } from "@guiadesupermercados/shopping-list";

interface ShoppingDbSchema {
  active_lists: {
    key: string;
    value: OfflineShoppingListState;
  };
  mutation_queue: {
    key: string;
    value: OfflineMutation & { readonly listId: string };
  };
}

const DB_NAME = "guiadesupermercados-offline";
const DB_VERSION = 1;

async function getDb(): Promise<IDBPDatabase<ShoppingDbSchema>> {
  return openDB<ShoppingDbSchema>(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains("active_lists")) {
        db.createObjectStore("active_lists", { keyPath: "listId" });
      }
      if (!db.objectStoreNames.contains("mutation_queue")) {
        db.createObjectStore("mutation_queue", { keyPath: "clientMutationId" });
      }
    },
  });
}

export async function saveActiveListOffline(state: OfflineShoppingListState): Promise<void> {
  const db = await getDb();
  await db.put("active_lists", state);
}

export async function loadActiveListOffline(
  listId: string,
): Promise<OfflineShoppingListState | undefined> {
  const db = await getDb();
  return db.get("active_lists", listId);
}

export async function enqueueOfflineMutation(
  listId: string,
  mutation: OfflineMutation,
): Promise<void> {
  const db = await getDb();
  await db.put("mutation_queue", { ...mutation, listId });
}

export async function listQueuedMutations(): Promise<
  readonly (OfflineMutation & { readonly listId: string })[]
> {
  const db = await getDb();
  return db.getAll("mutation_queue");
}

export async function removeQueuedMutation(clientMutationId: string): Promise<void> {
  const db = await getDb();
  await db.delete("mutation_queue", clientMutationId);
}
