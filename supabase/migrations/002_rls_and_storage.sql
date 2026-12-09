-- =============================================================================
-- 002_rls_and_storage.sql
-- Row Level Security policies, admin verification helper, and Storage buckets
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Secure Admin Check Helper
-- SECURITY DEFINER allows RLS policies to verify admin_users membership cleanly
-- without recursive RLS issues, while locking search_path to public.
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_users
    WHERE user_id = auth.uid()
      AND is_active = true
  );
$$;

REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_admin() TO anon, authenticated;

-- -----------------------------------------------------------------------------
-- Enable RLS on every public table
-- -----------------------------------------------------------------------------
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.website_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tour_packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.package_views ENABLE ROW LEVEL SECURITY;

-- -----------------------------------------------------------------------------
-- admin_users policies
-- Authenticated users may read only their own admin record to confirm status.
-- Public/anonymous users cannot read or modify admin_users.
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Admins can read own admin record" ON public.admin_users;
CREATE POLICY "Admins can read own admin record"
  ON public.admin_users
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

-- Explicitly block client-side inserts/updates/deletes on admin_users
-- (First admin must be added via Supabase Dashboard SQL Editor / service role)

-- -----------------------------------------------------------------------------
-- website_settings policies
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Public can read website settings" ON public.website_settings;
CREATE POLICY "Public can read website settings"
  ON public.website_settings
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Admins can insert website settings" ON public.website_settings;
CREATE POLICY "Admins can insert website settings"
  ON public.website_settings
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can update website settings" ON public.website_settings;
CREATE POLICY "Admins can update website settings"
  ON public.website_settings
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- -----------------------------------------------------------------------------
-- tour_packages policies
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Public can read published tour packages" ON public.tour_packages;
CREATE POLICY "Public can read published tour packages"
  ON public.tour_packages
  FOR SELECT
  TO anon, authenticated
  USING (is_published = true OR public.is_admin());

DROP POLICY IF EXISTS "Admins can insert tour packages" ON public.tour_packages;
CREATE POLICY "Admins can insert tour packages"
  ON public.tour_packages
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can update tour packages" ON public.tour_packages;
CREATE POLICY "Admins can update tour packages"
  ON public.tour_packages
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can delete tour packages" ON public.tour_packages;
CREATE POLICY "Admins can delete tour packages"
  ON public.tour_packages
  FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- -----------------------------------------------------------------------------
-- enquiries policies
-- Public visitors can INSERT new Pending enquiries, but NEVER SELECT/UPDATE/DELETE.
-- Only verified admins can read, update status/notes, or delete enquiries.
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Public can submit booking enquiries" ON public.enquiries;
CREATE POLICY "Public can submit booking enquiries"
  ON public.enquiries
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (status = 'Pending');

DROP POLICY IF EXISTS "Admins can view all enquiries" ON public.enquiries;
CREATE POLICY "Admins can view all enquiries"
  ON public.enquiries
  FOR SELECT
  TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "Admins can update enquiries" ON public.enquiries;
CREATE POLICY "Admins can update enquiries"
  ON public.enquiries
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can delete enquiries" ON public.enquiries;
CREATE POLICY "Admins can delete enquiries"
  ON public.enquiries
  FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- -----------------------------------------------------------------------------
-- gallery_categories policies
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Public can read gallery categories" ON public.gallery_categories;
CREATE POLICY "Public can read gallery categories"
  ON public.gallery_categories
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Admins can manage gallery categories" ON public.gallery_categories;
CREATE POLICY "Admins can manage gallery categories"
  ON public.gallery_categories
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- -----------------------------------------------------------------------------
-- gallery_images policies
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Public can read published gallery images" ON public.gallery_images;
CREATE POLICY "Public can read published gallery images"
  ON public.gallery_images
  FOR SELECT
  TO anon, authenticated
  USING (is_published = true OR public.is_admin());

DROP POLICY IF EXISTS "Admins can insert gallery images" ON public.gallery_images;
CREATE POLICY "Admins can insert gallery images"
  ON public.gallery_images
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can update gallery images" ON public.gallery_images;
CREATE POLICY "Admins can update gallery images"
  ON public.gallery_images
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can delete gallery images" ON public.gallery_images;
CREATE POLICY "Admins can delete gallery images"
  ON public.gallery_images
  FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- -----------------------------------------------------------------------------
-- package_views policies
-- Public visitors can record a view on published packages.
-- Only admins can read analytics records.
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Public can record view for published packages" ON public.package_views;
CREATE POLICY "Public can record view for published packages"
  ON public.package_views
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.tour_packages tp
      WHERE tp.id = package_id AND tp.is_published = true
    )
  );

DROP POLICY IF EXISTS "Admins can read package views" ON public.package_views;
CREATE POLICY "Admins can read package views"
  ON public.package_views
  FOR SELECT
  TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "Admins can delete package views" ON public.package_views;
CREATE POLICY "Admins can delete package views"
  ON public.package_views
  FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- -----------------------------------------------------------------------------
-- Supabase Storage Buckets & Policies
-- -----------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('package-images', 'package-images', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp']),
  ('gallery-images', 'gallery-images', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp']),
  ('site-assets', 'site-assets', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml'])
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public read access for travel storage buckets" ON storage.objects;
CREATE POLICY "Public read access for travel storage buckets"
  ON storage.objects
  FOR SELECT
  TO anon, authenticated
  USING (bucket_id IN ('package-images', 'gallery-images', 'site-assets'));

DROP POLICY IF EXISTS "Admins can upload travel media" ON storage.objects;
CREATE POLICY "Admins can upload travel media"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id IN ('package-images', 'gallery-images', 'site-assets')
    AND public.is_admin()
  );

DROP POLICY IF EXISTS "Admins can update travel media" ON storage.objects;
CREATE POLICY "Admins can update travel media"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id IN ('package-images', 'gallery-images', 'site-assets')
    AND public.is_admin()
  );

DROP POLICY IF EXISTS "Admins can delete travel media" ON storage.objects;
CREATE POLICY "Admins can delete travel media"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id IN ('package-images', 'gallery-images', 'site-assets')
    AND public.is_admin()
  );
