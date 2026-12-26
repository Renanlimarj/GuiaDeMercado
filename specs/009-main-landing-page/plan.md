# Implementation Plan: Página Inicial Institucional (`009-main-landing-page`)

**Branch**: `009-main-landing-page` *(active workspace branch: `main`, spec pointer `.specify/feature.json` → `specs/009-main-landing-page`)* | **Date**: 2026-12-26 | **Spec**: [spec.md](./spec.md)  
**Input**: Feature specification from `specs/009-main-landing-page/spec.md` + user directive to start implementation exclusively with the main landing page in **Next.js + Supabase + Vercel** to validate the visual identity first.

## Summary

Entregar a fundação do monorepo do **Guia de Supermercados** (npm workspaces com Next.js App Router, Tailwind CSS v4, `@supabase/ssr` e deploy na Vercel) focada exclusivamente na **página inicial institucional (`009-main-landing-page`)** para validação imediata da identidade visual *Mercado de Bairro* antes das demais ondas do produto. A lógica de tokens de design, validação de vocabulário pt-BR, conteúdo editorial (incluindo a seção isolada `"Sobre nós"`), regras de roteamento por estado de sessão e resolução de CTAs reside em bibliotecas puras e independentes (`packages/design-tokens` e `packages/landing-content`), consumidas pela casca web em `apps/web` com verificação de sessão Supabase não bloqueante (caminho rápido sem rede para visitantes), pelo menos 4 prévias visuais de alta fidelidade das telas do sistema e rotas de destino provisórias em Português do Brasil sem 404.

## Technical Context

**Language/Version**: TypeScript `5.x` (`strict: true`), Node.js `>= 20` (verificado localmente em `v26.15.1` com `npm 11.21.3`)

**Primary Dependencies**:
- Monorepo: npm workspaces (`apps/web`, `packages/*`)
- Web shell: `next` (App Router, React Server Components), `react`, `react-dom`, `tailwindcss` v4 (`@tailwindcss/postcss`), `next/font/google` (`Plus_Jakarta_Sans`), `lucide-react` (ícones de UI lineares)
- Auth/Session boundary: `@supabase/ssr`, `@supabase/supabase-js` (leitura de sessão server-side apenas quando houver cookie `sb-*-auth-token*`; zero SMTP / zero fluxo e-mail+senha)
- Standalone libraries: `@guiadesupermercados/design-tokens` e `@guiadesupermercados/landing-content` (zero dependências de UI, DOM, Next.js ou Supabase)

**Storage**: N/A para `009-main-landing-page` (conteúdo puramente editorial/estático e imagens otimizadas em `apps/web/public/images/landing/`; nenhuma tabela ou migração Postgres introduzida nesta feature — o banco Supabase fica pronto para as ondas `001`–`008` e `010`)

**Testing**:
- Unit & Contract/Integration: `vitest`, `@testing-library/react`, `@testing-library/jest-dom`, `vitest-axe` (`axe-core`)
- End-to-End (Mobile-First + Desktop): `@playwright/test` + `@axe-core/playwright` em perfis `320x568`, `360x800`, `375x812` e `1280x800`
- Static Gates: `tsc --noEmit`, `eslint` (`next/core-web-vitals`, `@typescript-eslint`, `eslint-plugin-jsx-a11y`), `prettier`

**Target Platform**: Web mobile-first (baseline `320px`–`430px` iOS Safari & Android Chrome) com aprimoramento progressivo para tablet e desktop, hospedada na **Vercel** (Preview & Production Deployments)

**Project Type**: Monorepo web application (`apps/web` + standalone domain libraries em `packages/*`)

**Performance Goals**:
- Core Web Vitals em mobile intermediário sob 4G simulado: `LCP <= 2.5s`, `INP <= 200ms`, `CLS <= 0.1`
- Feedback visual local `< 100ms` em botões, âncoras e controles
- Latência de verificação de sessão para visitantes anônimos: `0 ms` (pré-checagem de cookie antes de qualquer chamada de rede ao Supabase); timeout máximo de `1500 ms` com fallback não bloqueante quando houver cookie de sessão
- Assets de imagem otimizados e com dimensões intrínsecas fixas (`CLS = 0`)

