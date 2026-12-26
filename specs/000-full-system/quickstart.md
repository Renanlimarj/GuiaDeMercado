# Quickstart & Validation Guide: Guia de Supermercados (Sistema Completo)

**Date**: 2026-12-26  
**Scope**: Validação incremental por ondas (`Onda 1`, `Onda 2`, `Onda 3`) sobre a base `009-main-landing-page`.

---

## 1. Prerequisites & Environment

- **Node.js** `>= 20` / **npm** `>= 10` e **Supabase CLI** (para migrações locais e testes de RLS).
- **Variáveis de ambiente (`apps/web/.env.local` e Vercel)**:
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
  - `SUPABASE_SECRET_KEY` *(uso exclusivo no servidor para `/api/v1/parceiros/*` e limpeza de Storage; jamais expor em `NEXT_PUBLIC_*`)*
  - `RECEIPT_AI_API_KEY` *(opcional — usada apenas no fallback de Visão IA da Onda 2)*
  - **Zero variáveis SMTP** (autenticação exclusiva com Google OAuth configurada no painel do Supabase).

---

## 2. Standard Verification Commands

```bash
# Migrações & checagem de segurança Supabase (após iniciar banco local)
supabase db reset
supabase db advisors

# Portões estáticos e suítes TDD em todo o monorepo
npm run typecheck
npm run lint
npm run format:check
npm run test:unit          # Todos os pacotes puros em packages/*
npm run test:integration   # Contratos Supabase/RLS, componentes e vitest-axe
npm run build
npm run test:e2e           # Fluxos mobile-first (320px/360px/375px) + desktop (1280px)
```

---

## 3. End-to-End Validation Scenarios by Wave

### Onda 1 — Núcleo de Uso Diário (`002`, `006`, `001`, `003`)
1. **Login exclusivo com Google**: Acessar `/entrar`, autenticar via Google OAuth, criar `@handle` em `/perfil` e confirmar redirecionamento automático de `/` para `/listas`.
2. **Catálogo & Câmera EAN (`001`)**: Escanear EAN-13 válido pela câmera (ou digitar manualmente com fallback), validar rejeição de prefixo `2` e confirmar que usuários comuns não criam itens sem EAN enquanto `/admin` cria.
3. **Check-in GPS & Compra Offline (`006` + `003`)**: Montar lista por categorias em `/listas`, iniciar compra com check-in (`<= 2 km` / destaque `<= 150 m`), desconectar rede no Playwright (`offline: true`), marcar itens com preço/kg e desfazer, reconectar e validar sincronização idempotente com 0% de perda.

### Onda 2 — Engajamento & Inteligência (`005`, `004`, `007`, `008`)
4. **Avaliação sem comentários (`005`)**: Confirmar bloqueio de nota 1–5 antes do check-in e liberação imediata após check-in, sem nenhum campo de texto livre.
5. **Pontuação & Privacidade (`004`)**: Validar `+10` (primeiro preço), `+5` (atualização/confirmação), cooldown `24 h`, teto `100 pts/dia` BRT, estorno ao desfazer item e omissão de perfis `Privado` na visão pública `"Mais ativos"`.
6. **Inflação IBGE (`007`)**: Verificar série mensal Jevons, imputação de até 3 meses, Laspeyres Modificado e encadeamento multiplicativo em `/inflacao` com filtros UF/Cidade/Bairro/Supermercado e aviso `"Amostra reduzida"`.
7. **Cupom Fiscal (`008`)**: Escanear QR Code NFC-e primeiro; acionar fallback de Visão IA (1–5 fotos) com cota `3/dia` e `15/mês`, revisão obrigatória, exclusão imediata de imagens e descarte de CPF/cartão (LGPD).

### Onda 3 — Monetização B2B (`010`)
8. **API Parceiros (`010`)**: Gerar chave de API em `/admin`, enviar `POST /api/v1/parceiros/precos/lote` com lote de até 1.000 itens + `idempotencyKey`, confirmar exibição de `"Oferta informada pela loja"` no app, isolamento de loja entre parceiros e `0` pontuação `004` / `0` alteração na Inflação Pessoal `007`.
