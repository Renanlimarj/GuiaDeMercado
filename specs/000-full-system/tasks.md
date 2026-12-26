---

description: "Ordered TDD task list across Waves 1-3 for Guia de Supermercados (000-full-system)"
---

# Tasks: Guia de Supermercados — Sistema Completo (`000-full-system`)

**Input**: Design documents from `/specs/000-full-system/`  
**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/domain-libraries.contract.md](./contracts/domain-libraries.contract.md), [contracts/app-routes-and-api.contract.md](./contracts/app-routes-and-api.contract.md), [quickstart.md](./quickstart.md)

**Tests**: Strict TDD (Red-Green-Refactor) is **MANDATORY** per `.specify/memory/constitution.md` (Principle II). Write failing unit, contract/RLS, integration, and mobile E2E tests BEFORE implementing each module.

**Base Already Delivered (`009-main-landing-page`)**: Monorepo npm workspaces, `packages/design-tokens`, `packages/landing-content`, Tailwind v4 Light Mode, `Plus Jakarta Sans`, `/`, `/sobre`, and initial destination stubs.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: Maps to delivery stories (`[US1]` Social/GPS, `[US2]` Catálogo EAN, `[US3]` Lista Offline, `[US4]` Avaliações/Pontos, `[US5]` Inflação IBGE, `[US6]` Cupom Fiscal, `[US7]` API B2B)

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Initialize Supabase CLI config, remaining `packages/*` workspace manifests, and client offline/camera dependencies.

- [X] T001 Initialize Supabase project configuration (`supabase/config.toml`) and storage bucket declarations in `supabase/config.toml`
- [X] T002 [P] Initialize pure workspace manifests (`package.json`, `tsconfig.json`) for `packages/catalog/`, `packages/social/`, `packages/shopping-list/`, `packages/ratings/`, `packages/points/`, `packages/inflation-engine/`, `packages/receipt-parser/`, and `packages/partner-api/`
- [X] T003 [P] Add `idb` (IndexedDB) and `@zxing/browser` (lazy camera fallback) to `apps/web/package.json` and update `apps/web/next.config.ts` `transpilePackages`
- [X] T004 [P] Update `apps/web/.env.example` with `SUPABASE_SECRET_KEY` (server-only) and optional `RECEIPT_AI_API_KEY` (zero SMTP variables) and root `package.json` `test:unit` script to run all `packages/*`

---

## Phase 2: Foundational (Database, RLS, Google Auth & 4-Tab Shell)

**Purpose**: Establish Postgres schema, Row-Level Security, Google-only OAuth, `/admin` guard, and the 4-tab mobile bottom navigation shell before Wave 1 stories begin.

**⚠️ CRITICAL**: No Wave 1–3 story work can begin until this phase is complete.

- [X] T005 Write SQL migration `0001_core_schema.sql` creating `profiles` (`display_name`, `handle`, `visibility`, `bio`, `locality`), `follows` (`status`), `activity_entries` (`action_type`), `supermarkets` (`uf`, `macro_region`, `curation_status`), `favorite_supermarkets`, `checkins` (`status`, `selection_source`), `supermarket_ratings` (`rating`), `products` (`ean`, `is_non_ean`, `default_price_basis`, `category`, `net_quantity`, `unit`, `packaging_type`, `status`), `shopping_lists` (`status`), `shopping_list_items` (`item_type`, `recorded_price_cents`, `price_basis`), `price_records` (`source`, `price_cents`, `promo_price_cents`, `availability`), `point_ledger` (`reason`, `points`), `receipt_scan_sessions` (`extraction_method`, `fiscal_key`, `status`, `expires_at`), `receipt_extracted_items` (`confidence`, `review_status`), `receipt_scan_quotas`, `commercial_partners` (`cnpj`, `status`), `partner_api_credentials` (`key_hash_sha256`, `scopes`, `status`), `price_ingestion_batches` (`idempotency_key`), `supermarket_rating_summaries` (`security_invoker = true`), and B-tree/GIN indexes per `data-model.md` in `supabase/migrations/0001_core_schema.sql`
- [X] T006 Write SQL migration `0002_rls_policies.sql` enabling RLS on all `public` tables using `TO authenticated` / `TO anon`, `(select auth.uid())`, `app_metadata.role = 'admin'` checks for non-EAN `products` / `supermarkets` curation / `commercial_partners`, and storage bucket policies (<= 5 MB avatars/products; <= 24 h private receipts) in `supabase/migrations/0002_rls_policies.sql`
- [X] T007 [P] Write failing contract tests for Google-only auth redirect, `/auth/callback`, and `requireAdminUser()` (`app_metadata.role === 'admin'`) in `apps/web/tests/contract/auth-and-admin.test.ts`
- [X] T008 Implement browser/server Supabase clients, `requireAuthenticatedUser()`, and `requireAdminUser()` in `apps/web/src/lib/supabase/client.ts` and `apps/web/src/lib/supabase/server.ts`
- [X] T009 Implement Google-only sign-in UI (`signInWithOAuth({ provider: "google" })`) in `apps/web/src/app/entrar/page.tsx` and OAuth callback handler in `apps/web/src/app/auth/callback/route.ts`
- [X] T010 [P] Implement mobile-first 4-tab bottom navigation (`Listas`, `Mercados`, `Buscar`, `Perfil`, >= `44x44px`, Light Mode, zero English) and `(app)` layout shell in `apps/web/src/components/app/BottomTabBar.tsx` and `apps/web/src/app/(app)/layout.tsx`

