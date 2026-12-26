-- Guia de Supermercados: Core Schema (`001`-`008`, `010`)
-- Postgres 15+ (Supabase)

CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE EXTENSION IF NOT EXISTS unaccent;

-- 1. Perfis, Seguidores & Historico Social (002)
CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name text NOT NULL CHECK (char_length(trim(display_name)) BETWEEN 2 AND 80),
  handle text NOT NULL CHECK (handle ~ '^[a-z0-9](?:[a-z0-9]|\\.(?=[a-z0-9])|_(?=[a-z0-9])){1,28}[a-z0-9]$'),
  visibility text NOT NULL DEFAULT 'public' CHECK (visibility IN ('public', 'private')),
  bio text CHECK (bio IS NULL OR char_length(bio) <= 160),
  locality text CHECK (locality IS NULL OR char_length(locality) <= 80),
  avatar_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX idx_profiles_handle_lower ON public.profiles (lower(handle));

CREATE TABLE public.follows (
  follower_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  followed_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  status text NOT NULL CHECK (status IN ('approved', 'pending')),
  created_at timestamptz NOT NULL DEFAULT now(),
  approved_at timestamptz,
  PRIMARY KEY (follower_id, followed_id),
  CHECK (follower_id <> followed_id)
);

CREATE TABLE public.activity_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  action_type text NOT NULL CHECK (action_type IN ('product', 'favorite_supermarket', 'connection', 'shopping_completed')),
  target_summary text NOT NULL,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_activity_user_created ON public.activity_entries (user_id, created_at DESC);

-- 2. Supermercados, Favoritos, Check-ins & Avaliacoes (002, 005, 006, 007)
CREATE TABLE public.supermarkets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (char_length(trim(name)) BETWEEN 2 AND 100),
  chain text CHECK (chain IS NULL OR char_length(chain) <= 60),
  uf char(2) NOT NULL,
  macro_region text NOT NULL CHECK (macro_region IN ('Norte', 'Nordeste', 'Centro-Oeste', 'Sudeste', 'Sul')),
  city text CHECK (city IS NULL OR char_length(city) <= 80),
  neighborhood text CHECK (neighborhood IS NULL OR char_length(neighborhood) <= 80),
  short_address text,
  latitude double precision,
  longitude double precision,
  curation_status text NOT NULL DEFAULT 'pending_review' CHECK (curation_status IN ('verified', 'pending_review', 'merged')),
  merged_into_id uuid REFERENCES public.supermarkets(id),
  created_by uuid REFERENCES public.profiles(id),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_supermarkets_uf_city ON public.supermarkets (uf, city);

CREATE TABLE public.favorite_supermarkets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  supermarket_id uuid NOT NULL REFERENCES public.supermarkets(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, supermarket_id)
);

CREATE OR REPLACE FUNCTION public.enforce_max_favorite_supermarkets()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
AS $$
BEGIN
  IF (SELECT count(*) FROM public.favorite_supermarkets WHERE user_id = NEW.user_id) >= 20 THEN
    RAISE EXCEPTION 'Limite maximo de 20 supermercados favoritos atingido.';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_max_favorite_supermarkets
BEFORE INSERT ON public.favorite_supermarkets
FOR EACH ROW EXECUTE FUNCTION public.enforce_max_favorite_supermarkets();

CREATE TABLE public.checkins (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  supermarket_id uuid NOT NULL REFERENCES public.supermarkets(id),
  shopping_list_id uuid,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'cancelled')),
  selection_source text NOT NULL CHECK (selection_source IN ('gps', 'favorites', 'search', 'new_supermarket')),
  started_at timestamptz NOT NULL DEFAULT now(),
  ended_at timestamptz
);

CREATE INDEX idx_checkins_user_started ON public.checkins (user_id, started_at DESC);

CREATE TABLE public.supermarket_ratings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  supermarket_id uuid NOT NULL REFERENCES public.supermarkets(id) ON DELETE CASCADE,
  rating smallint NOT NULL CHECK (rating BETWEEN 1 AND 5),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, supermarket_id)
);

CREATE VIEW public.supermarket_rating_summaries
WITH (security_invoker = true) AS
SELECT
  supermarket_id,
  round(avg(rating)::numeric, 1) AS avg_rating,
  count(*)::integer AS total_count,
  count(*) FILTER (WHERE rating = 1)::integer AS count_1,
  count(*) FILTER (WHERE rating = 2)::integer AS count_2,
  count(*) FILTER (WHERE rating = 3)::integer AS count_3,
  count(*) FILTER (WHERE rating = 4)::integer AS count_4,
  count(*) FILTER (WHERE rating = 5)::integer AS count_5
