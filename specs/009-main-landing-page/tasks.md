---

description: "Ordered TDD task list for Página Inicial Institucional (009-main-landing-page)"
---

# Tasks: Página Inicial Institucional (`009-main-landing-page`)

**Input**: Design documents from `/specs/009-main-landing-page/`  
**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/landing-content.contract.md](./contracts/landing-content.contract.md), [contracts/routes-and-session.contract.md](./contracts/routes-and-session.contract.md), [quickstart.md](./quickstart.md)

**Tests**: Strict Test-Driven Development (Red-Green-Refactor) is **MANDATORY** per `.specify/memory/constitution.md` (Principle II). Write failing tests FIRST for every task group before writing production code.

**Organization**: Tasks are grouped by user story (`US1`–`US4`) so each story can be implemented and validated independently, starting with `US1` as the MVP increment.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: Which user story this task belongs to (`[US1]`, `[US2]`, `[US3]`, `[US4]`)
- Exact file paths are relative to the repository root (`/home/renan/Área de trabalho/Projetos/guiademercado`)

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Initialize the npm workspaces monorepo (`packages/*` + `apps/web`), Vercel config, Design System doc alignment, and test/lint tooling.

- [X] T001 Create monorepo workspace layout (`packages/design-tokens/`, `packages/landing-content/`, `apps/web/`) with root npm workspaces and scripts (`dev`, `build`, `lint`, `typecheck`, `format:check`, `test:unit`, `test:integration`, `test:e2e`) in `package.json` and `tsconfig.base.json`
- [X] T002 [P] Rename `docs/system-design.md` to `docs/design-system.md` to align with `.specify/memory/constitution.md` (v1.4.0)
- [X] T003 [P] Configure Vercel monorepo build settings in `vercel.json` and document public-only environment variables (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, zero SMTP) in `apps/web/.env.example`
- [X] T004 [P] Initialize pure standalone package manifests in `packages/design-tokens/package.json`, `packages/design-tokens/tsconfig.json`, `packages/landing-content/package.json`, and `packages/landing-content/tsconfig.json`
- [X] T005 [P] Initialize Next.js App Router, React, Tailwind CSS v4, `lucide-react`, `@supabase/ssr`, `@supabase/supabase-js`, Vitest, and Playwright dependencies in `apps/web/package.json`, `apps/web/next.config.ts`, `apps/web/postcss.config.mjs`, and `apps/web/tsconfig.json`
- [X] T006 [P] Configure ESLint (`next/core-web-vitals`, `@typescript-eslint`, `jsx-a11y`), Prettier, `apps/web/vitest.config.ts`, and `apps/web/playwright.config.ts` (mobile profiles `320x568`, `360x800`, `375x812` and desktop `1280x800`)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Deliver the `@guiadesupermercados/design-tokens` standalone library, Light-Mode-Only CSS/font shell, reusable `44px` UI primitives, and non-blocking Supabase SSR session boundary before any user story begins.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

### TDD Tests for Foundational Library & Session Boundary

- [X] T007 [P] Write failing unit tests for `BRAND_COLORS`, `BRAND_TYPOGRAPHY`, and `BRAND_LAYOUT` in `packages/design-tokens/tests/tokens.test.ts`
- [X] T008 [P] Write failing unit tests for `formatPriceBRL` (valid cents, thousands separators, negative/non-finite handling) in `packages/design-tokens/tests/price.test.ts`
- [X] T009 [P] Write failing unit tests for `FORBIDDEN_UI_TERMS` and `findForbiddenUiTerms` in `packages/design-tokens/tests/copy-guard.test.ts`
- [X] T015 Write failing contract tests for `getViewerSessionState()` (0 network calls without cookie or env vars, authenticated `getUser()`, `1500ms` timeout → `unavailable`, error fallback) in `apps/web/tests/contract/supabase-session.test.ts`

### Implementation for Foundational Infrastructure

