-- Run this in the Supabase SQL editor after the tables exist.
-- These policies allow each signed-in user to access only their own rows.

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.nutrition_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT
  TO authenticated
    USING (id::text = auth.uid()::text);

DROP POLICY IF EXISTS "Users can create own profile" ON public.profiles;
CREATE POLICY "Users can create own profile"
  ON public.profiles FOR INSERT
  TO authenticated
    WITH CHECK (id::text = auth.uid()::text);

DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  TO authenticated
    USING (id::text = auth.uid()::text)
    WITH CHECK (id::text = auth.uid()::text);

DROP POLICY IF EXISTS "Users can view own nutrition logs" ON public.nutrition_logs;
CREATE POLICY "Users can view own nutrition logs"
  ON public.nutrition_logs FOR SELECT
  TO authenticated
    USING (user_id::text = auth.uid()::text);

DROP POLICY IF EXISTS "Users can create own nutrition logs" ON public.nutrition_logs;
CREATE POLICY "Users can create own nutrition logs"
  ON public.nutrition_logs FOR INSERT
  TO authenticated
    WITH CHECK (user_id::text = auth.uid()::text);

DROP POLICY IF EXISTS "Users can update own nutrition logs" ON public.nutrition_logs;
CREATE POLICY "Users can update own nutrition logs"
  ON public.nutrition_logs FOR UPDATE
  TO authenticated
    USING (user_id::text = auth.uid()::text)
    WITH CHECK (user_id::text = auth.uid()::text);

DROP POLICY IF EXISTS "Users can delete own nutrition logs" ON public.nutrition_logs;
CREATE POLICY "Users can delete own nutrition logs"
  ON public.nutrition_logs FOR DELETE
  TO authenticated
    USING (user_id::text = auth.uid()::text);

