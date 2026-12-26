# Implementation Plan: Autenticação Exclusiva com Conta Google (`011-google-auth`)

**Branch**: `011-google-auth` | **Date**: 2026-12-26 | **Spec**: [spec.md](./spec.md)

## Summary

Completar de ponta a ponta a **autenticação exclusiva via conta Google** no **Guia de Supermercados** (`Next.js App Router + @supabase/ssr + Supabase Auth/Postgres`), adicionando: (1) funções puras de normalização de perfil inicial, sanitização de redirecionamento e mapeamento de erros OAuth em Português no pacote `@guiadesupermercados/social`; (2) trigger Postgres idempotente (`0003_google_auth_profile_trigger.sql`) para provisionar `public.profiles` automaticamente no primeiro login Google; (3) middleware SSR (`apps/web/src/middleware.ts`) para renovar sessão e proteger rotas privadas preservando `next`; e (4) tratamento de erros/cancelamentos em `/entrar`, `/auth/callback` e botão `"Sair"` (`<SignOutButton />`) em `/perfil`.

## Technical Context

**Language/Version**: TypeScript `5.x` (`strict: true`), SQL (Postgres 17 via Supabase)

**Primary Dependencies**: `@supabase/ssr`, `@supabase/supabase-js`, `@guiadesupermercados/social`, `@guiadesupermercados/design-tokens`, `next` (`15.5.x`), `react` (`19.x`), `lucide-react`

**Storage**: `auth.users` + `public.profiles` (Supabase Postgres, trigger `0003_google_auth_profile_trigger.sql`)

**Testing**: Vitest (unitário em `packages/social`, contrato/integração + `vitest-axe` em `apps/web`), Playwright (`320px`–`1280px`), `tsc --noEmit`, `eslint`, `prettier`

**Target Platform**: Web mobile-first (`320px`+) na Vercel + Supabase Auth

**Project Type**: Monorepo (`packages/social` + `apps/web` + `supabase/migrations/`)

**Performance Goals**: Redirecionamento/verificação SSR sem waterfalls desnecessários (`0 ms` quando sem configuração Supabase); recuperação de erro `< 3 s`

**Constraints**: Google-Only Auth (zero SMTP, zero formulário e-mail/senha), Modo Claro exclusivo, zero inglês na UI, `Plus Jakarta Sans`, alvos `>= 44×44px`, proteção contra Open Redirect

**Scale/Scope**: 1 migração SQL (`0003`), módulo puro `packages/social/src/auth.ts`, `middleware.ts`, atualização de `/entrar`, `/auth/callback` e `/perfil`

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle / Section | Pre-Design | Post-Design | Evidence |
| :--- | :---: | :---: | :--- |
| **I. Library-First Architecture** | PASS | PASS | Regras de perfil inicial, sanitização de redirect e tradução de erros OAuth isoladas em `packages/social/src/auth.ts`. |
| **II. Strict TDD** | PASS | PASS | Testes unitários, contrato/middleware e integração/E2E escritos antes do código de produção. |
| **III. Functional Programming** | PASS | PASS | Helpers puros e imutáveis em `packages/social`; efeitos de cookie/OAuth isolados em `middleware.ts`, `/auth/callback` e `<SignOutButton />`. |
| **IV–VIII (Mobile, Quality, Tests, UX, Perf)** | PASS | PASS | Alvos `>= 44px`, Modo Claro, zero inglês, WCAG 2.1 AA, zero bloqueio quando env ausente. |
| **Google-Only Auth (No SMTP)** | PASS | PASS | Exclui totalmente e-mail/senha/SMTP; usa exclusivamente Google OAuth. |

## Project Structure

### Documentation (this feature)

```text
specs/011-google-auth/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── checklists/requirements.md
└── contracts/auth-flow.contract.md
```

### Source Code (repository root)

```text
supabase/migrations/
└── 0003_google_auth_profile_trigger.sql   # Trigger AFTER INSERT ON auth.users -> public.profiles

packages/social/
├── src/auth.ts                            # buildInitialProfileFromGoogle, sanitizeAuthRedirectPath, mapGoogleAuthErrorToPtBr
└── tests/auth.test.ts

apps/web/
├── src/middleware.ts                      # Refresh de sessão @supabase/ssr + proteção de rotas + redirect de /entrar
├── src/app/auth/callback/route.ts         # Tratamento de ?error=, exchangeCodeForSession e next seguro
├── src/app/entrar/page.tsx                # Lê ?erro= / ?next=, preserva redirect e exibe avisos pt-BR
├── src/components/auth/SignOutButton.tsx  # Botão "Sair" >= 44px
├── src/app/(app)/perfil/page.tsx          # Integra <SignOutButton /> e dados do usuário
└── tests/
    ├── contract/auth-and-admin.test.ts
    ├── integration/entrar-page.test.tsx
    └── e2e/auth.spec.ts
```

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| *Nenhuma* | — | — |
