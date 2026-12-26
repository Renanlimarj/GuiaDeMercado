# Route, UI & Supabase Session Boundary Contract (`009-main-landing-page`)

**Date**: 2026-12-26  
**Feature**: `009-main-landing-page`

---

## 1. Public & Institutional Routes

| Route | Auth Required | Behavior |
| :--- | :--- | :--- |
| `/` | No | Evaluates `getViewerSessionState()` via fast cookie pre-check. If `authenticated`, server-redirects (`307`) to `/listas`. If `unauthenticated` or `unavailable`, renders the public `Guia de Supermercados` landing page in `guest` mode. |
| `/sobre` | No | Always renders the institutional landing page (never redirects away), allowing authenticated users to revisit `"Sobre nós"` and showing `"Ir para minhas listas"` as the primary CTA when `authenticated`. |

### Forward-Compatible Destination Stubs (v1 Visual Review Scope)

Until features `001`, `002`, `003`, and `007` are implemented in subsequent waves, the following linked routes MUST return HTTP `200` (zero broken 404 links) styled in the official Light Mode *Mercado de Bairro* Design System with a clear `"Em breve"` message and `"Voltar para o início"` (`href="/"`) action:

| Route | Future Owner Spec | Initial Stub Purpose |
| :--- | :--- | :--- |
| `/entrar` | `002-user-social-profile` | Google-only sign-in entry placeholder (zero email/password form, Constitution v1.4.0). |
| `/listas` | `003-shopping-list` | Authenticated shopping lists landing stub. |
| `/produtos` | `001-product-registration` | Public read-only product catalog stub. |
| `/inflacao` | `007-inflation-tracker` | Public read-only general inflation stub. |
| `/perfil` | `002-user-social-profile` | User profile stub (for authenticated visitors on `/sobre`). |

---

## 2. Supabase Session Reader Boundary (`apps/web/src/lib/supabase/session.ts`)

### Interface Contract

```ts
export type SessionReader = () => Promise<ViewerSessionState>;
```

### Behavioral Guarantees

1. **Zero Network Call for Guests**: Inspects incoming Next.js request cookies first. If no Supabase auth cookie (`sb-*-auth-token*`) is present OR environment variables (`NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` / `NEXT_PUBLIC_SUPABASE_ANON_KEY`) are not configured, returns `{ status: "unauthenticated" }` immediately without instantiating a remote network call.
2. **Server-Verified Session**: When an auth cookie is present, creates a read-only server client via `@supabase/ssr` (`createServerClient`) and invokes `supabase.auth.getUser()` with a bounded `1500ms` timeout.
3. **Non-Blocking Failure Handling (FR-006)**: Any network error, timeout, or invalid token MUST NOT throw an unhandled error or block rendering; it returns `{ status: "unavailable", reason }` which maps cleanly to `guest` mode.
4. **Security**: NEVER imports or reads `SUPABASE_SERVICE_ROLE_KEY`. Uses only publishable/anon key on the public landing boundary. Zero SMTP / email-password calls.

---

## 3. UI & Accessibility Contract (Constitution v1.4.0)

Every rendered element on `/` and `/sobre` MUST satisfy:

- **Theme**: Strictly Light Mode (`html` sets `color-scheme: light`, background `#F8F6F2`, text `#1F1D1B`), unchanged when OS prefers dark mode.
- **Language**: 100% Brazilian Portuguese (`<html lang="pt-BR">`), zero English terms in rendered text or `aria-label` / `alt`.
- **Typography**: `Plus Jakarta Sans` loaded via `next/font/google`; all monetary strings rendered inside `.preco` (`font-variant-numeric: tabular-nums`).
- **Touch Ergonomics**: Every interactive `<a>` and `<button>` has computed `height >= 44px` and `width >= 44px`.
- **Layout Stability & Overflow**: Zero horizontal scroll (`document.documentElement.scrollWidth <= window.innerWidth`) at `320px`, `360px`, `375px`, `768px`, and `1280px`.
- **Resilient Media**: Every showcase image declares explicit `width`/`height` (zero CLS), meaningful pt-BR `alt`, and renders a styled fallback card with its `caption` if image loading fails.
- **Motion & Keyboard**: Visible focus rings on keyboard navigation, semantic landmarks (`<header>`, `<nav>`, `<main>`, `<section>`, `<footer>`), single `<h1>`, and smooth anchor scrolling disabled when `prefers-reduced-motion: reduce` is active.