- [X] T010 [P] Implement `BRAND_COLORS` (`BrandColorTokens` in `data-model.md`), `BRAND_TYPOGRAPHY`, and `BRAND_LAYOUT` (`TouchTargetTokens.minTouchTargetPx`, `RadiusTokens.radii` in `data-model.md`) in `packages/design-tokens/src/colors.ts`, `packages/design-tokens/src/typography.ts`, and `packages/design-tokens/src/layout.ts`
- [X] T011 [P] Implement `formatPriceBRL` in `packages/design-tokens/src/price.ts` and `FORBIDDEN_UI_TERMS` / `findForbiddenUiTerms` (`CopyValidationResult` in `data-model.md`) in `packages/design-tokens/src/copy-guard.ts`, exporting the public API in `packages/design-tokens/src/index.ts`
- [X] T012 [P] Configure Tailwind CSS v4 `@theme inline` tokens, `color-scheme: light`, `.preco` (`tabular-nums`), and `prefers-reduced-motion` rules in `apps/web/src/app/globals.css`
- [X] T013 [P] Configure `<html lang="pt-BR">`, `Plus_Jakarta_Sans` (`next/font/google`), and Portuguese SEO metadata in `apps/web/src/app/layout.tsx`
- [X] T014 [P] Implement reusable accessible UI primitives (`ActionLink` with `>= 44x44px` hit area, `BrandMark`, and `PlaceholderRouteView`) in `apps/web/src/components/ui/ActionLink.tsx`, `apps/web/src/components/ui/BrandMark.tsx`, and `apps/web/src/components/ui/PlaceholderRouteView.tsx`
- [X] T016 Implement non-blocking `getViewerSessionState()` (`ViewerSessionState` in `data-model.md`) with cookie pre-check, `@supabase/ssr` `createServerClient`, and `1500ms` timeout in `apps/web/src/lib/supabase/session.ts`

**Checkpoint**: Foundation ready — `@guiadesupermercados/design-tokens`, Light Mode shell, UI primitives, and Supabase session boundary pass all unit/contract tests.

---

## Phase 3: User Story 1 - Compreender o que é o Guia de Supermercados, para que serve e iniciar o uso (Priority: P1) 🎯 MVP

**Goal**: Present what Guia de Supermercados is, what problem it solves, clear entry/exploration CTAs (`Criar conta`, `Entrar`, `Explorar produtos`, `Ver inflação geral`), automatic `/` → `/listas` redirect for authenticated users, and `/sobre` institutional access (`Ir para minhas listas`).

**Independent Test**: Open `/` without auth on `320px`–`375px` and desktop; verify brand, value proposition, benefits, and working Portuguese destination stubs (HTTP `200`); verify `/` redirects authenticated sessions to `/listas` and `/sobre` displays `"Ir para minhas listas"`.

### Tests for User Story 1 (TDD First) ⚠️

- [X] T017 [P] [US1] Write failing unit tests for `resolveLandingRouteDecision`, `resolveLandingActions`, and `LANDING_CONTENT` core fields in `packages/landing-content/tests/routing.test.ts` and `packages/landing-content/tests/content.test.ts`
- [X] T018 [P] [US1] Write failing integration tests for guest vs authenticated landing page rendering and unavailable-session fallback in `apps/web/tests/integration/landing-page.test.tsx`
- [X] T019 [P] [US1] Write failing mobile-first E2E tests for US1 (above-the-fold clarity, CTA navigation, zero 404 stubs, authenticated redirect) in `apps/web/tests/e2e/landing.spec.ts`

### Implementation for User Story 1

