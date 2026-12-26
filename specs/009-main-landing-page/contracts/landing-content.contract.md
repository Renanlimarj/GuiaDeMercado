# Library Contracts: `@guiadesupermercados/design-tokens` & `@guiadesupermercados/landing-content`

**Date**: 2026-12-26  
**Feature**: `009-main-landing-page`

All exported functions MUST be pure, deterministic, side-effect-free, and operate on `readonly` immutable inputs/outputs (Constitution Principle III).

---

## 1. `@guiadesupermercados/design-tokens`

### Exports

1. **`BRAND_COLORS`**: `Readonly<BrandColorTokens>`
   - Exact Light-Mode-Only hex values matching `docs/design-system.md`.
2. **`BRAND_TYPOGRAPHY`**:
   - `primaryFontFamily`: `"Plus Jakarta Sans"`
   - `cssVariable`: `"--font-plus-jakarta"`
   - `priceNumericVariant`: `"tabular-nums"`
3. **`BRAND_LAYOUT`**:
   - `minTouchTargetPx`: `44`
   - `mobileMinViewportPx`: `320`
   - `mobileBaseRangePx`: `{ min: 360, max: 430 }`
   - `horizontalPaddingPx`: `16`
   - `cardGapPx`: `8`
   - `radiiPx`: `{ sm: 4, md: 6, lg: 8, xl: 12 }`
4. **`FORBIDDEN_UI_TERMS`**: `readonly string[]`
   - Canonical list of prohibited English/jargon terms and placeholder text (`"lorem ipsum"`, `"landing page"`, `"login"`, `"sign up"`, `"dashboard"`, `"checklist"`, `"feed"`, `"ranking"`, `"checkout"`, `"status"`, `"feedback"`, `"check-in"`, `"loading"`, `"undo"`, etc.).
5. **`formatPriceBRL(amountInCents: number): string`**
   - Pure formatter returning Brazilian Real currency format (`R$ 12,90`, `R$ 1.248,50`).
   - Throws or returns typed validation error on non-finite or negative inputs (explicit boundary handling; prefer returning `Result<string, PriceFormatError>`).
6. **`findForbiddenUiTerms(text: string): readonly string[]`**
   - Case-insensitive, word-boundary matcher returning every forbidden English/jargon term found in a visible UI string. Empty array means compliant.

---

## 2. `@guiadesupermercados/landing-content`

### Exports

1. **`LANDING_CONTENT`**: `Readonly<LandingPageContent>`
   - Canonical static editorial data for `Guia de Supermercados` (hero, 5 core benefits, 4+ showcase screens with intrinsic dimensions and pt-BR alt texts, isolated `"Sobre nós"` section, final callout, footer).
2. **`ABOUT_US_CONTENT`**: `Readonly<AboutUsSection>`
   - Dedicated isolated module export so the project author can update the future `"Sobre nós"` origin story in a single small file without touching any React/UI code.
3. **`resolveLandingRouteDecision(route: "root" | "institutional", session: ViewerSessionState): LandingRouteDecision`**
   - Pure routing/view-mode resolver:
     - `("root", { status: "authenticated" })` → `{ kind: "redirect", destination: "/listas" }`
     - `("root", { status: "unauthenticated" | "unavailable" })` → `{ kind: "render", viewMode: "guest" }`
     - `("institutional", { status: "authenticated" })` → `{ kind: "render", viewMode: "authenticated" }`
     - `("institutional", { status: "unauthenticated" | "unavailable" })` → `{ kind: "render", viewMode: "guest" }`
4. **`resolveLandingActions(viewMode: "guest" | "authenticated"): LandingActionSet`**
   - Pure action resolver:
     - `"guest"` → Primary: `{ label: "Criar conta", href: "/entrar?modo=criar" }`, Secondary: `{ label: "Entrar", href: "/entrar" }`, Open exploration links: `{ label: "Explorar produtos", href: "/produtos" }`, `{ label: "Ver inflação geral", href: "/inflacao" }`.
     - `"authenticated"` → Primary: `{ label: "Ir para minhas listas", href: "/listas" }`, Secondary: `{ label: "Ver meu perfil", href: "/perfil" }`.
5. **`validateLandingContent(content: LandingPageContent): CopyValidationResult`**
   - Pure invariant validator used directly in automated TDD unit tests:
     - Asserts `content.brandName === "Guia de Supermercados"`;
     - Asserts `content.showcase.screens.length >= 4`;
     - Asserts every screen has non-empty `imageAlt` (>= 15 chars), positive `width`/`height`, and valid `R$ 0,00` illustrative prices;
     - Asserts zero forbidden English terms and zero `"lorem ipsum"` across every single string field in `content`.
