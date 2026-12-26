# Phase 1 Data Model: Página Inicial Institucional (`009-main-landing-page`)

**Date**: 2026-12-26  
**Spec**: [spec.md](./spec.md)

> **Scope Note**: Per `spec.md` (Clarifications Q3 & Assumptions), `009-main-landing-page` is purely editorial and static in v1 — it introduces **no new Supabase database tables or migrations**. This data model defines the immutable TypeScript domain types for the standalone libraries (`@guiadesupermercados/design-tokens` and `@guiadesupermercados/landing-content`) and the runtime session-routing state.

---

## 1. Editorial & Content Domain Models (`packages/landing-content`)

### `LandingPageContent`
Immutable root content structure driving the entire public landing page.

| Field | Type | Constraints / Validation Rules |
| :--- | :--- | :--- |
| `brandName` | `string` | Must equal `"Guia de Supermercados"` (Clarifications Q1). |
| `tagline` | `string` | Must equal `"Sua lista de compras com o preço real antes de sair de casa."` (FR-001). |
| `navigation` | `readonly NavAnchorItem[]` | Exact internal anchors: `"Como funciona"` (`#como-funciona`), `"Telas do aplicativo"` (`#telas-do-aplicativo`), `"Sobre nós"` (`#sobre-nos`). |
| `hero` | `HeroContent` | Above-the-fold title, concise description, primary/secondary CTA labels, and hero visual asset. |
| `howItWorks` | `HowItWorksSection` | Section heading, subtitle, and `readonly FeatureBenefitItem[]` (minimum 4 items covering lists, real prices/markets, receipt QR/photo, IBGE inflation, and 1–5 star ratings). |
| `showcase` | `ShowcaseSection` | Section heading, subtitle, and `readonly SystemShowcaseScreen[]` (**minimum 4 screens**, FR-002). |
| `aboutUs` | `AboutUsSection` | Section id `#sobre-nos`, title `"Sobre nós"`, mission intro paragraphs, and an isolated `originStory` slot ready for future author edits (zero `"Lorem ipsum"` or TODO markers). |
| `finalCallout` | `FinalCalloutSection` | Closing call-to-action encouraging account creation or open read-only exploration. |
| `footer` | `FooterContent` | Brand summary, anchor links, public links, and copyright line in pt-BR. |

### `SystemShowcaseScreen`
Represents one visual preview card of the application in the `"Telas do aplicativo"` showcase.

| Field | Type | Constraints / Validation Rules |
| :--- | :--- | :--- |
| `id` | `string` | Unique stable slug (e.g., `"lista-compras"`, `"leitura-cupom"`, `"inflacao-pessoal"`, `"avaliacao-mercados"`). |
| `title` | `string` | Concise pt-BR title (2–60 chars), zero English terms. |
| `description` | `string` | Plain-language explanation of what the screen solves (10–180 chars), zero English terms. |
| `imageSrc` | `string` | Static asset path under `/images/landing/...`. |
| `imageAlt` | `string` | Non-empty descriptive accessibility text in pt-BR (>= 15 chars, FR-004). |
| `width` | `number` | Positive integer intrinsic width (prevents CLS). |
| `height` | `number` | Positive integer intrinsic height (prevents CLS). |
| `caption` | `string` | Fallback caption displayed if image fails to load. |
| `illustrativePrices` | `readonly string[]` | Optional list of monetary strings shown in the preview, each strictly validated against Brazilian currency pattern `^R\$ \d{1,3}(\.\d{3})*,\d{2}$`. |

### `AboutUsSection`
Isolated editorial structure enabling effortless future editing of the project's origin story without touching layout code.