**Constraints**:
- **Light Mode Only**: `color-scheme: light` fixo; proibido dark mode ou alternador de tema
- **Zero English in UI**: 100% Português do Brasil em textos visíveis, `alt`, `aria-label` e imagens ilustrativas; validado automaticamente em testes unitários e E2E
- **Typography & Prices**: `Plus Jakarta Sans` obrigatória + `font-variant-numeric: tabular-nums` (`.preco`) em todos os valores `R$ 0,00`
- **Minimum 44px Touch Targets**: Todos os links, botões e controles com área mínima `>= 44x44px`
- **Google-Only Auth (No SMTP)**: Nenhuma tela ou endpoint de cadastro/login por e-mail/senha ou envio de e-mails (Constituição v1.4.0)
- **Hygiene Task**: Renomear `docs/system-design.md` → `docs/design-system.md` durante a implementação para alinhar o caminho exato referenciado na Constituição v1.4.0

**Scale/Scope**:
- 2 rotas institucionais principais: `/` (redireciona autenticados para `/listas`, exibe landing para visitantes/fallback) e `/sobre` (sempre acessível, exibe `"Ir para minhas listas"` quando autenticado)
- 5 rotas provisórias leves em Português do Brasil (`/entrar`, `/listas`, `/produtos`, `/inflacao`, `/perfil`) garantindo zero links quebrados (HTTP `200`) na inspeção visual e substituição limpa nas ondas seguintes
- 5 ativos visuais estáticos de alta fidelidade (1 hero + 4 telas da vitrine) sob `apps/web/public/images/landing/`

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle / Section | Pre-Design Gate | Post-Design Re-evaluation | Evidence in Plan & Design Artifacts |
| :--- | :---: | :---: | :--- |
| **I. Library-First Architecture** | PASS | PASS | Toda a lógica de tokens, validação de vocabulário pt-BR, conteúdo editorial (`LANDING_CONTENT`, `ABOUT_US_CONTENT`), regras de roteamento (`resolveLandingRouteDecision`) e ações (`resolveLandingActions`) é isolada em `packages/design-tokens` e `packages/landing-content` sem dependência de Next.js, React ou Supabase. |
| **II. Strict TDD (NON-NEGOTIABLE)** | PASS | PASS | Red-Green-Refactor obrigatório na execução das tarefas: testes unitários das bibliotecas puras, testes de contrato do adapter de sessão e testes de componente/E2E escritos antes do código de produção. |
| **III. Functional Programming Patterns** | PASS | PASS | Tipos `readonly` imutáveis, unions discriminadas (`ViewerSessionState`, `LandingRouteDecision`), funções puras determinísticas nas bibliotecas; efeitos colaterais (cookies, rede Supabase, redirecionamento Next.js, DOM) confinados em `apps/web/src/lib/supabase/session.ts` e na borda das rotas/componentes. |
| **IV. Mobile-First Application** | PASS | PASS | Layout projetado a partir de `320px` (`360px`–`430px` base), zero hover-only, empilhamento vertical limpo, aprimoramento progressivo via breakpoints aditivos, validado por Playwright em `320x568`, `360x800` e `375x812`. |
| **V. Code Quality Standards** | PASS | PASS | TypeScript `strict: true`, ESLint (`next/core-web-vitals`, `@typescript-eslint`, `jsx-a11y`), Prettier, tratamento explícito de erro/timeout na borda Supabase (`{ status: "unavailable", reason }`), zero `any` ou exceções engolidas. |
| **VI. Comprehensive Testing Standards** | PASS | PASS | 3 camadas determinísticas definidas em `quickstart.md`: Unit (`packages/*`), Contract/Integration (session adapter + componentes + `vitest-axe`), e E2E mobile/desktop (`Playwright` + `@axe-core/playwright`, incluindo falha de imagem, modo escuro do SO e timeout de sessão). |
| **VII. User Experience Consistency** | PASS | PASS | Fonte única de tokens em `packages/design-tokens` + `apps/web/src/app/globals.css`, primitivos reutilizáveis (botões, cartões, navegação, fallback de imagem), WCAG 2.1 AA, foco visível, `prefers-reduced-motion` e alvos `>= 44x44px`. |
| **VIII. Performance Requirements** | PASS | PASS | RSC estático por padrão, JS de cliente mínimo (apenas fallback de imagem/navegação leve), `next/font/google` self-hosted, pré-checagem de cookie com `0 ms` de latência para visitantes, imagens com `width`/`height` fixos (`CLS = 0`), `priority` apenas no hero e lazy loading abaixo da dobra. |
| **Architectural Constraints (Google-Only Auth / No SMTP)** | PASS | PASS | Zero dependências SMTP, zero formulários de e-mail/senha; stub `/entrar` apresenta exclusivamente entrada via Google; nenhuma chave `service_role` exposta. |
| **UI, Design System & UX Writing** | PASS | PASS | Light Mode exclusivo (`color-scheme: light`), zero termos em inglês (validado por `findForbiddenUiTerms`), `Plus Jakarta Sans` + `.preco` (`tabular-nums`), toque mínimo `44px`, geometria de cantos `4px`–`12px`, e alinhamento explícito `docs/system-design.md` → `docs/design-system.md`. |

