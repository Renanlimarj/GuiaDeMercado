-- 0004_fix_profiles_handle_check.sql
-- Fix double-backslash escaping in profiles_handle_check regex so dots (.) are valid

ALTER TABLE public.profiles
  DROP CONSTRAINT IF EXISTS profiles_handle_check;

ALTER TABLE public.profiles
  ADD CONSTRAINT profiles_handle_check
  CHECK (handle ~ '^[a-z0-9](?:[a-z0-9]|\.(?=[a-z0-9])|_(?=[a-z0-9])){1,28}[a-z0-9]$');
