# Phase 1 Data Model: Guia de Supermercados (Supabase Postgres + RLS)

**Date**: 2026-12-26  
**Scope**: Esquema relacional completo em Supabase Postgres cobrindo `001`–`008` e `010`.

---

## 1. Identidade, Social & Favoritos (`002`)

### `profiles`
- `id` (`uuid`, PK, FK → `auth.users.id` ON DELETE CASCADE)
- `display_name` (`text`, NOT NULL, `char_length(trim(display_name)) BETWEEN 2 AND 80`)
- `handle` (`text`, NOT NULL, UNIQUE case-insensitive via `lower(handle)`, regex `^[a-z0-9](?:[a-z0-9]|\\.(?=[a-z0-9])|_(?=[a-z0-9])){1,28}[a-z0-9]$`)
- `visibility` (`text`, NOT NULL, CHECK `IN ('public', 'private')`, DEFAULT `'public'`)
- `bio` (`text`, CHECK `char_length(bio) <= 160`)
- `locality` (`text`, CHECK `char_length(locality) <= 80`)
- `avatar_url` (`text`)
- `created_at` (`timestamptz`, NOT NULL, DEFAULT `now()`)
- `updated_at` (`timestamptz`, NOT NULL, DEFAULT `now()`)

### `follows`
- `follower_id` (`uuid`, NOT NULL, FK → `profiles.id` ON DELETE CASCADE)
- `followed_id` (`uuid`, NOT NULL, FK → `profiles.id` ON DELETE CASCADE)
- `status` (`text`, NOT NULL, CHECK `IN ('approved', 'pending')`)
- `created_at` (`timestamptz`, NOT NULL, DEFAULT `now()`)
- `approved_at` (`timestamptz`)
- **Constraints**: PK `(follower_id, followed_id)`, CHECK `follower_id <> followed_id`.

### `activity_entries`
- `id` (`uuid`, PK, DEFAULT `gen_random_uuid()`)
- `user_id` (`uuid`, NOT NULL, FK → `profiles.id` ON DELETE CASCADE)
- `action_type` (`text`, NOT NULL, CHECK `IN ('product', 'favorite_supermarket', 'connection', 'shopping_completed')`)
- `target_summary` (`text`, NOT NULL)
- `metadata` (`jsonb`, NOT NULL, DEFAULT `'{}'`)
- `created_at` (`timestamptz`, NOT NULL, DEFAULT `now()`)

---

## 2. Supermercados, Check-in & Avaliações (`002`, `005`, `006`, `007`)

### `supermarkets`
- `id` (`uuid`, PK, DEFAULT `gen_random_uuid()`)
- `name` (`text`, NOT NULL, `char_length(trim(name)) BETWEEN 2 AND 100`)
- `chain` (`text`, CHECK `char_length(chain) <= 60`)
- `uf` (`char(2)`, NOT NULL)
- `macro_region` (`text`, NOT NULL, CHECK `IN ('Norte', 'Nordeste', 'Centro-Oeste', 'Sudeste', 'Sul')`)
- `city` (`text`, CHECK `char_length(city) <= 80`)
- `neighborhood` (`text`, CHECK `char_length(neighborhood) <= 80`)
- `short_address` (`text`)
- `latitude` (`double precision`), `longitude` (`double precision`)
- `curation_status` (`text`, NOT NULL, CHECK `IN ('verified', 'pending_review', 'merged')`, DEFAULT `'pending_review'`)
- `merged_into_id` (`uuid`, FK → `supermarkets.id`)
- `created_by` (`uuid`, FK → `profiles.id`)
- `created_at` (`timestamptz`, NOT NULL, DEFAULT `now()`)

### `favorite_supermarkets`
- `id` (`uuid`, PK, DEFAULT `gen_random_uuid()`)
- `user_id` (`uuid`, NOT NULL, FK → `profiles.id` ON DELETE CASCADE)
- `supermarket_id` (`uuid`, NOT NULL, FK → `supermarkets.id` ON DELETE CASCADE)
- `created_at` (`timestamptz`, NOT NULL, DEFAULT `now()`)
- **Constraints**: UNIQUE `(user_id, supermarket_id)`, trigger/RPC enforcing max **20** favorites per user.