**Gate Result**: **ALL GATES PASSED** (Pre-Design e Post-Design). Nenhuma exceção ou violação à Constituição necessária.

## Project Structure

### Documentation (this feature)

```text
specs/009-main-landing-page/
├── plan.md                                # Este arquivo (/speckit-plan)
├── research.md                            # Decisões técnicas e alternativas avaliadas (Phase 0)
├── data-model.md                          # Modelos imutáveis de conteúdo, sessão e tokens (Phase 1)
├── quickstart.md                          # Guia de validação ponta a ponta e comandos (Phase 1)
├── contracts/
│   ├── landing-content.contract.md        # Contrato público das bibliotecas standalone
│   └── routes-and-session.contract.md     # Contrato de rotas, Supabase SSR e acessibilidade
└── tasks.md                               # Saída futura de /speckit-tasks (NÃO criado nesta etapa)
```

### Source Code (repository root)

```text
package.json                               # Root npm workspaces + scripts globais (dev, build, lint, typecheck, test:*)
tsconfig.base.json                         # Configuração TypeScript estrita compartilhada
vercel.json                                # Configuração de build/deploy monorepo na Vercel
docs/
└── design-system.md                       # Renomeado de docs/system-design.md (higiene Constituição v1.4.0)

packages/
├── design-tokens/                         # @guiadesupermercados/design-tokens (puro, zero UI/framework)
│   ├── package.json
│   ├── tsconfig.json
│   ├── src/
│   │   ├── colors.ts                      # BRAND_COLORS (Light Mode Only)
│   │   ├── typography.ts                  # BRAND_TYPOGRAPHY (Plus Jakarta Sans + tabular-nums)
│   │   ├── layout.ts                      # BRAND_LAYOUT (44px touch target, raios, espaçamentos)
│   │   ├── price.ts                       # formatPriceBRL (R$ 0,00 determinístico)
│   │   ├── copy-guard.ts                  # FORBIDDEN_UI_TERMS + findForbiddenUiTerms
│   │   └── index.ts                       # API pública explícita
│   └── tests/
│       ├── tokens.test.ts
│       ├── price.test.ts
│       └── copy-guard.test.ts
│
└── landing-content/                       # @guiadesupermercados/landing-content (puro, zero UI/framework)
    ├── package.json
    ├── tsconfig.json
    ├── src/
    │   ├── types.ts                       # LandingPageContent, SystemShowcaseScreen, ViewerSessionState, etc.
    │   ├── about-us.ts                    # ABOUT_US_CONTENT (módulo isolado para edição futura da história)
    │   ├── content.ts                     # LANDING_CONTENT (hero, como funciona, 4+ telas, chamada final, rodapé)
    │   ├── routing.ts                     # resolveLandingRouteDecision + resolveLandingActions
    │   ├── validator.ts                   # validateLandingContent (invariantes de marca, pt-BR, R$ 0,00, >= 4 telas)
    │   └── index.ts                       # API pública explícita
    └── tests/
        ├── content.test.ts
        ├── routing.test.ts
        └── validator.test.ts

apps/
└── web/                                   # Next.js App Router (casca mobile-first hospedada na Vercel)
    ├── package.json
    ├── next.config.ts
    ├── postcss.config.mjs
    ├── tsconfig.json
    ├── eslint.config.mjs
    ├── vitest.config.ts
    ├── playwright.config.ts
    ├── .env.example                       # NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (sem SMTP)
    ├── public/
    │   └── images/
    │       └── landing/
    │           ├── hero-lista-compras.svg         # Destaque principal acima da dobra (Light Mode, pt-BR, R$ 0,00)
    │           ├── tela-lista-categorias.svg      # Vitrine 1: Lista de compras por categorias
    │           ├── tela-leitura-cupom.svg         # Vitrine 2: Código de barras e cupom fiscal (QR/foto)
    │           ├── tela-inflacao-pessoal.svg      # Vitrine 3: Inflação pessoal e geral (método IBGE)
    │           └── tela-avaliacao-mercados.svg    # Vitrine 4: Avaliação (1–5 estrelas) e mercados próximos
    ├── src/
    │   ├── app/
    │   │   ├── globals.css                        # Tailwind v4 @theme inline + color-scheme: light + .preco + reduced-motion
    │   │   ├── layout.tsx                         # <html lang="pt-BR"> + Plus_Jakarta_Sans + metadados SEO pt-BR
    │   │   ├── page.tsx                           # Rota "/" (SSR session check → redirect /listas ou LandingPage)
    │   │   ├── sobre/
    │   │   │   └── page.tsx                       # Rota "/sobre" (institucional sempre acessível + CTA adaptado)
    │   │   ├── entrar/page.tsx                    # Stub leve pt-BR (Google-only placeholder, spec 002)
    │   │   ├── listas/page.tsx                    # Stub leve pt-BR (spec 003)
    │   │   ├── produtos/page.tsx                  # Stub leve pt-BR (spec 001)
    │   │   ├── inflacao/page.tsx                  # Stub leve pt-BR (spec 007)
    │   │   └── perfil/page.tsx                    # Stub leve pt-BR (spec 002)
    │   ├── components/
    │   │   ├── ui/
    │   │   │   ├── ActionLink.tsx                 # Botão/link >= 44px com variantes primária/secundária/terciária
    │   │   │   ├── BrandMark.tsx                  # Marca Guia de Supermercados
    │   │   │   └── PlaceholderRouteView.tsx       # Layout reutilizável dos stubs "Em breve"
    │   │   └── landing/
    │   │       ├── LandingPage.tsx                # Composição semântica completa (Server Component)
    │   │       ├── LandingHeader.tsx              # Cabeçalho mobile-first com âncoras e ações >= 44px
    │   │       ├── HeroSection.tsx                # Proposta de valor + CTAs + imagem principal (priority)
    │   │       ├── HowItWorksSection.tsx          # Benefícios práticos sem jargões
    │   │       ├── SystemShowcaseSection.tsx      # Vitrine das 4+ telas do aplicativo
    │   │       ├── ShowcaseImage.tsx              # Client Component mínimo: fallback acessível em onError + CLS=0
    │   │       ├── AboutUsSection.tsx             # Seção "#sobre-nos" alimentada por ABOUT_US_CONTENT
    │   │       ├── FinalCalloutSection.tsx        # Convite final (criar conta / explorar)
    │   │       └── LandingFooter.tsx              # Rodapé com links internos, públicos e marca
    │   └── lib/
    │       └── supabase/
    │           └── session.ts                     # getViewerSessionState() com cookie pre-check, @supabase/ssr e timeout 1500ms
    └── tests/
        ├── contract/
        │   └── supabase-session.test.ts           # Testa 0 chamadas sem cookie, autenticado, erro e timeout
        ├── integration/
        │   └── landing-page.test.tsx              # Renderização guest/authenticated, fallback imagem, vitest-axe
        └── e2e/
            └── landing.spec.ts                    # Mobile 320/360/375 + Desktop 1280, Light Mode, 44px, pt-BR, #sobre-nos, axe
```

**Structure Decision**: Foi escolhida a arquitetura de **monorepo com npm workspaces (`packages/*` + `apps/web`)** porque satisfaz diretamente a Constituição (Princípios I e III — bibliotecas puras e testáveis sem framework antes da casca web), suporta deploy nativo na Vercel sem ferramentas extras pesadas e prepara a base exata onde as próximas features (`001`–`008` e `010`) serão adicionadas como novos pacotes em `packages/` e novas rotas em `apps/web/src/app/`.

## Complexity Tracking

> Nenhuma violação à Constituição foi introduzida neste plano. A criação de 2 bibliotecas pequenas e coesas (`packages/design-tokens` e `packages/landing-content`) é exigida diretamente pelo Princípio I (*Library-First Architecture*) e reutilizada por todas as features futuras do Guia de Supermercados.

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| *Nenhuma* | — | — |
