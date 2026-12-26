# Quickstart & Validation Guide: Página Inicial Institucional (`009-main-landing-page`)

**Date**: 2026-12-26  
**Feature Spec**: [spec.md](./spec.md)  
**Data Model**: [data-model.md](./data-model.md)  
**Contracts**:
- [landing-content.contract.md](./contracts/landing-content.contract.md)
- [routes-and-session.contract.md](./contracts/routes-and-session.contract.md)

> **Purpose**: Este guia define os pré-requisitos, comandos de validação e cenários ponta a ponta que comprovam que a fundação do monorepo e a página inicial institucional do **Guia de Supermercados** funcionam conforme a especificação e a Constituição v1.4.0 antes de iniciar as próximas ondas de funcionalidades.

---

## 1. Prerequisites

- **Node.js** `>= 20.x` (ambiente local verificado: `v26.15.1`) e **npm** `>= 10.x` (verificado: `11.21.3`).
- **Variáveis de ambiente (opcionais para validação visual de visitante)**:
  - A página `/` e `/sobre` funcionam **sem credenciais do Supabase** (modo visitante instantâneo, `0 ms` de latência de sessão, conforme [routes-and-session.contract.md](./contracts/routes-and-session.contract.md)).
  - Para validar o fluxo de redirecionamento autenticado (`/` → `/listas`), configure em `apps/web/.env.local`:
    - `NEXT_PUBLIC_SUPABASE_URL`
    - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (ou fallback `NEXT_PUBLIC_SUPABASE_ANON_KEY`)
  - **Importante**: Nunca configure `SUPABASE_SERVICE_ROLE_KEY` em variáveis `NEXT_PUBLIC_*` nem qualquer variável SMTP.
- **Playwright browsers** instalados para validação mobile-first (`npx playwright install chromium`).

---

## 2. Setup & Quality Gate Commands

A partir da raiz do repositório (`/home/renan/Área de trabalho/Projetos/guiademercado`):

```bash
# 1. Instalar dependências dos workspaces (apps/web + packages/*)
npm install

# 2. Verificação estática obrigatória (TypeScript strict + ESLint + Prettier)
npm run typecheck
npm run lint
npm run format:check

# 3. Testes unitários isolados das bibliotecas puras (sem subir servidor web)
npm run test:unit

# 4. Testes de contrato, componentes e acessibilidade (Vitest + Testing Library + vitest-axe)
npm run test:integration

# 5. Build de produção (compatível com Vercel)
npm run build

# 6. Testes ponta a ponta mobile-first e desktop (Playwright + @axe-core/playwright)
npm run test:e2e
```

---

## 3. Running Locally for Visual Identity Inspection

```bash
# Subir servidor de desenvolvimento Next.js (apps/web)
npm run dev
```

Abra no navegador (recomendado testar primeiro em emulação móvel `360x800` e `320x568`, depois em desktop `1280x800`):
- **Página principal pública**: `http://localhost:3000/`
- **Página institucional direta (com "Sobre nós")**: `http://localhost:3000/sobre`

---

## 4. End-to-End Validation Scenarios

Cada cenário abaixo deve passar de forma automatizada (Vitest / Playwright) e em inspeção visual manual:

### Scenario 1 — Visitante não autenticado em tela móvel estreita (`320px` e `360px`)
- **Action**: Acessar `/` sem cookies de sessão em viewports `320x568` e `360x800`.
- **Expected Outcome** (FR-001, FR-002, FR-005, SC-001, SC-004):
  - Identidade **Guia de Supermercados** e proposta de valor *"Sua lista de compras com o preço real antes de sair de casa."* visíveis acima da dobra.
  - Botões **"Criar conta"** (`/entrar?modo=criar`) e **"Entrar"** (`/entrar`), além dos atalhos públicos **"Explorar produtos"** (`/produtos`) e **"Ver inflação geral"** (`/inflacao`).
  - Zero rolagem horizontal (`document.documentElement.scrollWidth <= window.innerWidth`).
  - Todos os links e botões possuem área mínima de toque `>= 44x44px`.