- [X] T020 [P] [US1] Define immutable domain types (`LandingPageContent`, `SystemShowcaseScreen`, `AboutUsSection`, `ViewerSessionState`, `LandingRouteDecision`) citing `data-model.md` in `packages/landing-content/src/types.ts`
- [X] T021 [P] [US1] Implement `resolveLandingRouteDecision` (`ViewerSessionState`, `LandingRouteDecision` in `data-model.md`) and `resolveLandingActions` in `packages/landing-content/src/routing.ts`
- [X] T022 [US1] Author `LANDING_CONTENT` (`LandingPageContent.brandName`, `LandingPageContent.tagline`, `LandingPageContent.navigation`, `LandingPageContent.hero`, `LandingPageContent.howItWorks`, `LandingPageContent.finalCallout`, `LandingPageContent.footer` in `data-model.md`) in `packages/landing-content/src/content.ts` and export public API in `packages/landing-content/src/index.ts`
- [X] T023 [P] [US1] Implement `LandingHeader`, `HeroSection`, `HowItWorksSection`, `FinalCalloutSection`, and `LandingFooter` in `apps/web/src/components/landing/LandingHeader.tsx`, `apps/web/src/components/landing/HeroSection.tsx`, `apps/web/src/components/landing/HowItWorksSection.tsx`, `apps/web/src/components/landing/FinalCalloutSection.tsx`, and `apps/web/src/components/landing/LandingFooter.tsx`
- [X] T024 [US1] Compose `LandingPage` Server Component in `apps/web/src/components/landing/LandingPage.tsx` and wire `/` (`apps/web/src/app/page.tsx`) and `/sobre` (`apps/web/src/app/sobre/page.tsx`)
- [X] T025 [P] [US1] Create Portuguese destination stubs (`/entrar` Google-only placeholder, `/listas`, `/produtos`, `/inflacao`, `/perfil`) in `apps/web/src/app/entrar/page.tsx`, `apps/web/src/app/listas/page.tsx`, `apps/web/src/app/produtos/page.tsx`, `apps/web/src/app/inflacao/page.tsx`, and `apps/web/src/app/perfil/page.tsx`

**Checkpoint**: User Story 1 (MVP) is complete and independently testable end-to-end.

---

## Phase 4: User Story 2 - Explorar imagens atraentes e realistas do sistema (Priority: P1)

**Goal**: Showcase at least 4 realistic, attractive Light-Mode pt-BR system screens (+ hero preview) with `R$ 0,00` tabular prices, intrinsic `width`/`height` (`CLS = 0`), descriptive Portuguese `alt` text, and resilient fallback cards when images fail to load.

**Independent Test**: Verify >= 4 showcase screens render cleanly across `320px`–`1280px` with `CLS <= 0.1`, prices formatted as `R$ 0,00`, and blocked `/images/landing/*` requests display styled fallback cards with captions.

### Tests for User Story 2 (TDD First) ⚠️

- [X] T026 [P] [US2] Write failing unit tests for `validateLandingContent` (minimum 4 showcase screens, `R$ 0,00` price format, non-empty `imageAlt`, intrinsic dimensions, zero English terms) in `packages/landing-content/tests/validator.test.ts`
- [X] T027 [P] [US2] Write failing component integration test for `<ShowcaseImage>` `onError` fallback rendering and intrinsic dimensions in `apps/web/tests/integration/showcase-image.test.tsx`
- [X] T028 [P] [US2] Add failing E2E assertions for 4+ showcase images, `CLS <= 0.1`, and `route.abort()` fallback behavior in `apps/web/tests/e2e/landing.spec.ts`

### Implementation for User Story 2

- [X] T029 [US2] Implement `validateLandingContent` (`LandingPageContent.showcase`, `SystemShowcaseScreen.id`, `SystemShowcaseScreen.title`, `SystemShowcaseScreen.description`, `SystemShowcaseScreen.imageSrc`, `SystemShowcaseScreen.imageAlt`, `SystemShowcaseScreen.width`, `SystemShowcaseScreen.height`, `SystemShowcaseScreen.caption`, `SystemShowcaseScreen.illustrativePrices` in `data-model.md`) in `packages/landing-content/src/validator.ts`
- [X] T030 [P] [US2] Create 5 high-fidelity Light-Mode pt-BR visual assets (`hero-lista-compras.svg`, `tela-lista-categorias.svg`, `tela-leitura-cupom.svg`, `tela-inflacao-pessoal.svg`, `tela-avaliacao-mercados.svg`) in `apps/web/public/images/landing/`
- [X] T031 [US2] Implement resilient `<ShowcaseImage>` Client Component with `onError` fallback caption card and `CLS = 0` aspect framing in `apps/web/src/components/landing/ShowcaseImage.tsx`
- [X] T032 [US2] Implement `SystemShowcaseSection` in `apps/web/src/components/landing/SystemShowcaseSection.tsx`, populate `LANDING_CONTENT.showcase` (`packages/landing-content/src/content.ts`), and integrate into `apps/web/src/components/landing/LandingPage.tsx` and `apps/web/src/components/landing/HeroSection.tsx`

