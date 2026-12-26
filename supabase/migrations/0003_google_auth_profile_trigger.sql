-- 0003_google_auth_profile_trigger.sql
-- Auto-provision public.profiles on first Google sign-in + backfill

CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_raw_name text;
  v_display_name text;
  v_base_handle text;
  v_candidate_handle text;
  v_suffix integer := 0;
  v_avatar_url text;
BEGIN
  v_raw_name := COALESCE(
    NULLIF(trim(NEW.raw_user_meta_data ->> 'full_name'), ''),
    NULLIF(trim(NEW.raw_user_meta_data ->> 'name'), ''),
    NULLIF(split_part(COALESCE(NEW.email, ''), '@', 1), ''),
    'Comprador'
  );
  v_display_name := left(v_raw_name, 80);
  IF char_length(v_display_name) < 2 THEN
    v_display_name := 'Comprador';
  END IF;

  v_base_handle := lower(
    regexp_replace(
      COALESCE(
        NULLIF(split_part(COALESCE(NEW.email, ''), '@', 1), ''),
        v_display_name,
        'comprador'
      ),
      '[^a-z0-9._]+',
      '',
      'g'
    )
  );
  v_base_handle := regexp_replace(v_base_handle, '[._]{2,}', '.', 'g');
  v_base_handle := regexp_replace(v_base_handle, '^[._]+|[._]+$', '', 'g');
  IF char_length(v_base_handle) < 3 THEN
    v_base_handle := 'comprador';
  END IF;
  v_base_handle := left(v_base_handle, 24);

  v_candidate_handle := v_base_handle;
  WHILE EXISTS (
    SELECT 1 FROM public.profiles p WHERE lower(p.handle) = lower(v_candidate_handle)
  ) LOOP
    v_suffix := v_suffix + 1;
    v_candidate_handle := left(v_base_handle, 24) || v_suffix::text;
  END LOOP;

  v_avatar_url := COALESCE(
    NULLIF(trim(NEW.raw_user_meta_data ->> 'avatar_url'), ''),
    NULLIF(trim(NEW.raw_user_meta_data ->> 'picture'), '')
  );

  INSERT INTO public.profiles (id, display_name, handle, visibility, avatar_url)
  VALUES (NEW.id, v_display_name, v_candidate_handle, 'public', v_avatar_url)
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_auth_user();