FROM public.supermarket_ratings
GROUP BY supermarket_id;

-- 3. Catalogo de Produtos (001)
CREATE TABLE public.products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ean text UNIQUE,
  is_non_ean boolean NOT NULL DEFAULT false,
  default_price_basis text NOT NULL DEFAULT 'per_item' CHECK (default_price_basis IN ('per_item', 'per_kg')),
  name text NOT NULL CHECK (char_length(trim(name)) BETWEEN 2 AND 150),
  normalized_name text NOT NULL,
  category text NOT NULL CHECK (category IN (
    'Mercearia', 'Hortifrúti', 'Açougue e Peixaria', 'Padaria e Confeitaria',
    'Frios e Laticínios', 'Bebidas', 'Congelados', 'Higiene Pessoal',
    'Limpeza', 'Utilidades Domésticas', 'Pet Shop', 'Bebês', 'Outros'
  )),
  net_quantity numeric(10,3) NOT NULL CHECK (net_quantity > 0),
  unit text NOT NULL CHECK (unit IN ('g', 'kg', 'ml', 'L', 'un')),
  brand text CHECK (brand IS NULL OR char_length(brand) <= 80),
  packaging_type text CHECK (packaging_type IS NULL OR packaging_type IN (
    'Pacote', 'Caixa', 'Garrafa', 'Lata', 'Pote', 'Sachê', 'Bandeja', 'Frasco', 'Saco', 'Unidade', 'Outra'
  )),
  description text CHECK (description IS NULL OR char_length(description) <= 500),
  image_url text,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
  created_by uuid REFERENCES public.profiles(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK ((is_non_ean = false AND ean IS NOT NULL) OR (is_non_ean = true AND ean IS NULL))
);

CREATE UNIQUE INDEX idx_products_non_ean_unique ON public.products (category, normalized_name) WHERE is_non_ean = true;
CREATE INDEX idx_products_category_status ON public.products (category, status);
CREATE INDEX idx_products_name_trgm ON public.products USING gin (normalized_name gin_trgm_ops);

-- 4. Listas de Compras, Parceiros B2B, Precos & Pontuacao (003, 004, 010)
CREATE TABLE public.commercial_partners (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  legal_name text NOT NULL,
  trade_name text NOT NULL,
  cnpj text NOT NULL UNIQUE,
  plan_rate_limit_rpm integer NOT NULL DEFAULT 120 CHECK (plan_rate_limit_rpm > 0),
  authorized_store_ids uuid[] NOT NULL DEFAULT '{}'::uuid[],
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended', 'inactive')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.partner_api_credentials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  partner_id uuid NOT NULL REFERENCES public.commercial_partners(id) ON DELETE CASCADE,
  label text NOT NULL,
  key_prefix text NOT NULL,
  key_hash_sha256 text NOT NULL UNIQUE,
  scopes text[] NOT NULL DEFAULT '{}'::text[],
  authorized_store_ids uuid[] NOT NULL DEFAULT '{}'::uuid[],
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'rotated', 'revoked')),
  expires_at timestamptz,
  last_used_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.price_ingestion_batches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  partner_id uuid NOT NULL REFERENCES public.commercial_partners(id) ON DELETE CASCADE,
  credential_id uuid NOT NULL REFERENCES public.partner_api_credentials(id),
  idempotency_key text,
  total_received integer NOT NULL,
  accepted_count integer NOT NULL,
  rejected_count integer NOT NULL,
  item_errors jsonb NOT NULL DEFAULT '[]'::jsonb,
  processed_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX idx_partner_batch_idempotency
  ON public.price_ingestion_batches (partner_id, idempotency_key)
  WHERE idempotency_key IS NOT NULL;

CREATE TABLE public.shopping_lists (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title text NOT NULL,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'shopping', 'completed')),
  checkin_supermarket_id uuid REFERENCES public.supermarkets(id),
  checkin_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_shopping_lists_user_updated ON public.shopping_lists (user_id, updated_at DESC);