**Checkpoint**: User Stories 1 AND 2 both work independently with attractive system visuals and resilient fallbacks.

---

## Phase 5: User Story 3 - Conhecer a seção "Sobre nós" preparada para a história do projeto (Priority: P2)

**Goal**: Provide a dedicated, publish-ready `"Sobre nós"` section (`#sobre-nos`) backed by an isolated editorial module so the project's origin story can be written later without touching layout code or showing `"Lorem ipsum"`.

**Independent Test**: Click `"Sobre nós"` in header or footer on `/` and `/sobre`; verify `#sobre-nos` renders cleanly for 1..N paragraphs with zero `"Lorem ipsum"` and respects `prefers-reduced-motion: reduce`.

### Tests for User Story 3 (TDD First) ⚠️

- [X] T033 [P] [US3] Write failing unit tests for `ABOUT_US_CONTENT` invariants (isolated module, `anchorId === "sobre-nos"`, non-empty pt-BR paragraphs, zero `"lorem ipsum"`) in `packages/landing-content/tests/about-us.test.ts`
- [X] T034 [P] [US3] Add failing E2E assertions for `#sobre-nos` anchor navigation and `prefers-reduced-motion: reduce` scrolling in `apps/web/tests/e2e/landing.spec.ts`

### Implementation for User Story 3

- [X] T035 [US3] Create isolated `ABOUT_US_CONTENT` module (`AboutUsSection.anchorId`, `AboutUsSection.title`, `AboutUsSection.missionLead`, `AboutUsSection.originStoryTitle`, `AboutUsSection.originStoryParagraphs`, `AboutUsSection.isOriginStoryPending` in `data-model.md`) in `packages/landing-content/src/about-us.ts` and connect to `LandingPageContent.aboutUs` in `packages/landing-content/src/content.ts`
- [X] T036 [US3] Implement `AboutUsSection` component in `apps/web/src/components/landing/AboutUsSection.tsx` and integrate into `apps/web/src/components/landing/LandingPage.tsx`

**Checkpoint**: User Stories 1, 2, AND 3 all function independently.

---

## Phase 6: User Story 4 - Navegar pela página principal seguindo a identidade visual e acessibilidade (Priority: P2)

**Goal**: Verify strict adherence to Constitution v1.4.0 across all viewports (`320px`–`1280px`): Light Mode only under OS dark mode, 0 English terms in rendered UI, `>= 44x44px` touch targets, keyboard focus visibility, and WCAG 2.1 AA compliance.

**Independent Test**: Run `vitest-axe` + `@axe-core/playwright` + OS dark-mode emulation + computed `44x44px` hit-area checks + `scrollWidth <= clientWidth` + `findForbiddenUiTerms(document.body.innerText)`.

### Tests for User Story 4 (TDD First) ⚠️

- [X] T037 [P] [US4] Write failing `vitest-axe` WCAG 2.1 AA and `findForbiddenUiTerms` rendered-DOM tests in `apps/web/tests/integration/accessibility-and-copy.test.tsx`
- [X] T038 [P] [US4] Add failing E2E assertions for OS `colorScheme: "dark"` Light-Mode lock, `>= 44x44px` touch targets, zero horizontal overflow across `320px`/`360px`/`375px`/`1280px`, keyboard focus visibility, and `@axe-core/playwright` scan in `apps/web/tests/e2e/landing.spec.ts`

### Implementation for User Story 4

- [X] T039 [US4] Audit and refine focus-visible rings, semantic landmarks (`<header>`, `<nav>`, `<main>`, `<section>`, `<footer>`, single `<h1>`), `44x44px` touch targets, and Light-Mode CSS locks across `apps/web/src/app/globals.css` and `apps/web/src/components/landing/*`

**Checkpoint**: All 4 user stories are complete, accessible, and compliant with Constitution v1.4.0.

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Final static quality gates, full test suite execution, production build, and Vercel Preview visual sign-off.