**Checkpoint**: Database schema, RLS, Google OAuth, admin guard, and 4-tab mobile shell ready.

---

## Phase 3: Wave 1 — US1 (`002` + `006`): Perfil Social, Supermercados Favoritos e Check-in GPS

**Goal**: Authenticated users manage public/private profiles (`@handle`), up to 20 favorite supermarkets, followers/activity history, and private GPS-assisted supermarket check-in (`<= 2 km` / highlight `<= 150 m`).

**Independent Test**: Sign in with Google, configure `@handle` and `Privado`/`Público`, follow users, add/remove favorites (up to 20), and select a supermarket via GPS mock or manual search without exposing private check-ins.

- [X] T011 [P] [US1] Write failing unit tests for `validateProfileInput`, `validateHandle`, `deriveMacroRegionFromUf`, `rankNearbySupermarkets`, and `canViewPrivateProfileSection` in `packages/social/tests/social.test.ts`
- [X] T012 [P] [US1] Implement pure `@guiadesupermercados/social` functions (`profiles.handle`, `profiles.visibility`, `follows.status`, `supermarkets.uf`, `supermarkets.macro_region`, `supermarkets.curation_status`, `checkins.selection_source` in `data-model.md`) in `packages/social/src/profile.ts`, `packages/social/src/supermarket.ts`, and `packages/social/src/index.ts`
- [ ] T013 [P] [US1] Write failing integration tests for profile privacy, 20-favorite cap, and GPS fallback flow in `apps/web/tests/integration/social-and-checkin.test.tsx`
- [X] T014 [US1] Implement `/perfil` and `/perfil/[handle]` (profile editor, 20 favorite supermarkets, followers/requests, activity history) in `apps/web/src/app/(app)/perfil/page.tsx` and `apps/web/src/app/(app)/perfil/[handle]/page.tsx`
- [X] T015 [US1] Implement `/mercados` and `/mercados/[id]` + GPS check-in selector (`<= 2 km`, `<= 150 m` banner, `5 s` timeout fallback, quick-create `pending_review` store) in `apps/web/src/app/(app)/mercados/page.tsx`, `apps/web/src/app/(app)/mercados/[id]/page.tsx`, and `apps/web/src/components/mercados/CheckinSelector.tsx`

---

## Phase 4: Wave 1 — US2 (`001`): Catálogo de Produtos EAN, Câmera & Curadoria Admin

**Goal**: Open read-only catalog, authenticated EAN-8/13 product registration with camera barcode reader + manual/external lookup fallback, and `/admin` management for non-EAN bulk/hortifrúti items and pending supermarkets.

**Independent Test**: Scan or type valid EAN-13 (rejecting prefix `2`), block non-admin no-EAN creation, allow admin no-EAN creation in `/admin`, and search products accent/case-insensitively in `< 1s`.

