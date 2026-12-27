# Bug Assessment: Falta de opção para adicionar novos itens na criação/edição de lista de compras

- **Slug**: lista
- **Created**: 2026-12-27T09:51:38-03:00
- **Source**: pasted text
- **Verdict**: valid
- **Severity**: high

## Report (verbatim or summarized)

> Na lista criação de uma lista de compras, não tenho a opção de adicionar novos itens

## Symptom

Ao acessar a tela de listas (`/listas`) e clicar em "Nova lista" (ou abrir uma lista em `/listas/[id]`), o usuário é direcionado para uma lista com 3 itens fixos pré-preenchidos e não possui nenhum campo, botão ou fluxo para adicionar novos itens (nem produtos do catálogo, nem itens avulsos). Além disso, o botão "Nova lista" apenas navega para `/listas/semana` em vez de iniciar uma nova lista vazia ou personalizável.

## Reproduction

1. Acessar `/listas` (`apps/web/src/app/(app)/listas/page.tsx`).
2. Clicar no botão/link `"Nova lista"`, que aponta fixamente para `/listas/semana`.
3. Na página de detalhe `/listas/semana` (`apps/web/src/app/(app)/listas/[id]/page.tsx`), observar os 3 itens estáticos (`Banana prata (kg)`, `Azeite extravirgem 500ml`, `Café torrado 500g`).
4. Tentar adicionar um novo item à lista — não há botão, formulário, busca de catálogo ou entrada de item avulso disponível na interface.

## Suspected Code Paths

- `apps/web/src/app/(app)/listas/page.tsx:20-26` — O botão `"Nova lista"` é um `<Link href="/listas/semana">` fixo, sem criação de nova lista.
- `apps/web/src/app/(app)/listas/[id]/page.tsx:14-48` — `INITIAL_STATE` define 3 itens estáticos em memória (`useState`), e o componente renderiza apenas `CheckinSelector` e os itens existentes com ações de concluir (`complete_item`) e desfazer (`undo_item`), sem qualquer UI ou handler para adicionar itens.
- `packages/shopping-list/src/offline-mutations.ts:8-21` — O tipo `OfflineMutation` e `applyOfflineMutation` suportam apenas `"complete_item"` e `"undo_item"`, não havendo mutação para adicionar (ou remover) itens.
- `packages/shopping-list/src/list.ts:1-72` — Define `ShoppingListItemView` (com suporte a `itemType: "catalog" | "adhoc"`), `groupItemsByCategory` e `computeListTotals`, mas não possui funções de adição/validação de itens.
- `supabase/migrations/0001_core_schema.sql:199-231` — O schema do banco (`shopping_lists` e `shopping_list_items`) já prevê `item_type IN ('catalog', 'adhoc')`, `product_id`, `adhoc_name`, `category`, `planned_qty` e `note`, confirmando que o modelo de dados suporta adição de itens, mas a camada de aplicação/UI não foi implementada.

## Root Cause Hypothesis

A funcionalidade de listas de compras foi implementada apenas como um protótipo parcial focado no fluxo de check-in e marcação de itens durante a compra (`complete_item` / `undo_item`), deixando de fora a etapa de criação de nova lista e adição de itens (User Story 1 / FR-001 e FR-003 de `specs/003-shopping-list/spec.md`). Confidence: high.

## Proposed Remediation

**Preferred**:
1. Em `packages/shopping-list/src/offline-mutations.ts` (e `src/list.ts`), adicionar suporte à mutação `add_item` (para itens `adhoc` com nome, categoria e `priceBasis`, e itens `catalog` com prevenção de duplicidade) em `OfflineMutation` e `applyOfflineMutation`.
2. Em `apps/web/src/app/(app)/listas/[id]/page.tsx`, implementar uma seção/formulário de **"Adicionar item"** (com alvos de toque >= 44px, seleção de categoria via `PRODUCT_CATEGORIES` de `@guiadesupermercados/catalog`, suporte a item avulso e/ou busca de catálogo e escolha de base de preço `por item` / `por kg`), permitindo adicionar itens tanto na montagem quanto durante a compra.
3. Em `apps/web/src/app/(app)/listas/page.tsx`, fazer com que `"Nova lista"` crie/abra uma nova lista (por exemplo, via modal/formulário rápido de título ou rota de nova lista com estado inicial vazio/persistido em `shopping-store.ts`), mantendo as listas de exemplo acessíveis pelos cards.

**Alternatives** (optional):
- Adicionar apenas um formulário local em `apps/web/src/app/(app)/listas/[id]/page.tsx` usando `setListState` diretamente, sem estender `OfflineMutation`. Trade-off: mais rápido, porém não integra com a fila offline (`shopping-store.ts`).

**Files likely to change**:
- `packages/shopping-list/src/offline-mutations.ts`
- `packages/shopping-list/src/list.ts`
- `packages/shopping-list/tests/shopping-list.test.ts`
- `apps/web/src/app/(app)/listas/page.tsx`
- `apps/web/src/app/(app)/listas/[id]/page.tsx`
- `apps/web/tests/e2e/app-flows.spec.ts`

**Tests to add or update**:
- Testes unitários em `packages/shopping-list/tests/shopping-list.test.ts` cobrindo `add_item` (item avulso, item de catálogo e prevenção de duplicidade).
- Teste E2E em `apps/web/tests/e2e/app-flows.spec.ts` validando a criação de lista e a adição de um novo item agrupado por categoria.

## Risks & Considerations

- **Quebra de teste E2E existente**: `apps/web/tests/e2e/app-flows.spec.ts:15` clica em `"Nova lista"` e espera encontrar imediatamente `"Registrar visita ao mercado"` e `"Azeite extravirgem 500ml"`. Se `"Nova lista"` passar a abrir uma lista vazia, esse teste E2E precisará ser atualizado (ou usar o card `"Compras da semana"` para o fluxo de compra ativa).
- **Persistência**: `ListaDetalhePage` atualmente usa apenas `useState` em memória sem persistir em IndexedDB (`apps/web/src/lib/offline/shopping-store.ts`) nem no Supabase; itens adicionados serão perdidos ao recarregar a página até que a persistência seja conectada.
- **Acessibilidade e responsividade**: Novos controles devem respeitar alvos mínimos de 44x44px e largura mínima de 320px sem rolagem horizontal (FR-016).

## Open Questions

- [NEEDS CLARIFICATION: Na v1 da correção, o botão "Nova lista" deve criar uma lista vazia persistida localmente (IndexedDB) ou já integrar com as tabelas `shopping_lists` / `shopping_list_items` do Supabase?]
- [NEEDS CLARIFICATION: A adição de itens deve contemplar apenas itens avulsos (nome + categoria) neste momento ou também busca no catálogo de produtos e leitura de código de barras (EAN)?]