CREATE TABLE public.shopping_list_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  list_id uuid NOT NULL REFERENCES public.shopping_lists(id) ON DELETE CASCADE,
  item_type text NOT NULL CHECK (item_type IN ('catalog', 'adhoc')),
  product_id uuid REFERENCES public.products(id),
  adhoc_name text CHECK (adhoc_name IS NULL OR char_length(trim(adhoc_name)) BETWEEN 2 AND 100),
  category text NOT NULL,
  planned_qty text,
  note text CHECK (note IS NULL OR char_length(note) <= 120),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed')),
  recorded_price_cents integer CHECK (recorded_price_cents IS NULL OR recorded_price_cents > 0),
  price_basis text NOT NULL DEFAULT 'per_item' CHECK (price_basis IN ('per_item', 'per_kg')),
  client_mutation_id uuid,
  completed_at timestamptz
);

CREATE UNIQUE INDEX idx_list_item_unique_product
  ON public.shopping_list_items (list_id, product_id)
  WHERE product_id IS NOT NULL;

CREATE TABLE public.price_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.products(id),
  supermarket_id uuid NOT NULL REFERENCES public.supermarkets(id),
  user_id uuid REFERENCES public.profiles(id),
  partner_id uuid REFERENCES public.commercial_partners(id),
  source text NOT NULL CHECK (source IN ('community', 'receipt_qr', 'receipt_ai', 'partner_store')),
  price_cents integer NOT NULL CHECK (price_cents > 0),
  promo_price_cents integer CHECK (promo_price_cents IS NULL OR (promo_price_cents > 0 AND promo_price_cents < price_cents)),
  promo_starts_at timestamptz,
  promo_ends_at timestamptz,
  availability text NOT NULL DEFAULT 'available' CHECK (availability IN ('available', 'unavailable')),
  price_basis text NOT NULL DEFAULT 'per_item' CHECK (price_basis IN ('per_item', 'per_kg')),
  observed_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  client_mutation_id uuid UNIQUE
);

CREATE INDEX idx_prices_product_market_obs ON public.price_records (product_id, supermarket_id, observed_at DESC);
CREATE INDEX idx_prices_user_obs ON public.price_records (user_id, observed_at DESC);
CREATE INDEX idx_prices_market_obs ON public.price_records (supermarket_id, observed_at DESC);

CREATE TABLE public.point_ledger (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  price_record_id uuid NOT NULL REFERENCES public.price_records(id),
  product_id uuid NOT NULL REFERENCES public.products(id),
  product_name_snapshot text NOT NULL,
  supermarket_id uuid NOT NULL REFERENCES public.supermarkets(id),
  supermarket_name_snapshot text NOT NULL,
  reason text NOT NULL CHECK (reason IN ('first_price', 'update_or_confirm', 'reversal')),
  points integer NOT NULL CHECK (points IN (10, 5, -10, -5)),
  reference_date_brt date NOT NULL,
  occurred_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_point_ledger_user_occ ON public.point_ledger (user_id, occurred_at DESC);
CREATE INDEX idx_point_ledger_user_date ON public.point_ledger (user_id, reference_date_brt);

-- 5. Cupom Fiscal (008)
CREATE TABLE public.receipt_scan_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  extraction_method text NOT NULL CHECK (extraction_method IN ('qr_portal', 'ai_vision')),
  shopping_list_id uuid REFERENCES public.shopping_lists(id),
  supermarket_id uuid REFERENCES public.supermarkets(id),
  purchased_at timestamptz,
  fiscal_key text UNIQUE,
  status text NOT NULL DEFAULT 'processing' CHECK (status IN ('processing', 'reviewing', 'confirmed', 'cancelled', 'failed')),
  temp_storage_paths text[] NOT NULL DEFAULT '{}'::text[],
  expires_at timestamptz NOT NULL DEFAULT (now() + interval '24 hours'),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.receipt_extracted_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid NOT NULL REFERENCES public.receipt_scan_sessions(id) ON DELETE CASCADE,
  printed_description text NOT NULL,
  extracted_ean text,
  matched_product_id uuid REFERENCES public.products(id),
  confidence text NOT NULL CHECK (confidence IN ('high', 'review', 'unmatched')),
  price_basis text NOT NULL DEFAULT 'per_item' CHECK (price_basis IN ('per_item', 'per_kg')),
  unit_price_cents integer NOT NULL CHECK (unit_price_cents > 0),
  review_status text NOT NULL DEFAULT 'included' CHECK (review_status IN ('included', 'ignored'))
);

CREATE TABLE public.receipt_scan_quotas (
  user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  day_brt date NOT NULL,
  qr_daily_count integer NOT NULL DEFAULT 0,
  ai_daily_count integer NOT NULL DEFAULT 0,
  month_brt char(7) NOT NULL,
  ai_monthly_count integer NOT NULL DEFAULT 0
);
