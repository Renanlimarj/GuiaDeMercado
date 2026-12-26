# Phase 0 Research: Página Inicial Institucional (`009-main-landing-page`)

**Date**: 2026-12-26  
**Feature**: [spec.md](./spec.md)  
**Target Stack**: Next.js (App Router) + TypeScript + Tailwind CSS v4 + Supabase + Vercel

## 1. Monorepo & Library-First Workspace Layout

- **Decision**: Use **npm workspaces** (`apps/web` for the Next.js App Router shell and `packages/*` for standalone pure-functional domain libraries, starting with `packages/design-tokens` and `packages/landing-content`).
- **Rationale**:
  - Satisfies Constitution Principle I (*Library-First Architecture*) and Principle III (*Functional Programming Patterns*) from day one so every subsequent feature (`001`–`008`, `010`) plugs into the same workspace pattern without refactoring.
  - Local environment has `node v26.15.1` and `npm 11.21.3` installed (no global `pnpm` required), and Vercel natively supports npm workspaces with zero extra tooling friction.
  - Keeps `packages/design-tokens` and `packages/landing-content` 100% framework-agnostic (zero imports of Next.js, React, DOM, or Supabase) so unit tests execute in milliseconds in isolation.
- **Alternatives considered**:
  - *Single flat `src/` Next.js app*: Rejected because it blurs the boundary between pure standalone libraries and UI/framework code, violating the Library-First unidirectional dependency rule.
  - *pnpm / Turborepo from day one*: Deferred as unnecessary overhead for the initial 2-package + 1-app workspace; npm workspaces can migrate to Turborepo later without changing folder structure if build times grow across 10 features.

## 2. Styling, Typography & Light-Mode-Only Enforcement

- **Decision**: Use **Tailwind CSS v4** (`@import "tailwindcss";` + `@theme inline` tokens in `apps/web/src/app/globals.css`) paired with `next/font/google` (`Plus_Jakarta_Sans`, weights `400`, `500`, `600`, `700`, `display: "swap"`, CSS variable `--font-plus-jakarta`) and explicit `color-scheme: light` on `:root` / `<html>`.
- **Rationale**:
  - Matches the exact token block and font configuration in `docs/system-design.md` (to be aligned to `docs/design-system.md` per Constitution v1.4.0).
  - Enforces **Light Mode Only** even when the user's OS/browser prefers dark mode (`prefers-color-scheme: dark`), preventing accidental dark backgrounds or contrast inversions.
  - `next/font/google` self-hosts `Plus Jakarta Sans` at build time on Vercel, eliminating third-party font network waterfalls and preventing layout shift (CLS).
  - Applies the `.preco` utility (`font-variant-numeric: tabular-nums; letter-spacing: -0.02em;`) to every monetary example (`R$ 0,00`) displayed on the landing page and its visual previews.
- **Alternatives considered**:
  - *CSS-in-JS (styled-components / Emotion)*: Rejected due to runtime overhead, React Server Component incompatibility, and misalignment with `docs/system-design.md`.
  - *External Google Fonts `<link>` tag*: Rejected due to extra TLS connection latency and higher CLS risk on throttled 4G mobile devices.

## 3. Attractive System Showcase Images (Performance, Realism & Zero CLS)

- **Decision**: Author **high-fidelity static visual assets** (custom crisp vector/raster mobile screen illustrations stored under `apps/web/public/images/landing/`, rendered with exact *Mercado de Bairro* Light Mode tokens, `Plus Jakarta Sans` styling, Brazilian Portuguese copy, and `R$ 0,00` formatted prices) for:
  1. Hero primary preview (`tela-lista-compras.svg` / `.webp`);
  2. Showcase 1 — Lista de compras por categorias com preços reais;
  3. Showcase 2 — Leitura de código de barras e código QR de cupom fiscal;
  4. Showcase 3 — Painel de inflação pessoal (método IBGE) e histórico por produto;
  5. Showcase 4 — Avaliação (1 a 5 estrelas) e comparativo de supermercados próximos.
  Each image is wrapped in a thin resilient `<ShowcaseImage>` component with fixed aspect ratio (`width`/`height` declared to guarantee `CLS = 0`), `priority` on the hero image only, native lazy loading below the fold, meaningful `pt-BR` `alt` text, and an accessible fallback card with caption if an image fails to load (`onError`).
- **Rationale**:
  - Delivers sharp, attractive, authentic visuals immediately during v1 visual validation — even before features `001`–`008` are implemented — with 100% fidelity to the brand palette, zero English words inside images, and tiny mobile payload (< 30 KB per SVG/WebP asset).
  - Easy drop-in replacement with real production screenshots later by swapping the files in `apps/web/public/images/landing/` without changing component contracts.
- **Alternatives considered**:
  - *Generic stock photography of supermarkets*: Rejected because the user specifically requested **images of the system** ("adicione imagens do sistema para torná-la atraente") to inspect the visual identity.
  - *Heavy interactive client-side app clones embedded on the landing page*: Rejected to avoid shipping unnecessary client JS and bloating the landing page bundle.

