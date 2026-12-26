# Master Implementation Plan: Guia de Supermercados (Sistema Completo)

**Branch**: `000-full-system` | **Date**: 2026-12-26 | **Spec**: [spec.md](./spec.md)  
**Wave 0 Already Implemented**: [009-main-landing-page/plan.md](../009-main-landing-page/plan.md)

## Summary

Arquitetura completa em **3 Ondas** para transformar a base já entregue em `009-main-landing-page` (**Next.js App Router + Tailwind CSS v4 + Supabase + Vercel**) no aplicativo completo **Guia de Supermercados**. Toda a lógica de negócio (catálogo EAN, social/GPS, lista offline, pontuação, avaliações, motor IBGE de inflação, parser de cupom fiscal e API B2B de parceiros) será construída primeiro em bibliotecas puras e testáveis em `packages/*`, conectadas ao banco **Supabase Postgres com RLS** e servidas por uma casca **mobile-first** com navegação inferior em 4 abas (`Listas`, `Mercados`, `Buscar`, `Perfil`), painel `/admin` e API REST `/api/v1/parceiros/*`.

## Technical Context

**Language/Version**: TypeScript `5.x` (`strict: true`), Node.js `>= 20`, SQL (Postgres 15+ via Supabase)

**Primary Dependencies**:
- Monorepo: npm workspaces (`apps/web`, `packages/*`, `supabase/`)
- Web & PWA: `next` (`15.x` App Router), `react` (`19.x`), `tailwindcss` v4, `lucide-react`, `idb` (IndexedDB offline), `@zxing/browser` (fallback de câmera EAN sob demanda via `next/dynamic`)
- Backend & Auth: `@supabase/ssr`, `@supabase/supabase-js` (**Google OAuth exclusivo**, zero SMTP)
- IA Fallback (`008`): SDK server-side de visão computacional com timeout `30 s` e cotas estritas
- Standalone Domain Libraries: `design-tokens` (pronto), `landing-content` (pronto), `catalog`, `social`, `shopping-list`, `ratings`, `points`, `inflation-engine`, `receipt-parser`, `partner-api`

**Storage**: Supabase Postgres (17+ tabelas com RLS + views `security_invoker = true`), Supabase Storage (imagens de produtos/avatares até 5 MB; bucket privado temporário <= 24 h para cupons `008`) e IndexedDB no dispositivo para modo offline `Em compra` (`003`)

**Testing**: Vitest (unitário puro em `packages/*`, contrato/RLS/componentes + `vitest-axe` em `apps/web`), Playwright (`320x568`, `360x800`, `375x812`, `1280x800` + `@axe-core/playwright` + emulação `offline`), `tsc --noEmit`, `eslint`, `prettier`

**Target Platform**: Web Mobile-First PWA (`320px`–`430px` iOS/Android) com aprimoramento progressivo para desktop, hospedada na **Vercel**

**Project Type**: Monorepo full-stack (`apps/web` + 10 bibliotecas puras em `packages/*` + migrações SQL em `supabase/migrations/`)

**Performance Goals**: `LCP <= 2.5s`, `INP <= 200ms`, `CLS <= 0.1`, feedback local `< 100ms`, busca `< 1s`, carga em lote B2B (`1.000` itens) `< 10s`, 0% perda offline

**Constraints**: Modo Claro exclusivo, 100% Português do Brasil (zero inglês na UI), `Plus Jakarta Sans` + `tabular-nums` (`R$ 0,00`), alvos de toque `>= 44x44px`, **autenticação exclusivamente Google (zero SMTP)**, LGPD (descarte de PII em cupons e zero PII na API B2B), anti-CAPTCHA (nunca burlar desafios humanos)

**Scale/Scope**: 10 especificações integradas (`009` concluída + `001`–`008` e `010` em 3 Ondas)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle / Section | Gate Status | Alignment & Remediation Notes |
| :--- | :---: | :--- |
| **I. Library-First Architecture** | PASS | Cada domínio (`001`–`008`, `010`) nasce como pacote puro em `packages/*` antes da casca Next.js. |
| **II. Strict TDD** | PASS | Red-Green-Refactor obrigatório em todas as ondas (testes unitários puros, contrato/RLS e E2E mobile antes do código). |
| **III. Functional Programming** | PASS | Núcleo puro imutável (cálculos IBGE, pontuação, validações, fila offline); efeitos confinados em `apps/web` e Supabase. |
| **IV. Mobile-First Application** | PASS | Baseline `320px`–`430px`, 4 abas inferiores (`Listas`, `Mercados`, `Buscar`, `Perfil`), IndexedDB offline e câmera sob demanda. |
| **V. Code Quality Standards** | PASS | TypeScript `strict: true`, ESLint, Prettier e erros tipados em todas as fronteiras. |
| **VI. Comprehensive Testing** | PASS | 3 camadas determinísticas (Unit, Contract/RLS/Integration, Playwright Mobile E2E). |
| **VII. UX Consistency** | PASS | Tokens únicos em `packages/design-tokens` + `docs/design-system.md`, WCAG 2.1 AA, alvos `>= 44px`. |
| **VIII. Performance Requirements** | PASS | Code splitting (`@zxing/browser` e gráficos via `next/dynamic`), índices Postgres e caches locais. |
| **Google-Only Auth (No SMTP)** | PASS (com ajuste de specs) | **Ação de alinhamento**: `002`, `004`–`008` ainda citam *"e-mail verificado"* / senha na `spec.md`; a implementação seguirá estritamente **Google OAuth** e recomenda-se atualizar esses textos em paralelo. |
| **UI, Design System & UX Writing** | PASS (com atenção de copy) | **Atenção de vocabulário**: termos como *"Check-in"*, *"Ranking"* e *"Feed"* presentes nas specs serão traduzidos na UI para *"Registrar visita"* / *"Mercado atual"*, *"Mais ativos"* e *"Atividades"* (zero inglês visível). |

