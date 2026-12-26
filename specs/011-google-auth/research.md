# Phase 0 Research: Autenticação Exclusiva com Conta Google (`011-google-auth`)

**Date**: 2026-12-26  
**Feature**: [spec.md](./spec.md)

## 1. Provisionamento Automático de Perfil no Primeiro Acesso

- **Decision**: Criar uma função trigger `public.handle_new_auth_user()` (`SECURITY DEFINER`, `SET search_path = ''`) acionada em `AFTER INSERT ON auth.users` via migração SQL `0003_google_auth_profile_trigger.sql`, com `ON CONFLICT (id) DO NOTHING` e backfill idempotente para usuários já existentes.
- **Rationale**:
  - Todas as tabelas de domínio (`shopping_lists`, `checkins`, `price_records`, `favorite_supermarkets`) referenciam `public.profiles(id)` por chave estrangeira.
  - Garantir a criação atômica do perfil no mesmo instante em que o usuário entra com o Google elimina condições de corrida entre o callback OAuth e o redirecionamento imediato para `/listas`.
  - Define `SET search_path = ''` atendendo às recomendações de segurança do Supabase Postgres.
- **Alternatives considered**:
  - *Criar perfil apenas no cliente após o login*: Rejeitado porque falhas de rede após o redirect deixariam o usuário autenticado sem linha em `public.profiles`, quebrando operações subsequentes.

## 2. Proteção de Rotas, Renovação de Sessão e Preservação de Destino

- **Decision**: Adicionar `apps/web/src/middleware.ts` com `@supabase/ssr` (`createServerClient` + `supabase.auth.getUser()`):
  - Renova cookies de sessão em requisições autenticadas;
  - Redireciona visitantes sem sessão de rotas privadas (`/listas`, `/mercados`, `/buscar`, `/perfil`, `/cupom`, `/admin`) para `/entrar?next=<caminho_interno>`;
  - Redireciona usuários já autenticados que acessem `/entrar` para `/listas`;
  - Mantém degradação segura (sem bloqueio) quando as variáveis do Supabase não estiverem configuradas (ex.: ambientes de teste local isolado).
- **Rationale**: Centraliza a verificação de sessão na borda antes da renderização das páginas protegidas, valida sempre via `getUser()` (nunca confiando em `getSession()` isolado) e preserva o caminho interno original.
- **Alternatives considered**:
  - *Checar sessão manualmente em cada `page.tsx`*: Rejeitado por duplicar lógica em dezenas de rotas e não renovar cookies de sessão em páginas estáticas/client.

## 3. Tratamento de Cancelamentos, Erros OAuth e Botão "Sair"

- **Decision**:
  - Criar mapeador puro `mapGoogleAuthErrorToPtBr(errorCode)` em `@guiadesupermercados/social` (ex.: `access_denied` → aviso amigável de cancelamento; demais códigos → mensagem acolhedora pt-BR sem expor detalhes técnicos);
  - Atualizar `/auth/callback` para tratar `?error=` / falhas de `exchangeCodeForSession(code)` redirecionando para `/entrar?erro=...`;
  - Criar componente cliente `<SignOutButton />` com alvo mínimo `44×44px` em `/perfil` invocando `supabase.auth.signOut()` e redirecionando para `/entrar` com `router.refresh()`.
- **Rationale**: Garante 100% de textos em Português do Brasil (zero termos em inglês), recuperação imediata em `< 3s` e conformidade com a Constituição v1.4.0.