- [X] T016 [P] [US2] Write failing unit tests for `validateEan` (`EAN-8`/`EAN-13`, leading zeros, prefix `2` rejection), `validateProductInput`, and `NullExternalEanLookupAdapter` in `packages/catalog/tests/catalog.test.ts`
- [X] T017 [P] [US2] Implement pure `@guiadesupermercados/catalog` (`products.ean`, `products.is_non_ean`, `products.default_price_basis`, `products.name`, `products.category`, `products.net_quantity`, `products.unit`, `products.packaging_type`, `products.status` in `data-model.md`) in `packages/catalog/src/ean.ts`, `packages/catalog/src/product.ts`, and `packages/catalog/src/index.ts`
- [X] T018 [P] [US2] Implement lazy-loaded rear-camera EAN barcode scanner (`BarcodeDetector` + `@zxing/browser` dynamic import, immediate stream release) in `apps/web/src/components/catalog/BarcodeScannerModal.tsx`
- [X] T019 [US2] Implement `/produtos`, `/produtos/[id]`, and `/buscar` (accent-insensitive search, category filter, camera scan, create/edit EAN product) in `apps/web/src/app/produtos/page.tsx`, `apps/web/src/app/produtos/[id]/page.tsx`, and `apps/web/src/app/(app)/buscar/page.tsx`
- [X] T020 [US2] Implement `/admin` curation screens (admin-only non-EAN products + `pending_review` supermarket verification/merge) in `apps/web/src/app/admin/page.tsx`

---

## Phase 5: Wave 1 — US3 (`003`): Lista de Compras por Categorias & Modo Offline

**Goal**: Category-grouped shopping lists, recent purchase suggestions, mandatory check-in before completion, friendly tap-to-complete price prompt (item or kg price only), and IndexedDB offline resilience during `Em compra`.

**Independent Test**: Build a list, check in at a supermarket, switch browser offline, tap items to record prices/undo/edit, reconnect, and verify FIFO idempotent sync with 0% data loss.

- [X] T021 [P] [US3] Write failing unit tests for `groupItemsByCategory`, `computeListTotals`, `resolvePricePromptState`, and `applyOfflineMutation` in `packages/shopping-list/tests/shopping-list.test.ts`
- [X] T022 [P] [US3] Implement pure `@guiadesupermercados/shopping-list` (`shopping_lists.status`, `shopping_list_items.item_type`, `shopping_list_items.recorded_price_cents`, `shopping_list_items.price_basis`, `price_records.price_cents` in `data-model.md`) in `packages/shopping-list/src/list.ts`, `packages/shopping-list/src/offline-mutations.ts`, and `packages/shopping-list/src/index.ts`
- [X] T023 [P] [US3] Implement IndexedDB active-shopping store and idempotent sync queue (`client_mutation_id`) in `apps/web/src/lib/offline/shopping-store.ts` and `apps/web/tests/integration/offline-shopping.test.tsx`
- [X] T024 [US3] Implement `/listas` and `/listas/[id]` (category builder, recent suggestions, check-in gate, quick-price sheet, `"No carrinho"`, offline banner, purchase summary) in `apps/web/src/app/(app)/listas/page.tsx` and `apps/web/src/app/(app)/listas/[id]/page.tsx`

**Checkpoint (Wave 1 Complete)**: End-to-end daily grocery workflow (Google Auth → Catalog/Camera → GPS Check-in → Offline Shopping List → Price Recording) works on mobile.

---

## Phase 6: Wave 2 — US4 (`005` + `004`): Avaliação 1–5 Estrelas & Pontuação / Mais Ativos

**Goal**: Check-in-gated 1–5 star ratings (zero comments, strictly aggregated) and automated points ledger (`+10`/`+5`, 24h cooldown, 100/day BRT cap, undo reversals, privacy-respecting `"Mais ativos"` screen).

**Independent Test**: Verify rating blocked before check-in and allowed after; verify `+10`/`+5` points, 24h cooldown, 100/day cap, undo reversal, and private profile omission in `"Mais ativos"`.