## Project Structure

### Documentation (full system)

```text
specs/000-full-system/
├── spec.md                                # Índice mestre das 10 especificações
├── plan.md                                # Este plano mestre (/speckit-plan)
├── research.md                            # Decisões técnicas consolidadas (Phase 0)
├── data-model.md                          # Esquema relacional Postgres + RLS + índices (Phase 1)
├── quickstart.md                          # Guia de validação por ondas e comandos (Phase 1)
└── contracts/
    ├── domain-libraries.contract.md       # Contratos puros de packages/*
    └── app-routes-and-api.contract.md     # Rotas Next.js (4 abas + /admin) e API B2B /api/v1/parceiros/*
```

### Source Code (repository root)

```text
supabase/
├── config.toml
└── migrations/                            # Migrações SQL versionadas + RLS + views security_invoker

packages/
├── design-tokens/                         # [PRONTO - 009]
├── landing-content/                       # [PRONTO - 009]
├── catalog/                               # [Onda 1 - 001] EAN-8/13, validação, hook externo
├── social/                                # [Onda 1 - 002 + 006] Perfis, seguidores, GPS/Haversine, UF->região
├── shopping-list/                         # [Onda 1 - 003] Listas por categoria, mutações offline
├── ratings/                               # [Onda 2 - 005] Notas 1–5 e agregação
├── points/                                # [Onda 2 - 004] +10/+5, cooldown 24h, teto 100/dia, ranking
├── inflation-engine/                      # [Onda 2 - 007] Jevons, Laspeyres Modificado, encadeamento IBGE
├── receipt-parser/                        # [Onda 2 - 008] QR NFC-e, cotas 3/15, idade cupom, LGPD PII strip
└── partner-api/                           # [Onda 3 - 010] SHA-256 API keys, escopos, lote <= 1.000 itens

apps/web/src/
├── app/
│   ├── page.tsx & sobre/page.tsx          # [PRONTO - 009]
│   ├── entrar/page.tsx & auth/callback/   # [Onda 1] Google OAuth exclusivo
│   ├── (app)/                             # [Onda 1–2] Shell autenticado com barra inferior de 4 abas
│   │   ├── listas/ & listas/[id]/
│   │   ├── mercados/ & mercados/[id]/
│   │   ├── buscar/
│   │   ├── perfil/ & perfil/[handle]/
│   │   ├── cupom/                         # [Onda 2 - 008]
│   │   ├── inflacao/                      # [Onda 2 - 007]
│   │   └── ranking/                       # [Onda 2 - 004] ("Mais ativos")
│   ├── produtos/ & produtos/[id]/         # [Onda 1 - 001] Leitura aberta + cadastro
│   ├── admin/                             # [Onda 1–3] Sem EAN, curadoria mercados e parceiros B2B
│   ├── docs-api/                          # [Onda 3 - 010] Documentação pública pt-BR
│   └── api/
│       ├── cupom/                         # [Onda 2 - 008] QR adapters + fallback Visão IA
│       └── v1/parceiros/                  # [Onda 3 - 010] API pública B2B autenticada
└── lib/
    ├── supabase/                          # Clients SSR/Browser + admin guard
    └── offline/                           # IndexedDB store + fila de sync idempotente
```

## Delivery Roadmap (3 Ondas Incrementais)

1. **Onda 1 — Núcleo de Uso Diário** (`002` Google Auth + Social, `006` Supermercados & Check-in GPS, `001` Produtos EAN/Câmera, `003` Lista de Compras Offline): entrega o aplicativo completo de compras no dia a dia.
2. **Onda 2 — Engajamento & Inteligência** (`005` Avaliação 1–5, `004` Pontuação & Ranking, `007` Inflação IBGE Pessoal/Geral, `008` Cupom Fiscal QR + Fallback Visão IA): ativa retenção, dados econômicos e automação de preços.
3. **Onda 3 — Monetização B2B** (`010` API Comercial de Supermercados Parceiros + `/admin` + `/docs-api`): habilita receita B2B com carga em lote de até 1.000 itens e isolamento total de dados pessoais.

## Complexity Tracking

> Nenhuma violação à Constituição. A divisão em pacotes por domínio em `packages/*` decorre diretamente do Princípio I (*Library-First*) e permite desenvolver e testar cada onda com isolamento total.

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| *Nenhuma* | — | — |