## 4. Non-Blocking Supabase SSR Session Detection on `/` & `/sobre`

- **Decision**: Integrate `@supabase/ssr` + `@supabase/supabase-js` in `apps/web/src/lib/supabase/server.ts` using an **optimistic cookie pre-check before any remote call** (`async-cheap-condition-before-await` pattern):
  1. Read request cookies via `next/headers` (`cookies()`).
  2. If Supabase env vars (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` / fallback `NEXT_PUBLIC_SUPABASE_ANON_KEY`) are absent OR no Supabase auth cookie (`sb-*-auth-token*`) is present, immediately return `{ status: "unauthenticated" }` with **0 ms network latency** and **0 Supabase calls**.
  3. Only when a Supabase auth cookie exists, call `supabase.auth.getUser()` inside a bounded timeout (e.g., `1500ms`) with explicit error capture:
     - Valid authenticated user on `/` → server-side redirect to `/listas` (per spec FR-003 & Clarifications Q2);
     - Valid authenticated user on `/sobre` → render institutional landing page with primary CTA `"Ir para minhas listas"`;
     - Timeout or Supabase error → return typed `{ status: "unavailable" }` and render the default guest landing page without blocking or erroring (per spec FR-006).
- **Rationale**:
  - Guarantees sub-second loading for 100% of new visitors (zero external network round-trips when no auth cookie exists).
  - Uses `supabase.auth.getUser()` (server-verified) rather than trusting raw `getSession()` cookies alone, following Supabase SSR security best practices.
  - Strictly enforces Constitution v1.4.0 (*Google-Only Authentication, No SMTP*): zero email/password endpoints, zero SMTP config, zero `service_role` exposure.
  - Allows immediate local & Vercel preview of the visual identity even before Supabase project credentials or Google OAuth are provisioned.
- **Alternatives considered**:
  - *Unconditional `getUser()` call on every `/` visit*: Rejected because it adds an unnecessary remote auth round-trip on every unauthenticated visitor request, hurting LCP and TTFB.
  - *Client-side redirect in `useEffect`*: Rejected because it causes visible landing page flash before redirecting authenticated users to `/listas` and degrades CLS/UX.

## 5. Testing & Quality Toolchain (Strict TDD + Mobile Viewport E2E + A11y)

- **Decision**:
  - **Unit & Component/Contract Tests**: **Vitest** + `@testing-library/react` + `@testing-library/jest-dom` + `vitest-axe` (`axe-core`) for deterministic pure library tests (`packages/*`), session adapter contract tests, and WCAG 2.1 AA component assertions.
  - **Mobile-First End-to-End Tests**: **Playwright** configured with mobile viewport profiles (`320x568`, `360x800`, `375x812`) plus desktop (`1280x800`), asserting:
    - Zero horizontal overflow (`scrollWidth <= clientWidth`);
    - Minimum `44x44px` hit areas on all links and buttons;
    - Light Mode preservation under `colorScheme: 'dark'`;
    - Smooth/reduced-motion anchor scrolling to `#sobre-nos`;
    - Zero forbidden English terms in rendered `document.body.innerText`;
    - Graceful fallback on blocked images (`route.abort()`);
    - WCAG 2.1 AA via `@axe-core/playwright`.
  - **Static Quality Gate**: TypeScript `strict: true`, ESLint 9 (Next.js core-web-vitals + TypeScript + jsx-a11y), Prettier.
- **Rationale**: Fully satisfies Constitution Principles II (*Strict TDD*), V (*Code Quality*), VI (*Comprehensive Testing Standards*), VII (*UX Consistency / WCAG 2.1 AA*), and VIII (*Performance Budgets*).
- **Alternatives considered**:
  - *Jest*: Rejected in favor of Vitest for faster native TypeScript/ESM execution across npm workspace packages with minimal config.

## 6. Vercel Deployment & Initial Route Stubs for Safe Visual Inspection

- **Decision**:
  - Deploy `apps/web` to **Vercel** (configured with Root Directory `apps/web` or monorepo `vercel.json` install/build commands from repo root), targeting Next.js App Router with automatic image optimization and preview deployments.
  - Deliver `/` (public landing page with authenticated redirect to `/listas`) and `/sobre` (always-accessible institutional landing page with `"Sobre nós"`).
  - For linked destinations that belong to upcoming specs (`/entrar` from `002`, `/produtos` from `001`, `/inflacao` from `007`, `/listas` from `003`), provide ultra-lightweight, Design-System-compliant placeholder pages in 100% Brazilian Portuguese (clearly marked as `"Em construção"` with a `"Voltar para o início"` button) so clicking any CTA during visual review never hits a broken 404 page, and each route is cleanly replaced when its corresponding feature wave is implemented.
- **Rationale**: Keeps `009-main-landing-page` tightly focused on the landing page while guaranteeing a polished, zero-404 visual review experience on Vercel.
- **Alternatives considered**:
  - *Leaving CTA hrefs as `#` or dead 404 routes*: Rejected because clicking `"Criar conta"` or `"Explorar produtos"` during review would feel broken and fail E2E link integrity tests.
