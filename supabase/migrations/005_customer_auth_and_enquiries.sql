-- Customer profiles are separate from the administrator allowlist.
CREATE TABLE IF NOT EXISTS public.customer_profiles (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL DEFAULT '',
  mobile_number text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.customer_profiles ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.customer_profiles FROM PUBLIC, anon, authenticated;
GRANT SELECT, UPDATE ON TABLE public.customer_profiles TO authenticated;

DROP POLICY IF EXISTS "Customers can read own profile" ON public.customer_profiles;
CREATE POLICY "Customers can read own profile"
  ON public.customer_profiles
  FOR SELECT
  TO authenticated
  USING (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "Customers can update own profile" ON public.customer_profiles;
CREATE POLICY "Customers can update own profile"
  ON public.customer_profiles
  FOR UPDATE
  TO authenticated
  USING (user_id = (SELECT auth.uid()))
  WITH CHECK (user_id = (SELECT auth.uid()));

DROP TRIGGER IF EXISTS trg_customer_profiles_updated_at ON public.customer_profiles;
CREATE TRIGGER trg_customer_profiles_updated_at
  BEFORE UPDATE ON public.customer_profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE OR REPLACE FUNCTION public.create_customer_profile_for_auth_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  INSERT INTO public.customer_profiles (user_id, full_name, mobile_number)
  VALUES (
    NEW.id,
    COALESCE(NULLIF(trim(NEW.raw_user_meta_data ->> 'full_name'), ''), ''),
    COALESCE(NULLIF(trim(NEW.raw_user_meta_data ->> 'mobile_number'), ''), '')
  )
  ON CONFLICT (user_id) DO NOTHING;

  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.create_customer_profile_for_auth_user() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_create_customer_profile ON auth.users;
CREATE TRIGGER trg_create_customer_profile
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.create_customer_profile_for_auth_user();

-- Existing enquiries remain guest enquiries; future signed-in requests can be linked.
ALTER TABLE public.enquiries
  ADD COLUMN IF NOT EXISTS customer_id uuid;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'enquiries_customer_id_fkey'
      AND conrelid = 'public.enquiries'::regclass
  ) THEN
    ALTER TABLE public.enquiries
      ADD CONSTRAINT enquiries_customer_id_fkey
      FOREIGN KEY (customer_id) REFERENCES auth.users(id) ON DELETE SET NULL;
  END IF;
END;
$$;

CREATE INDEX IF NOT EXISTS idx_enquiries_customer_id
  ON public.enquiries(customer_id)
  WHERE customer_id IS NOT NULL;

ALTER TABLE public.enquiries
  DROP CONSTRAINT IF EXISTS enquiries_status_check;

ALTER TABLE public.enquiries
  ADD CONSTRAINT enquiries_status_check
  CHECK (status IN ('Pending', 'Contacted', 'In Progress', 'Confirmed', 'Cancelled', 'Closed'));

DROP POLICY IF EXISTS "Public can submit booking enquiries" ON public.enquiries;
CREATE POLICY "Public can submit booking enquiries"
  ON public.enquiries
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    status = 'Pending'
    AND (customer_id IS NULL OR customer_id = (SELECT auth.uid()))
  );

DROP POLICY IF EXISTS "Customers can view own booking enquiries" ON public.enquiries;
CREATE POLICY "Customers can view own booking enquiries"
  ON public.enquiries
  FOR SELECT
  TO authenticated
  USING (customer_id = (SELECT auth.uid()));
