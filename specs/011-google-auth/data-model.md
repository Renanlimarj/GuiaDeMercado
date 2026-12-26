# Phase 1 Data Model: Autenticação Exclusiva com Conta Google (`011-google-auth`)

**Date**: 2026-12-26  
**Spec**: [spec.md](./spec.md)

> **Note**: Reaproveita a tabela `public.profiles` já criada em `0001_core_schema.sql` e adiciona o provisionamento automático no primeiro acesso via Google (`0003_google_auth_profile_trigger.sql`).

---

## 1. `InitialGoogleProfileInput` & `NormalizedProfileSeed` (`packages/social`)

| Field | Type | Constraints / Validation Rules |
| :--- | :--- | :--- |
| `fullName` | `string \| null \| undefined` | Normalizado para `displayName` entre **2 e 80 caracteres**; fallback `"Comprador"` se ausente ou curto demais. |
| `email` | `string \| null \| undefined` | Usado apenas como fonte secundária para sugerir o `@identificador` inicial caso o nome esteja ausente (nunca exposto publicamente). |
| `avatarUrl` | `string \| null \| undefined` | URL pública opcional da foto do Google (`https://...`). |
| `handle` | `string` | Normalizado em minúsculas (`[a-z0-9._]`, **3 a 30 caracteres**), sem pontos consecutivos ou nas extremidades; em colisão recebe sufixo numérico único. |
| `visibility` | `"public"` | Padrão inicial no primeiro acesso (editável em `/perfil`). |

---

## 2. `GoogleAuthErrorKind` & `AuthRedirectTarget`

- **`GoogleAuthErrorKind`**: `"cancelled" | "exchange_failed" | "missing_config" | "unknown"`
  - `"cancelled"` (ex.: `access_denied`): *"Você cancelou a entrada com o Google. Quando quiser, toque abaixo para tentar novamente."*
  - `"exchange_failed"` / `"unknown"`: *"Não foi possível concluir seu acesso com o Google agora. Tente novamente em instantes."*
  - `"missing_config"`: *"Conexão com o serviço de acesso ainda não configurada neste ambiente."*
- **`AuthRedirectTarget`**: Caminho interno validado (`startsWith("/") && !startsWith("//") && !includes("\\")`); qualquer URL externa ou inválida cai para `"/listas"`.

---

## 3. Trigger Postgres (`0003_google_auth_profile_trigger.sql`)

- **`public.handle_new_auth_user()`**:
  - `SECURITY DEFINER`, `SET search_path = ''`;
  - Executado em `AFTER INSERT ON auth.users`;
  - Insere em `public.profiles (id, display_name, handle, visibility, avatar_url)` com `ON CONFLICT (id) DO NOTHING`, garantindo unicidade de `lower(handle)` via loop de sufixo numérico.
