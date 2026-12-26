-- Guia de Supermercados: Row-Level Security Policies (0002_rls_policies.sql)

-- Enable RLS on every exposed table
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.follows ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.supermarkets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.favorite_supermarkets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.checkins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.supermarket_ratings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.commercial_partners ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.partner_api_credentials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.price_ingestion_batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shopping_lists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shopping_list_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.price_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.point_ledger ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.receipt_scan_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.receipt_extracted_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.receipt_scan_quotas ENABLE ROW LEVEL SECURITY;

-- Profiles (publicly readable basic card; owner manages own profile)
CREATE POLICY "profiles_select_all" ON public.profiles
  FOR SELECT TO anon, authenticated USING (true);

CREATE POLICY "profiles_insert_own" ON public.profiles
  FOR INSERT TO authenticated WITH CHECK ((select auth.uid()) = id);

CREATE POLICY "profiles_update_own" ON public.profiles
  FOR UPDATE TO authenticated
  USING ((select auth.uid()) = id)
  WITH CHECK ((select auth.uid()) = id);

-- Follows
CREATE POLICY "follows_select_involved_or_public" ON public.follows
  FOR SELECT TO authenticated
  USING (
    (select auth.uid()) = follower_id
    OR (select auth.uid()) = followed_id
    OR (
      status = 'approved'
      AND EXISTS (
        SELECT 1 FROM public.profiles p WHERE p.id = followed_id AND p.visibility = 'public'
      )
    )
  );

CREATE POLICY "follows_insert_own" ON public.follows
  FOR INSERT TO authenticated WITH CHECK ((select auth.uid()) = follower_id);

CREATE POLICY "follows_update_target" ON public.follows
  FOR UPDATE TO authenticated
  USING ((select auth.uid()) = followed_id)
  WITH CHECK ((select auth.uid()) = followed_id);

CREATE POLICY "follows_delete_involved" ON public.follows
  FOR DELETE TO authenticated
  USING ((select auth.uid()) = follower_id OR (select auth.uid()) = followed_id);

-- Activity entries (respect profile visibility)
CREATE POLICY "activity_select_visible" ON public.activity_entries
  FOR SELECT TO authenticated
  USING (
    (select auth.uid()) = user_id
    OR EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = user_id AND p.visibility = 'public')
    OR EXISTS (
      SELECT 1 FROM public.follows f
      WHERE f.followed_id = user_id AND f.follower_id = (select auth.uid()) AND f.status = 'approved'
    )
  );

CREATE POLICY "activity_insert_own" ON public.activity_entries
  FOR INSERT TO authenticated WITH CHECK ((select auth.uid()) = user_id);

-- Supermarkets
CREATE POLICY "supermarkets_select_all" ON public.supermarkets
  FOR SELECT TO anon, authenticated USING (true);

CREATE POLICY "supermarkets_insert_authenticated" ON public.supermarkets
  FOR INSERT TO authenticated WITH CHECK ((select auth.uid()) = created_by);

CREATE POLICY "supermarkets_update_admin" ON public.supermarkets
  FOR UPDATE TO authenticated
  USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  WITH CHECK ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- Favorite supermarkets
CREATE POLICY "favorites_select_visible" ON public.favorite_supermarkets
  FOR SELECT TO authenticated
  USING (
    (select auth.uid()) = user_id
    OR EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = user_id AND p.visibility = 'public')
    OR EXISTS (
      SELECT 1 FROM public.follows f
      WHERE f.followed_id = user_id AND f.follower_id = (select auth.uid()) AND f.status = 'approved'
    )
  );

CREATE POLICY "favorites_manage_own" ON public.favorite_supermarkets
  FOR ALL TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

-- Check-ins (strictly private to owner)
CREATE POLICY "checkins_own_all" ON public.checkins
  FOR ALL TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

-- Supermarket ratings (owner manages; check-in required; strictly aggregated publicly)
CREATE POLICY "ratings_select_all" ON public.supermarket_ratings
  FOR SELECT TO anon, authenticated USING (true);

