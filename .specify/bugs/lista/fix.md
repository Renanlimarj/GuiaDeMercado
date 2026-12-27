# Bug Fix: Opção para adicionar novos itens na criação e edição de lista de compras

- **Slug**: lista
- **Fixed**: 2026-12-27T09:54:15-03:00
- **Assessment**: ./assessment.md
- **Status**: applied

## Summary

Adicionada a mutação `add_item` e validação de novos itens em `@guiadesupermercados/shopping-list`, atualizado o botão `"Nova lista"` para abrir uma lista vazia em `/listas/nova`, e implementado o formulário `"Adicionar item"` em `/listas/[id]` com persistência local via IndexedDB (`shopping-store.ts`).

## Changes

| File | Change | Notes |
|------|--------|-------|
| `packages/shopping-list/src/list.ts` | modified | Adicionada função `validateNewListItem` e tipo `NewListItemInput` |
| `packages/shopping-list/src/offline-mutations.ts` | modified | Adicionada mutação `add_item` em `OfflineMutation` e `applyOfflineMutation` com prevenção de duplicidade de itens de catálogo |
| `packages/shopping-list/src/index.ts` | modified | Exportados `validateNewListItem` e `NewListItemInput` |
| `packages/shopping-list/tests/shopping-list.test.ts` | added test | Novo teste cobrindo validação e adição de itens avulsos e de catálogo |
| `apps/web/src/app/(app)/listas/page.tsx` | modified | Link `"Nova lista"` alterado de `/listas/semana` para `/listas/nova` |
| `apps/web/src/app/(app)/listas/[id]/page.tsx` | modified | Adicionado formulário `"Adicionar item"` (nome, categoria, tipo de preço, preço estimado opcional), estado vazio para listas novas e persistência em IndexedDB |
| `apps/web/tests/e2e/app-flows.spec.ts` | modified | Atualizado fluxo de compra ativa para abrir `"Compras da semana"` e adicionado teste E2E para criação de nova lista e adição de item |

## Diff Highlights (optional)

```ts
// packages/shopping-list/src/offline-mutations.ts
export type OfflineMutation =
  | {
      readonly clientMutationId: string;
      readonly type: "add_item";
      readonly item: ShoppingListItemView;
      readonly occurredAt: string;
    }
  | ...
```

## Tests Added or Updated

- `packages/shopping-list/tests/shopping-list.test.ts::validates and adds adhoc and catalog items without duplicating catalog items` — garante validação de nome (2–100 chars), adição de item avulso/catálogo e bloqueio de duplicidade de item de catálogo.
- `apps/web/tests/e2e/app-flows.spec.ts::permite criar nova lista e adicionar novos itens por categoria` — valida o fluxo de clicar em `"Nova lista"`, preencher o formulário de novo item e visualizar o item agrupado na categoria escolhida.

## Local Verification

- Commands run: `npm --workspace=packages/shopping-list run test && npm --workspace=apps/web run typecheck && npm --workspace=apps/web run lint` → exited with code 0 (4/4 unit tests passed, typecheck and eslint passed without errors).
- Manual checks: E2E Playwright (`app-flows.spec.ts`) ainda não executado nesta etapa; será validado em `/speckit-bug-test slug=lista`.

## Deviations from Assessment

- Nenhuma alteração estrutural fora do escopo proposto; a persistência foi conectada ao IndexedDB local (`shopping-store.ts`) enquanto a integração com tabelas remotas do Supabase permanece como evolução futura.

## Follow-ups

- Executar `/speckit-bug-test slug=lista` para validar o fluxo E2E completo no navegador.
- Futuramente integrar busca de produtos do catálogo global e leitura de EAN diretamente no painel de adição de itens da lista, além de sincronização com `shopping_lists` / `shopping_list_items` no Supabase.