| Field | Type | Constraints / Validation Rules |
| :--- | :--- | :--- |
| `anchorId` | `"sobre-nos"` | Stable section anchor for header/footer navigation. |
| `title` | `"Sobre nós"` | Exact Portuguese heading. |
| `missionLead` | `string` | Honest, publishable introduction about helping everyday shoppers plan lists and track real prices. |
| `originStoryTitle` | `string` | Subheading (e.g., `"Como nasceu o projeto"`). |
| `originStoryParagraphs` | `readonly string[]` | At least 1 clean pt-BR paragraph; supports 1..N paragraphs seamlessly when expanded in the future. Must never contain `"lorem ipsum"`, `"todo"`, or placeholder brackets. |
| `isOriginStoryPending` | `boolean` | Editorial metadata flag (`true` initially) allowing the UI to frame the space cleanly while remaining publish-ready. |

---

## 2. Session & Routing State Model (`packages/landing-content`)

### `ViewerSessionState` (Discriminated Union)
Explicit, side-effect-free representation of the visitor's authentication check at the boundary.

```text
ViewerSessionState =
  | { readonly status: "authenticated"; readonly userId: string }
  | { readonly status: "unauthenticated" }
  | { readonly status: "unavailable"; readonly reason: "missing_config" | "timeout" | "error" }
```

### `LandingRouteDecision` (Discriminated Union)
Pure deterministic output of `resolveLandingRouteDecision(route, session)`:

| Input Route | Input Session | Output Decision |
| :--- | :--- | :--- |
| `"root"` (`/`) | `authenticated` | `{ readonly kind: "redirect"; readonly destination: "/listas" }` |
| `"root"` (`/`) | `unauthenticated` | `{ readonly kind: "render"; readonly viewMode: "guest" }` |
| `"root"` (`/`) | `unavailable` | `{ readonly kind: "render"; readonly viewMode: "guest" }` *(FR-006 non-blocking fallback)* |
| `"institutional"` (`/sobre`) | `authenticated` | `{ readonly kind: "render"; readonly viewMode: "authenticated" }` *(shows `"Ir para minhas listas"` CTA)* |
| `"institutional"` (`/sobre`) | `unauthenticated` | `{ readonly kind: "render"; readonly viewMode: "guest" }` |
| `"institutional"` (`/sobre`) | `unavailable` | `{ readonly kind: "render"; readonly viewMode: "guest" }` |

---

## 3. Design Token & Copy Validation Models (`packages/design-tokens`)

### `BrandColorTokens`
Immutable Light-Mode-Only palette mapped 1:1 from `docs/design-system.md` (currently `docs/system-design.md`):
- Brand: `primary` (`#C2412D`), `primaryHover` (`#A63322`), `primarySoft` (`#F9EBE8`), `secondary` (`#2F5D50`), `secondarySoft` (`#E8F0ED`), `accent` (`#D97706`), `accentSoft` (`#FEF3C7`).
- Neutrals: `bg` (`#F8F6F2`), `surface` (`#FFFFFF`), `surfaceMuted` (`#EFECE6`), `border` (`#E5DFD6`), `borderStrong` (`#CFC7BA`), `text` (`#1F1D1B`), `textMuted` (`#665F58`), `textSubtle` (`#8C847B`).
- Constraints: `themeMode: "light"` (literal type; dark mode tokens are disallowed by type).

### `TouchTargetTokens` & `RadiusTokens`
- `minTouchTargetPx`: `44` (constant enforced across UI primitives and E2E assertions).
- `radii`: `sm` (`4px`), `md` (`6px`), `lg` (`8px`), `xl` (`12px`) — no `rounded-full` for buttons or cards.

### `CopyValidationResult`
Returned by `validatePortugueseCopy(strings)` to automatically enforce Constitution v1.4.0 (*Zero English in UI*):
- `{ readonly valid: true }` or `{ readonly valid: false; readonly violations: readonly CopyViolation[] }`, checking against the forbidden English/jargon list (`landing page`, `checklist`, `shopping list`, `dashboard`, `home`, `feed`, `deals`, `ranking`, `checkout`, `status`, `feedback`, `login`, `sign up`, `signup`, `save`, `delete`, `filter`, `search`, `loading`, `undo`, `check-in`, `checkin`, `lorem ipsum`).