CREATE POLICY "ratings_insert_checked_in" ON public.supermarket_ratings
  FOR INSERT TO authenticated
  WITH CHECK (
    (select auth.uid()) = user_id
    AND EXISTS (
      SELECT 1 FROM public.checkins c
      WHERE c.user_id = (select auth.uid())
        AND c.supermarket_id = supermarket_id
        AND c.status IN ('active', 'completed')
    )
  );

CREATE POLICY "ratings_update_own" ON public.supermarket_ratings
  FOR UPDATE TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "ratings_delete_own" ON public.supermarket_ratings
  FOR DELETE TO authenticated USING ((select auth.uid()) = user_id);

-- Products (open read; EAN creation for authenticated; non-EAN admin only)
CREATE POLICY "products_select_all" ON public.products
  FOR SELECT TO anon, authenticated USING (true);

CREATE POLICY "products_insert_role_checked" ON public.products
  FOR INSERT TO authenticated
  WITH CHECK (
    (is_non_ean = false AND ean IS NOT NULL)
    OR (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  );

CREATE POLICY "products_update_role_checked" ON public.products
  FOR UPDATE TO authenticated
  USING (
    is_non_ean = false
    OR (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  )
  WITH CHECK (
    is_non_ean = false
    OR (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  );

-- Shopping lists & items (strictly owner)
CREATE POLICY "lists_own_all" ON public.shopping_lists
  FOR ALL TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "list_items_own_all" ON public.shopping_list_items
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.shopping_lists l
      WHERE l.id = list_id AND l.user_id = (select auth.uid())
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.shopping_lists l
      WHERE l.id = list_id AND l.user_id = (select auth.uid())
    )
  );

-- Price records (publicly readable; authenticated users insert their own)
CREATE POLICY "prices_select_all" ON public.price_records
  FOR SELECT TO anon, authenticated USING (true);

CREATE POLICY "prices_insert_own" ON public.price_records
  FOR INSERT TO authenticated
  WITH CHECK ((select auth.uid()) = user_id AND source IN ('community', 'receipt_qr', 'receipt_ai'));

-- Point ledger (owner reads own; server/admin manages reversals)
CREATE POLICY "points_select_visible" ON public.point_ledger
  FOR SELECT TO authenticated
  USING (
    (select auth.uid()) = user_id
    OR EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = user_id AND p.visibility = 'public')
    OR EXISTS (
      SELECT 1 FROM public.follows f
      WHERE f.followed_id = user_id AND f.follower_id = (select auth.uid()) AND f.status = 'approved'
    )
  );

CREATE POLICY "points_insert_own" ON public.point_ledger
  FOR INSERT TO authenticated WITH CHECK ((select auth.uid()) = user_id);

-- Receipt scan sessions, items, quotas (strictly owner)
CREATE POLICY "receipt_sessions_own_all" ON public.receipt_scan_sessions
  FOR ALL TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "receipt_items_own_all" ON public.receipt_extracted_items
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.receipt_scan_sessions s
      WHERE s.id = session_id AND s.user_id = (select auth.uid())
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.receipt_scan_sessions s
      WHERE s.id = session_id AND s.user_id = (select auth.uid())
    )
  );

CREATE POLICY "receipt_quotas_own_all" ON public.receipt_scan_quotas
  FOR ALL TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

-- Commercial partners & credentials (admin only via authenticated JWT; B2B API uses server secret key)
CREATE POLICY "partners_admin_all" ON public.commercial_partners
  FOR ALL TO authenticated
  USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  WITH CHECK ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

CREATE POLICY "partner_creds_admin_all" ON public.partner_api_credentials
  FOR ALL TO authenticated
  USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  WITH CHECK ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

CREATE POLICY "partner_batches_admin_select" ON public.price_ingestion_batches
  FOR SELECT TO authenticated
  USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
