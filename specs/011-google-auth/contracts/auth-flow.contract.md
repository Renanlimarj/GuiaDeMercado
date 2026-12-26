# Auth Flow, Pure Helpers & Route Protection Contract (`011-google-auth`)

**Date**: 2026-12-26

---

## 1. Pure Auth Helpers (`@guiadesupermercados/social`)

- `buildInitialProfileFromGoogle(input: { fullName?: string | null; email?: string | null; avatarUrl?: string | null }): NormalizedProfileSeed`
- `sanitizeAuthRedirectPath(rawNext: string | null): string` (retorna `"/listas"` para qualquer caminho externo ou inválido)
- `mapGoogleAuthErrorToPtBr(errorCode: string | null): { readonly kind: GoogleAuthErrorKind; readonly message: string } | null`

---

## 2. Middleware & Route Protection (`apps/web/src/middleware.ts`)

| Route Pattern | Unauthenticated | Authenticated |
| :--- | :--- | :--- |
| `/`, `/sobre`, `/produtos/*`, `/inflacao`, `/docs-api` | Permite acesso | `/` redireciona para `/listas`; demais permitem acesso |
| `/entrar` | Renderiza tela de entrada com botão Google | Redireciona para `/listas` (ou `next` interno válido) |
| `/listas/*`, `/mercados/*`, `/buscar`, `/perfil/*`, `/cupom`, `/ranking`, `/admin/*` | Redireciona para `/entrar?next=<path>` (quando Supabase configurado) | Permite acesso (e `/admin/*` exige `app_metadata.role === "admin"`) |
| `/auth/callback` | Troca `code` por sessão ou redireciona para `/entrar?erro=...` | Redireciona para `sanitizeAuthRedirectPath(next)` |

---

## 3. UI & Accessibility Contract (`/entrar` & `<SignOutButton />`)

- Modo Claro exclusivo, 100% Português do Brasil (zero inglês visível, zero formulário de e-mail/senha).
- Todos os botões (`"Continuar com o Google"`, `"Sair"`) e links possuem área de toque `>= 44×44px`, foco visível e conformidade WCAG 2.1 AA.