### `checkins`
- `id` (`uuid`, PK, DEFAULT `gen_random_uuid()`)
- `user_id` (`uuid`, NOT NULL, FK → `profiles.id` ON DELETE CASCADE)
- `supermarket_id` (`uuid`, NOT NULL, FK → `supermarkets.id`)
- `shopping_list_id` (`uuid`)
- `status` (`text`, NOT NULL, CHECK `IN ('active', 'completed', 'cancelled')`, DEFAULT `'active'`)
- `selection_source` (`text`, NOT NULL, CHECK `IN ('gps', 'favorites', 'search', 'new_supermarket')`)
- `started_at` (`timestamptz`, NOT NULL, DEFAULT `now()`)
- `ended_at` (`timestamptz`)

### `supermarket_ratings` (`005`)
- `id` (`uuid`, PK, DEFAULT `gen_random_uuid()`)
- `user_id` (`uuid`, NOT NULL, FK → `profiles.id` ON DELETE CASCADE)
- `supermarket_id` (`uuid`, NOT NULL, FK → `supermarkets.id` ON DELETE CASCADE)
- `rating` (`smallint`, NOT NULL, CHECK `rating BETWEEN 1 AND 5`)
- `created_at` (`timestamptz`, NOT NULL, DEFAULT `now()`)
- `updated_at` (`timestamptz`, NOT NULL, DEFAULT `now()`)
- **Constraints**: UNIQUE `(user_id, supermarket_id)`, zero comment columns; RLS/RPC enforces `EXISTS (SELECT 1 FROM checkins c WHERE c.user_id = auth.uid() AND c.supermarket_id = supermarket_id AND c.status IN ('active', 'completed'))`.

---

## 3. Catálogo de Produtos (`001`)

### `products`
- `id` (`uuid`, PK, DEFAULT `gen_random_uuid()`)
- `ean` (`text`, UNIQUE, nullable *only* when `is_non_ean = true`)
- `is_non_ean` (`boolean`, NOT NULL, DEFAULT `false`)
- `default_price_basis` (`text`, NOT NULL, CHECK `IN ('per_item', 'per_kg')`, DEFAULT `'per_item'`)
- `name` (`text`, NOT NULL, `char_length(trim(name)) BETWEEN 2 AND 150`)
- `normalized_name` (`text`, NOT NULL)
- `category` (`text`, NOT NULL, CHECK `IN ('Mercearia', 'Hortifrúti', 'Açougue e Peixaria', 'Padaria e Confeitaria', 'Frios e Laticínios', 'Bebidas', 'Congelados', 'Higiene Pessoal', 'Limpeza', 'Utilidades Domésticas', 'Pet Shop', 'Bebês', 'Outros')`)
- `net_quantity` (`numeric(10,3)`, NOT NULL, CHECK `net_quantity > 0`)
- `unit` (`text`, NOT NULL, CHECK `IN ('g', 'kg', 'ml', 'L', 'un')`)
- `brand` (`text`, CHECK `char_length(brand) <= 80`)
- `packaging_type` (`text`, CHECK `IN ('Pacote', 'Caixa', 'Garrafa', 'Lata', 'Pote', 'Sachê', 'Bandeja', 'Frasco', 'Saco', 'Unidade', 'Outra')`)
- `description` (`text`, CHECK `char_length(description) <= 500`)
- `image_url` (`text`)
- `status` (`text`, NOT NULL, CHECK `IN ('active', 'inactive')`, DEFAULT `'active'`)
- `created_by` (`uuid`, FK → `profiles.id`)
- `created_at` (`timestamptz`, NOT NULL, DEFAULT `now()`)
- `updated_at` (`timestamptz`, NOT NULL, DEFAULT `now()`)
- **Constraints**: UNIQUE `(category, normalized_name)` WHERE `is_non_ean = true`; RLS allows `is_non_ean = true` inserts/updates **only** when `(auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'`.