- [X] T025 [P] [US4] Write failing unit tests for `@guiadesupermercados/ratings` (`validateRatingInput`, `canUserRateSupermarket`, `aggregateRatings`) and `@guiadesupermercados/points` (`evaluatePricePoints`, `computeRankingOrder`, `filterRankingByVisibility`) in `packages/ratings/tests/ratings.test.ts` and `packages/points/tests/points.test.ts`
- [X] T026 [P] [US4] Implement `@guiadesupermercados/ratings` (`supermarket_ratings.rating` in `data-model.md`) in `packages/ratings/src/index.ts` and `@guiadesupermercados/points` (`point_ledger.reason`, `point_ledger.points`, `point_ledger.reference_date_brt` in `data-model.md`) in `packages/points/src/index.ts`
- [X] T027 [US4] Integrate 1–5 star rating selector into `/mercados/[id]` (`apps/web/src/app/(app)/mercados/[id]/page.tsx`) and post-checkout card in `/listas/[id]`
- [X] T028 [US4] Implement `/ranking` (`"Mais ativos"` with Period/Scope/Supermarket filters, `"Extrato de Pontos"`, `"Como funciona a pontuação"`) in `apps/web/src/app/(app)/ranking/page.tsx`

---

## Phase 7: Wave 2 — US5 (`007`): Inflação Pessoal & Geral (Metodologia IBGE)

**Goal**: Personal and public General Inflation calculated via IBGE Jevons + 3-month carry-forward + Modified Laspeyres + multiplicative chaining, with UF/Macrorregião/Cidade/Bairro/Supermercado filters and product price history.

**Independent Test**: Verify Jevons/Laspeyres/chaining unit tests within `<= 0.01 p.p.`, general outlier filtering `[1/3, 3x]`, `"Amostra reduzida"` warning (`< 5` products or `< 3` contributors), and public read-only `/inflacao`.

- [X] T029 [P] [US5] Write failing unit tests for Jevons geometric mean, 3-month carry-forward, Modified Laspeyres weights, multiplicative chaining, outlier critique, and sample sufficiency in `packages/inflation-engine/tests/inflation-engine.test.ts`
- [X] T030 [P] [US5] Implement pure `@guiadesupermercados/inflation-engine` in `packages/inflation-engine/src/jevons.ts`, `packages/inflation-engine/src/laspeyres.ts`, and `packages/inflation-engine/src/index.ts`
- [X] T031 [US5] Implement `/inflacao` (Personal vs General tabs, period & geo/store filters, category breakdown, `"Como calculamos"`) in `apps/web/src/app/(app)/inflacao/page.tsx` and product price history section in `apps/web/src/app/produtos/[id]/page.tsx`

---

## Phase 8: Wave 2 — US6 (`008`): Cupom Fiscal (QR Code + Fallback Visão IA)

**Goal**: QR-first NFC-e scanning (RJ/SP adapters + 44-digit key) with cost-capped AI Vision fallback (1–5 photos, `3/day` & `15/month` BRT quotas), mandatory human review, list reconciliation, and LGPD PII discard.

**Independent Test**: Parse QR code first; verify AI Vision fallback enforces 3/day & 15/month quotas, strips CPF/card PII, deletes temporary Storage images on confirm/cancel, and reconciles with `003` active lists.

- [X] T032 [P] [US6] Write failing unit tests for `parseNfceQrPayload`, `evaluateQuotaAvailability`, `classifyReceiptAge`, and `stripSensitivePii` in `packages/receipt-parser/tests/receipt-parser.test.ts`
- [X] T033 [P] [US6] Implement pure `@guiadesupermercados/receipt-parser` (`receipt_scan_sessions.extraction_method`, `receipt_scan_sessions.fiscal_key`, `receipt_scan_sessions.expires_at`, `receipt_extracted_items.confidence`, `receipt_scan_quotas` in `data-model.md`) in `packages/receipt-parser/src/index.ts`
- [X] T034 [US6] Implement server-side QR portal adapters (RJ/SP pilot), AI Vision fallback handler (`30 s` timeout, PII discard, Storage cleanup), and quota enforcement in `apps/web/src/app/api/cupom/qr/route.ts` and `apps/web/src/app/api/cupom/visao/route.ts`
- [X] T035 [US6] Implement `/cupom` mobile scanner, 1–5 photo upload fallback, mandatory review & `003` reconciliation screen in `apps/web/src/app/(app)/cupom/page.tsx`

