# Quickstart & Validation Guide: Autenticação Exclusiva com Conta Google (`011-google-auth`)

**Date**: 2026-12-26  
**Spec**: [spec.md](./spec.md)  
**Contract**: [contracts/auth-flow.contract.md](./contracts/auth-flow.contract.md)

---

## 1. Prerequisites

- Variáveis configuradas em `apps/web/.env.local` e na Vercel: `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (zero SMTP).
- Provedor **Google** ativado no Supabase (**Authentication → Providers → Google**) com `http://localhost:3000/auth/callback` e `https://SEU-DOMINIO.vercel.app/auth/callback` nas *Redirect URLs*.
- Migração `0003_google_auth_profile_trigger.sql` aplicada no Supabase.

## 2. Automated Verification Commands

```bash
npm run test:unit
npm run test:integration
npm run typecheck
npm run lint
npm run format:check
npm run build
npm run test:e2e
```

## 3. End-to-End Scenarios

1. **Primeiro acesso com Google (`SC-001`)**: Acessar `/entrar`, clicar em `"Continuar com o Google"`, autorizar conta nova e confirmar criação automática em `public.profiles` (`display_name` + `handle` único) e redirecionamento para `/listas`.
2. **Proteção de rota e retorno (`SC-002`)**: Sem sessão, tentar abrir `/listas/semana`; confirmar redirecionamento para `/entrar?next=%2Flistas%2Fsemana` e retorno automático após login; validar que `?next=https://externo.com` cai em `/listas`.
3. **Cancelamento / erro (`SC-004`)**: Acessar `/auth/callback?error=access_denied` ou `/entrar?erro=cancelado` e confirmar mensagem amigável em pt-BR sem travamento.
4. **Encerramento de sessão**: Em `/perfil`, clicar em `"Sair"` e confirmar limpeza da sessão e redirecionamento para `/entrar`.
5. **Acessibilidade & Modo Claro (`SC-003`)**: Verificar `320px`–`1280px` sem rolagem horizontal, `>= 44×44px`, 0 termos em inglês e `axe-core` limpo.