---

## 4. Listas de Compras, Preços & Pontuação (`003`, `004`, `010`)

### `shopping_lists`
- `id` (`uuid`, PK, DEFAULT `gen_random_uuid()`)
- `user_id` (`uuid`, NOT NULL, FK → `profiles.id` ON DELETE CASCADE)
- `title` (`text`, NOT NULL)
- `status` (`text`, NOT NULL, CHECK `IN ('draft', 'shopping', 'completed')`, DEFAULT `'draft'`)
- `checkin_supermarket_id` (`uuid`, FK → `supermarkets.id`)
- `checkin_at` (`timestamptz`)
- `completed_at` (`timestamptz`)
- `created_at` (`timestamptz`, NOT NULL, DEFAULT `now()`)
- `updated_at` (`timestamptz`, NOT NULL, DEFAULT `now()`)

### `shopping_list_items`
- `id` (`uuid`, PK, DEFAULT `gen_random_uuid()`)
- `list_id` (`uuid`, NOT NULL, FK → `shopping_lists.id` ON DELETE CASCADE)
- `item_type` (`text`, NOT NULL, CHECK `IN ('catalog', 'adhoc')`)
- `product_id` (`uuid`, FK → `products.id`)
- `adhoc_name` (`text`, CHECK `adhoc_name IS NULL OR char_length(trim(adhoc_name)) BETWEEN 2 AND 100`)
- `category` (`text`, NOT NULL)
- `planned_qty` (`text`)
- `note` (`text`, CHECK `char_length(note) <= 120`)
- `status` (`text`, NOT NULL, CHECK `IN ('pending', 'completed')`, DEFAULT `'pending'`)
- `recorded_price_cents` (`integer`, CHECK `recorded_price_cents IS NULL OR recorded_price_cents > 0`)
- `price_basis` (`text`, NOT NULL, CHECK `IN ('per_item', 'per_kg')`, DEFAULT `'per_item'`)
- `client_mutation_id` (`uuid`)
- `completed_at` (`timestamptz`)
- **Constraints**: UNIQUE `(list_id, product_id)` WHERE `product_id IS NOT NULL`.

### `price_records` (Compartilhado por `003`, `004`, `007`, `008`, `010`)
- `id` (`uuid`, PK, DEFAULT `gen_random_uuid()`)
- `product_id` (`uuid`, NOT NULL, FK → `products.id`)
- `supermarket_id` (`uuid`, NOT NULL, FK → `supermarkets.id`)
- `user_id` (`uuid`, FK → `profiles.id`) *(nullable para `source = 'partner_store'`)*
- `partner_id` (`uuid`, FK → `commercial_partners.id`)
- `source` (`text`, NOT NULL, CHECK `IN ('community', 'receipt_qr', 'receipt_ai', 'partner_store')`)
- `price_cents` (`integer`, NOT NULL, CHECK `price_cents > 0`)
- `promo_price_cents` (`integer`, CHECK `promo_price_cents IS NULL OR (promo_price_cents > 0 AND promo_price_cents < price_cents)`)
- `promo_starts_at` (`timestamptz`), `promo_ends_at` (`timestamptz`)
- `availability` (`text`, NOT NULL, CHECK `IN ('available', 'unavailable')`, DEFAULT `'available'`)
- `price_basis` (`text`, NOT NULL, CHECK `IN ('per_item', 'per_kg')`, DEFAULT `'per_item'`)
- `observed_at` (`timestamptz`, NOT NULL, DEFAULT `now()`)
- `created_at` (`timestamptz`, NOT NULL, DEFAULT `now()`)
- `client_mutation_id` (`uuid`, UNIQUE)

