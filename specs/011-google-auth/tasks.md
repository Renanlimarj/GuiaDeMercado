---

description: "Ordered TDD task list for Autenticação Exclusiva com Conta Google (011-google-auth)"
---

# Tasks: Autenticação Exclusiva com Conta Google (`011-google-auth`)

**Input**: Design documents from `/specs/011-google-auth/`  
**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/auth-flow.contract.md](./contracts/auth-flow.contract.md), [quickstart.md](./quickstart.md)

**Tests**: Strict TDD (Red-Green-Refactor) is **MANDATORY** per `.specify/memory/constitution.md` (Principle II). Write failing tests FIRST before implementing each module.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Maps to user stories (`[US1]`, `[US2]`, `[US3]`, `[US4]`)

---

## Phase 1: Setup & Database Trigger

**Purpose**: Create the idempotent Postgres trigger migration that guarantees every first-time Google user receives a valid `public.profiles` row.

- [X] T001 Write SQL migration `supabase/migrations/0003_google_auth_profile_trigger.sql` implementing `public.handle_new_auth_user()` (`SECURITY DEFINER`, `SET search_path = ''`, unique lowercase `handle` generation + backfill per `data-model.md`) and apply it to the Supabase project

---

## Phase 2: User Story 1 - Entrar ou criar conta rapidamente com o Google (Priority: P1) 🎯 MVP

**Goal**: Provide pure Google profile normalization, secure OAuth code exchange in `/auth/callback`, automatic `public.profiles` provisioning, and authenticated redirect to `/listas`.

**Independent Test**: Run unit tests for `buildInitialProfileFromGoogle` + `sanitizeAuthRedirectPath`; verify `/auth/callback` exchanges `code` and redirects only to internal paths.

- [X] T002 [P] [US1] Write failing unit tests for `buildInitialProfileFromGoogle` (`InitialGoogleProfileInput`, `NormalizedProfileSeed` in `data-model.md`) and `sanitizeAuthRedirectPath` (`AuthRedirectTarget` in `data-model.md`) in `packages/social/tests/auth.test.ts`
- [X] T003 [P] [US1] Implement `buildInitialProfileFromGoogle` and `sanitizeAuthRedirectPath` in `packages/social/src/auth.ts` and export them in `packages/social/src/index.ts`
- [X] T004 [US1] Update `apps/web/src/lib/supabase/auth-helpers.ts` to reuse `sanitizeAuthRedirectPath` and update `apps/web/src/app/auth/callback/route.ts` to handle `exchangeCodeForSession` failures cleanly

---

## Phase 3: User Story 2 - Proteger áreas privadas, preservar destino e encerrar sessão (Priority: P1)

**Goal**: Protect private routes via Next.js SSR middleware (preserving `next`), redirect authenticated users from `/entrar` to `/listas`, and provide a `"Sair"` action in `/perfil`.

**Independent Test**: Test middleware route classification (`isProtectedAppPath`) + sign-out button rendering and session termination.

- [X] T005 [P] [US2] Write failing contract tests for route protection (`isProtectedAppPath`, unauthenticated redirect to `/entrar?next=...`, authenticated `/entrar` redirect to `/listas`) in `apps/web/tests/contract/auth-middleware.test.ts`
- [X] T006 [US2] Implement `apps/web/src/middleware.ts` with `@supabase/ssr` session refresh, protected-route gating (no-op when Supabase env is unconfigured), and authenticated `/entrar` redirect
- [X] T007 [P] [US2] Write failing integration test for `<SignOutButton />` (`"Sair"`, `>= 44px`, calls `signOut()`) in `apps/web/tests/integration/sign-out-button.test.tsx`
- [X] T008 [US2] Implement `<SignOutButton />` in `apps/web/src/components/auth/SignOutButton.tsx` and integrate it into `apps/web/src/app/(app)/perfil/page.tsx`

---

## Phase 4: User Story 3 & User Story 4 - Erros amigáveis em pt-BR, Modo Claro & Acessibilidade (Priority: P2)

**Goal**: Handle OAuth cancellations/errors with friendly Portuguese messages, preserve `next` on `/entrar`, and ensure WCAG 2.1 AA, Light Mode, zero English, and `>= 44x44px` hit areas.

**Independent Test**: Render `/entrar?erro=cancelado` and `/entrar?erro=falha`, run `vitest-axe`, `findForbiddenUiTerms`, and Playwright mobile E2E checks.

- [X] T009 [P] [US3] Write failing unit tests for `mapGoogleAuthErrorToPtBr` (`GoogleAuthErrorKind` in `data-model.md`) in `packages/social/tests/auth.test.ts`
- [X] T010 [P] [US3] Implement `mapGoogleAuthErrorToPtBr` in `packages/social/src/auth.ts`
- [X] T011 [P] [US4] Write failing integration tests for `/entrar` (Google button, `?erro=` banners, `next` forwarding, `vitest-axe`, zero English) in `apps/web/tests/integration/entrar-page.test.tsx`
- [X] T012 [US3] Update `apps/web/src/app/entrar/page.tsx` to read `?erro=` and `?next=` (`useSearchParams` wrapped in `<Suspense>`), display friendly Portuguese alerts, and forward `next` to `/auth/callback`
- [X] T013 [P] [US4] Add Playwright E2E scenarios for `/entrar` (`?erro=cancelado`, Light Mode, `>= 44x44px`, zero English, `@axe-core/playwright`) in `apps/web/tests/e2e/auth.spec.ts`

---

## Phase 5: Polish & Deployment Verification

**Purpose**: Verify full quality gates, build, E2E suite, and push to GitHub/Vercel.

- [X] T014 Run `npm run format:check`, `npm run typecheck`, `npm run lint`, `npm run test:unit`, `npm run test:integration`, `npm run build`, and `npm run test:e2e`, then commit and push to `origin/main`

---

## Dependencies & Execution Order

- **Phase 1 (`T001`)** can run immediately (and apply via Supabase MCP).
- **Phase 2 (`T002`–`T004`)** depends on `packages/social` existing (already present).
- **Phase 3 (`T005`–`T008`)** and **Phase 4 (`T009`–`T013`)** depend on `T003` (`sanitizeAuthRedirectPath` / `mapGoogleAuthErrorToPtBr`).
- **Phase 5 (`T014`)** runs after all tasks pass.