- [X] T040 [P] Run static quality gates (`npm run typecheck`, `npm run lint`, `npm run format:check`) across all workspaces
- [X] T041 Run full automated test suites (`npm run test:unit`, `npm run test:integration`, `npm run test:e2e`) and production build (`npm run build`)
- [ ] T042 Validate all 7 scenarios in `specs/009-main-landing-page/quickstart.md` locally and on a Vercel Preview Deployment for visual identity approval

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: Starts immediately — blocks Foundational (Phase 2)
- **Foundational (Phase 2)**: Depends on Phase 1 — **BLOCKS all User Stories (Phases 3–6)**
- **User Story 1 (Phase 3 - P1 🎯 MVP)**: Depends on Phase 2 — delivers core landing page, session routing, and Portuguese destination stubs
- **User Story 2 (Phase 4 - P1)**: Depends on Phase 2 and integrates into `HeroSection` / `LandingPage` from US1
- **User Story 3 (Phase 5 - P2)**: Depends on Phase 2 and integrates into `LandingPage` from US1
- **User Story 4 (Phase 6 - P2)**: Depends on US1–US3 components being rendered so full-page A11y/Light-Mode/pt-BR/44px verification passes
- **Polish (Phase 7)**: Depends on Phases 3–6 completion

### Parallel Opportunities

- **Phase 1**: `T002`, `T003`, `T004`, `T005`, `T006` can run in parallel after `T001`
- **Phase 2**: `T007`, `T008`, `T009`, `T012`, `T013`, `T014` can run in parallel; `T010` and `T011` run in parallel right after their tests fail
- **Phase 3 (US1)**: `T017`, `T018`, `T019` (tests) in parallel → `T020`, `T021` in parallel → `T023`, `T025` in parallel alongside `T022` / `T024`
- **Phase 4 (US2)**: `T026`, `T027`, `T028` (tests) in parallel → `T030` (5 SVG assets) in parallel with `T029`
- **Phase 5 (US3)**: `T033`, `T034` (tests) in parallel → `T035` → `T036`
- **Phase 6 (US4)**: `T037`, `T038` (tests) in parallel → `T039`

---

## Parallel Example: User Story 1 (MVP)

```bash
# 1. Write all failing US1 tests in parallel (Red phase):
Task: T017 in packages/landing-content/tests/routing.test.ts & content.test.ts
Task: T018 in apps/web/tests/integration/landing-page.test.tsx
Task: T019 in apps/web/tests/e2e/landing.spec.ts

# 2. Build pure types, routing & landing components in parallel (Green phase):
Task: T020 in packages/landing-content/src/types.ts
Task: T021 in packages/landing-content/src/routing.ts
Task: T023 in apps/web/src/components/landing/{LandingHeader,HeroSection,HowItWorksSection,FinalCalloutSection,LandingFooter}.tsx
Task: T025 in apps/web/src/app/{entrar,listas,produtos,inflacao,perfil}/page.tsx
```

---

## Implementation Strategy

### MVP First (User Story 1 + User Story 2 Visuals)

1. Complete **Phase 1 (Setup)** and **Phase 2 (Foundational)** to establish the monorepo, `design-tokens`, Light Mode shell, and non-blocking Supabase session check.
2. Complete **Phase 3 (US1)** for the working landing page, session redirect, and non-404 Portuguese destination stubs.
3. Complete **Phase 4 (US2)** to add the 5 attractive system showcase visuals so the visual identity inspection is complete and faithful.
4. Complete **Phase 5 (US3)** (`Sobre nós`), **Phase 6 (US4)** (A11y/pt-BR/44px audit), and **Phase 7 (Polish + Vercel Preview)**.

## Notes

- Every task with `[P]` targets separate files with zero incomplete upstream dependencies.
- Never write production code before its corresponding TDD test fails (`T007`–`T009`, `T015`, `T017`–`T019`, `T026`–`T028`, `T033`–`T034`, `T037`–`T038`).
- Commit after each completed phase checkpoint to keep diffs clean and reversible.