### `point_ledger` (`004`)
- `id` (`uuid`, PK, DEFAULT `gen_random_uuid()`)
- `user_id` (`uuid`, NOT NULL, FK → `profiles.id` ON DELETE CASCADE)
- `price_record_id` (`uuid`, NOT NULL, FK → `price_records.id`)
- `product_id` (`uuid`, NOT NULL, FK → `products.id`)
- `product_name_snapshot` (`text`, NOT NULL)
- `supermarket_id` (`uuid`, NOT NULL, FK → `supermarkets.id`)
- `supermarket_name_snapshot` (`text`, NOT NULL)
- `reason` (`text`, NOT NULL, CHECK `IN ('first_price', 'update_or_confirm', 'reversal')`)
- `points` (`integer`, NOT NULL, CHECK `points IN (10, 5, -10, -5)`)
- `reference_date_brt` (`date`, NOT NULL)
- `occurred_at` (`timestamptz`, NOT NULL, DEFAULT `now()`)

---

## 5. Cupom Fiscal (`008`) & Parceiros B2B (`010`)

### `receipt_scan_sessions`, `receipt_extracted_items`, `receipt_scan_quotas` (`008`)
- `receipt_scan_sessions`: `id`, `user_id`, `extraction_method` (`'qr_portal' | 'ai_vision'`), `shopping_list_id`, `supermarket_id`, `purchased_at`, `fiscal_key` (`text`, UNIQUE), `status` (`'processing' | 'reviewing' | 'confirmed' | 'cancelled' | 'failed'`), `temp_storage_paths` (`text[]`), `expires_at` (`timestamptz`, `<= created_at + interval '24 hours'`), `created_at`.
- `receipt_extracted_items`: `id`, `session_id`, `printed_description`, `extracted_ean`, `matched_product_id`, `confidence` (`'high' | 'review' | 'unmatched'`), `price_basis`, `unit_price_cents`, `review_status` (`'included' | 'ignored'`).
- `receipt_scan_quotas`: `user_id` (PK), `day_brt` (`date`), `qr_daily_count` (`int`), `ai_daily_count` (`int`), `month_brt` (`char(7)`), `ai_monthly_count` (`int`).

### `commercial_partners`, `partner_api_credentials`, `price_ingestion_batches` (`010`)
- `commercial_partners`: `id`, `legal_name`, `trade_name`, `cnpj` (UNIQUE), `plan_rate_limit_rpm`, `authorized_store_ids` (`uuid[]`), `status` (`'active' | 'suspended' | 'inactive'`), `created_at`.
- `partner_api_credentials`: `id`, `partner_id`, `label`, `key_prefix`, `key_hash_sha256` (UNIQUE), `scopes` (`text[]`), `authorized_store_ids` (`uuid[]`), `status` (`'active' | 'rotated' | 'revoked'`), `expires_at`, `last_used_at`, `created_at`.
- `price_ingestion_batches`: `id`, `partner_id`, `credential_id`, `idempotency_key`, `total_received`, `accepted_count`, `rejected_count`, `item_errors` (`jsonb`), `processed_at`. *(UNIQUE `(partner_id, idempotency_key)` WHERE `idempotency_key IS NOT NULL`)*.

---

## 6. Views (`security_invoker = true`) & Índices Principais

- **Views**:
  - `supermarket_rating_summaries` (`WITH (security_invoker = true)`): `supermarket_id`, `avg_rating` (`round(avg(rating)::numeric, 1)`), `total_count`, `count_1`..`count_5`.
- **Índices críticos**:
  - `products(ean)`, `products(category, status)`, `products` GIN trigram em `normalized_name` e `brand`;
  - `price_records(product_id, supermarket_id, observed_at DESC)`, `price_records(user_id, observed_at DESC)`, `price_records(supermarket_id, observed_at DESC)`;
  - `point_ledger(user_id, occurred_at DESC)`, `point_ledger(user_id, reference_date_brt)`;
  - `checkins(user_id, started_at DESC)`, `shopping_lists(user_id, updated_at DESC)`.