**Checkpoint (Wave 2 Complete)**: Ratings, points/ranking, IBGE inflation, and receipt scanning are live and verified.

---

## Phase 9: Wave 3 — US7 (`010`): API Comercial B2B, Gestão Admin & Docs pt-BR

**Goal**: Authenticated store-scoped B2B REST API (`/api/v1/parceiros/*`) supporting up to 1,000-item idempotent batch price/promo/availability ingestion, `/admin` partner credential management, and public `pt-BR` API docs.

**Independent Test**: Issue API key in `/admin`, ingest 1,000-item batch with partial errors and `idempotencyKey`, enforce store isolation across partners, display `"Oferta informada pela loja"` in app, and verify 0 customer PII & 0 `004` points.

- [X] T036 [P] [US7] Write failing unit & contract tests for SHA-256 key auth, store-level tenant isolation, batch limit `<= 1.000`, promo validation, and extreme-deviation alerts in `packages/partner-api/tests/partner-api.test.ts` and `apps/web/tests/contract/partner-api.test.ts`
- [X] T037 [P] [US7] Implement pure `@guiadesupermercados/partner-api` (`commercial_partners.status`, `partner_api_credentials.key_hash_sha256`, `partner_api_credentials.scopes`, `price_ingestion_batches.idempotency_key`, `price_records.promo_price_cents`, `price_records.availability` in `data-model.md`) in `packages/partner-api/src/index.ts`
- [X] T038 [US7] Implement `/api/v1/parceiros/*` Route Handlers (`produtos`, `precos/lote`, `precos`, `lotes`, `lojas/[id]/resumo`) with rate limiting and store isolation in `apps/web/src/app/api/v1/parceiros/`
- [X] T039 [US7] Implement `/admin/parceiros` credential management (create, rotate, revoke, scopes, usage metrics) in `apps/web/src/app/admin/parceiros/page.tsx` and public `pt-BR` docs in `apps/web/src/app/docs-api/page.tsx`

---

## Phase 10: Polish & Cross-Cutting Concerns

**Purpose**: Full-system security audit, static gates, mobile-first E2E suite across all 3 waves, and Vercel production readiness.

- [ ] T040 [P] Run `supabase db reset && supabase db advisors` to verify all RLS policies, `security_invoker` views, and index health
- [X] T041 [P] Run full static gates (`npm run typecheck`, `npm run lint`, `npm run format:check`) and all pure unit + integration suites (`npm run test:unit`, `npm run test:integration`)
- [X] T042 Run `npm run build` and full mobile/desktop Playwright E2E suite (`npm run test:e2e`, including offline `003` scenario, `@axe-core/playwright`, Light Mode lock, `>= 44px` hit areas, and zero English UI check) per `specs/000-full-system/quickstart.md`

---

## Dependencies & Execution Order

- **Phase 1 (Setup)** → **Phase 2 (Foundational: DB + RLS + Google Auth + 4-Tab Shell)** — blocks all waves.
- **Wave 1 (`US1` Social/GPS → `US2` Catálogo EAN → `US3` Lista Offline)**: `US1` and `US2` can run in parallel after Phase 2; `US3` integrates both.
- **Wave 2 (`US4` Avaliações/Pontos, `US5` Inflação IBGE, `US6` Cupom Fiscal)**: Depends on Wave 1 (`price_records`, `checkins`, `products`, `shopping_lists`); `US4`, `US5`, and `US6` can execute in parallel once Wave 1 is complete.
- **Wave 3 (`US7` API B2B)**: Depends on `products`, `supermarkets`, `price_records`, and `supermarket_rating_summaries` from Waves 1–2.
- **Phase 10 (Polish)**: Runs after all 3 waves complete.

---

## Implementation Strategy

### Incremental Delivery by Wave
1. **Setup + Foundational** → Database, RLS, Google Auth, 4-tab shell.
2. **Onda 1 (`US1` + `US2` + `US3`)** → MVP funcional de compras diárias (deploy e uso real imediato).
3. **Onda 2 (`US4` + `US5` + `US6`)** → Engajamento, inflação IBGE e automação via cupom fiscal.
4. **Onda 3 (`US7`)** → Monetização B2B para supermercados parceiros.