### Scenario 2 — Vitrine visual com 4+ telas do sistema e fallback resiliente
- **Action**: Rolar até a seção **"Telas do aplicativo"** em `/` e executar um segundo teste com requisições de `/images/landing/*` bloqueadas (`route.abort()`).
- **Expected Outcome** (FR-002, FR-004, SC-004):
  - Pelo menos **4 telas ilustrativas** fiéis ao Modo Claro *Mercado de Bairro* (`Lista de compras`, `Leitura de código de barras e cupom fiscal`, `Inflação pessoal (método IBGE)`, `Avaliação de supermercados`), com preços formatados em `R$ 0,00` usando `tabular-nums`.
  - Dimensões intrínsecas (`width`/`height`) declaradas, gerando `CLS <= 0.1` (`0` de salto visual).
  - Quando as imagens falham, cada cartão renderiza o bloco substituto legível com sua legenda em Português do Brasil (`caption`) sem quebrar o layout.

### Scenario 3 — Seção "Sobre nós" isolada e pronta para edição futura
- **Action**: Clicar em **"Sobre nós"** no cabeçalho ou no rodapé; validar também com `prefers-reduced-motion: reduce`.
- **Expected Outcome** (US3, FR-002, SC-003):
  - A página desloca até `#sobre-nos` (sem animação excessiva quando `prefers-reduced-motion: reduce` estiver ativo).
  - O conteúdo vem do módulo isolado `ABOUT_US_CONTENT` ([landing-content.contract.md](./contracts/landing-content.contract.md)), apresenta o propósito do projeto de forma publicável e reserva o espaço da história futura sem `"Lorem ipsum"` nem marcações técnicas.

### Scenario 4 — Redirecionamento de usuário autenticado e acesso dedicado via `/sobre`
- **Action**: Simular sessão autenticada válida (via adapter/mock de contrato e via conta Google no Supabase quando configurado) e acessar `/` e `/sobre`.
- **Expected Outcome** (FR-003, [routes-and-session.contract.md](./contracts/routes-and-session.contract.md)):
  - `/` redireciona no servidor (`307`) diretamente para `/listas`.
  - `/sobre` permanece acessível (HTTP `200`), exibindo **"Ir para minhas listas"** (`/listas`) como ação principal em vez de `"Criar conta"`.

### Scenario 5 — Degradação segura quando o Supabase estiver indisponível ou lento
- **Action**: Simular timeout (> `1500ms`) ou erro no cliente Supabase de sessão ao acessar `/` com cookie presente.
- **Expected Outcome** (FR-006):
  - O leitor de sessão retorna `{ status: "unavailable" }` sem lançar exceção não tratada.
  - `/` renderiza normalmente no modo visitante padrão, sem tela de erro bloqueante.

### Scenario 6 — Conformidade estrita com a Constituição v1.4.0 (Modo Claro, Zero Inglês, WCAG 2.1 AA)
- **Action**: Executar auditoria automatizada com `colorScheme: "dark"` simulado no navegador, verificação de vocabulário (`findForbiddenUiTerms`) e varredura `@axe-core/playwright`.
- **Expected Outcome** (FR-005, SC-003, SC-005):
  - Página permanece estritamente em **Modo Claro** (`#F8F6F2` de fundo, `#1F1D1B` de texto, `color-scheme: light`).
  - Zero termos proibidos em inglês em todo o texto renderizado, `alt` e `aria-label`.
  - Zero violações críticas ou sérias no `axe-core` (WCAG 2.1 AA), foco visível via teclado e fonte `Plus Jakarta Sans` ativa.

### Scenario 7 — Integridade de links (Zero 404 na revisão visual)
- **Action**: Acionar cada destino linkado a partir de `/` e `/sobre` (`/entrar`, `/produtos`, `/inflacao`, `/listas`, `/perfil`).
- **Expected Outcome**:
  - Todas as rotas respondem HTTP `200` com telas provisórias coerentes em Português do Brasil (e `/entrar` exibindo exclusivamente opção de acesso com Google, sem formulário de e-mail/senha).

---

## 5. Vercel Preview Deployment Verification

1. Conectar o repositório a um projeto na **Vercel** (configurado via `vercel.json` na raiz ou Root Directory `apps/web`).
2. Acionar um **Preview Deployment** (sem necessidade de configurar variáveis SMTP; variáveis Supabase opcionais para inspeção visual inicial).
3. Abrir a URL de Preview em um smartphone real (Android/iOS) sob rede móvel para confirmar:
   - Identidade visual *Mercado de Bairro* (cores, tipografia `Plus Jakarta Sans`, cartões e botões);
   - Tempo de carregamento acima da dobra (`LCP <= 2.5s`) e estabilidade visual (`CLS <= 0.1`);
   - Conforto de toque e leitura em tela real antes de autorizar a próxima onda de funcionalidades.
