-- =============================================================================
-- 001_initial_schema.sql
-- Tour & Travel Agency Website + Admin Dashboard
-- =============================================================================

-- Enable pgcrypto if not already enabled
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- -----------------------------------------------------------------------------
-- Helper: Automatic updated_at timestamp
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- -----------------------------------------------------------------------------
-- 1. admin_users: Authorized dashboard administrators mapped to auth.users
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.admin_users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid UNIQUE NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  email text UNIQUE NOT NULL,
  full_name text NOT NULL DEFAULT 'Administrator',
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_admin_users_user_id ON public.admin_users(user_id);
CREATE INDEX IF NOT EXISTS idx_admin_users_active ON public.admin_users(is_active);

DROP TRIGGER IF EXISTS trg_admin_users_updated_at ON public.admin_users;
CREATE TRIGGER trg_admin_users_updated_at
  BEFORE UPDATE ON public.admin_users
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 2. website_settings: Editable agency profile, contact, and homepage content
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.website_settings (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  business_name text NOT NULL DEFAULT 'Verdant Horizons Travel (Demo)',
  tagline text NOT NULL DEFAULT 'Curated Journeys, Crafted with Care',
  logo_url text DEFAULT '',
  phone text NOT NULL DEFAULT '+91 98765 43210',
  whatsapp_number text NOT NULL DEFAULT '919876543210',
  email text NOT NULL DEFAULT 'hello@example-travel.com',
  address text NOT NULL DEFAULT '120 Heritage Arcade, MG Road, Bengaluru 560001 (Replaceable Demo Address)',
  google_maps_embed_url text NOT NULL DEFAULT 'https://www.google.com/maps?q=Bengaluru,India&output=embed',
  social_links jsonb NOT NULL DEFAULT '{"instagram":"https://instagram.com","facebook":"https://facebook.com","youtube":"https://youtube.com"}'::jsonb,
  hero_title text NOT NULL DEFAULT 'Journeys Designed Around Wonder & Quiet Luxury',
  hero_subtitle text NOT NULL DEFAULT 'Bespoke domestic and international itineraries curated with local insight, seamless logistics, and thoughtful hospitality.',
  hero_image_url text NOT NULL DEFAULT 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1920&q=80',
  about_story text NOT NULL DEFAULT 'This is editable demo agency story copy. Replace with your own founding story, travel philosophy, and areas of expertise from the Admin Content Manager.',
  about_mission text NOT NULL DEFAULT 'To craft thoughtful, transparent, and seamless travel itineraries tailored to each traveller''s pace and curiosity.',
  about_vision text NOT NULL DEFAULT 'To be a trusted boutique travel partner known for honest advice, curated stays, and dependable ground support.',
  about_values jsonb NOT NULL DEFAULT '[{"title":"Thoughtful Curation","description":"Every route, transfer, and stay is selected for comfort, authenticity, and pacing."},{"title":"Transparent Proposals","description":"Clear itineraries with upfront inclusions and exclusions—never hidden surprises."},{"title":"Personal Assistance","description":"Direct human guidance from first enquiry until your safe return home."}]'::jsonb,
  why_choose_us jsonb NOT NULL DEFAULT '[{"title":"Handpicked Stays & Experiences","description":"Boutique properties, scenic routes, and vetted local guides chosen for quality."},{"title":"Tailor-Made Itineraries","description":"Adjust travel pace, hotel tiers, and excursions around your dates and preferences."},{"title":"Transparent Enquiry Process","description":"Detailed custom quotes shared promptly before you confirm any travel plans."},{"title":"Dedicated Trip Coordination","description":"Single point of contact via phone and WhatsApp throughout your journey."}]'::jsonb,
  featured_sections jsonb NOT NULL DEFAULT '{"show_destinations":true,"show_packages":true,"show_experiences":true,"show_testimonials":true}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_website_settings_updated_at ON public.website_settings;
CREATE TRIGGER trg_website_settings_updated_at
  BEFORE UPDATE ON public.website_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 3. tour_packages: Database-driven tour catalogue (capped at 50 packages)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.tour_packages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL CHECK (char_length(trim(title)) >= 3),
  slug text UNIQUE NOT NULL CHECK (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  destination text NOT NULL,
  region text NOT NULL DEFAULT 'India',
  category text NOT NULL DEFAULT 'Luxury Escapes',
  duration_days integer NOT NULL CHECK (duration_days > 0 AND duration_days <= 60),
  duration_nights integer NOT NULL CHECK (duration_nights >= 0 AND duration_nights <= 60),
  duration_label text NOT NULL,
  price numeric(12,2) NOT NULL CHECK (price >= 0),
  currency text NOT NULL DEFAULT 'INR',
  short_description text NOT NULL DEFAULT '',
  description text NOT NULL,
  cover_image_url text NOT NULL,
  gallery_images jsonb NOT NULL DEFAULT '[]'::jsonb,
  highlights jsonb NOT NULL DEFAULT '[]'::jsonb,
  itinerary jsonb NOT NULL DEFAULT '[]'::jsonb,
  inclusions jsonb NOT NULL DEFAULT '[]'::jsonb,
  exclusions jsonb NOT NULL DEFAULT '[]'::jsonb,
  travel_info jsonb NOT NULL DEFAULT '{}'::jsonb,
  is_featured boolean NOT NULL DEFAULT false,
  is_published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_tour_packages_slug ON public.tour_packages(slug);
CREATE INDEX IF NOT EXISTS idx_tour_packages_published ON public.tour_packages(is_published);
CREATE INDEX IF NOT EXISTS idx_tour_packages_featured ON public.tour_packages(is_featured) WHERE is_featured = true;
CREATE INDEX IF NOT EXISTS idx_tour_packages_category ON public.tour_packages(category);
CREATE INDEX IF NOT EXISTS idx_tour_packages_destination ON public.tour_packages(destination);
CREATE INDEX IF NOT EXISTS idx_tour_packages_price ON public.tour_packages(price);
CREATE INDEX IF NOT EXISTS idx_tour_packages_duration ON public.tour_packages(duration_days);

-- Backend enforcement of the 50-package proposal limit
CREATE OR REPLACE FUNCTION public.enforce_max_tour_packages()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
  pkg_count integer;
BEGIN
  SELECT count(*) INTO pkg_count FROM public.tour_packages;
  IF pkg_count >= 50 THEN
    RAISE EXCEPTION 'Maximum limit of 50 tour packages reached. Delete an existing package before creating a new one.';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_enforce_max_tour_packages ON public.tour_packages;
CREATE TRIGGER trg_enforce_max_tour_packages
  BEFORE INSERT ON public.tour_packages
  FOR EACH ROW EXECUTE FUNCTION public.enforce_max_tour_packages();

DROP TRIGGER IF EXISTS trg_tour_packages_updated_at ON public.tour_packages;
CREATE TRIGGER trg_tour_packages_updated_at
  BEFORE UPDATE ON public.tour_packages
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 4. enquiries: Private customer booking enquiries (admin-read only)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.enquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL CHECK (char_length(trim(full_name)) >= 2),
  phone text NOT NULL CHECK (char_length(trim(phone)) >= 6),
  email text NOT NULL,
  package_id uuid REFERENCES public.tour_packages(id) ON DELETE SET NULL,
  destination_or_package text NOT NULL,
  preferred_travel_date date,
  travellers_count integer NOT NULL DEFAULT 2 CHECK (travellers_count > 0 AND travellers_count <= 100),
  budget text DEFAULT '',
  message text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Contacted', 'In Progress', 'Closed')),
  admin_notes text DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_enquiries_status ON public.enquiries(status);
CREATE INDEX IF NOT EXISTS idx_enquiries_created_at ON public.enquiries(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_enquiries_package_id ON public.enquiries(package_id);

DROP TRIGGER IF EXISTS trg_enquiries_updated_at ON public.enquiries;
CREATE TRIGGER trg_enquiries_updated_at
  BEFORE UPDATE ON public.enquiries
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 5. gallery_categories & gallery_images
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.gallery_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text UNIQUE NOT NULL,
  slug text UNIQUE NOT NULL CHECK (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  description text DEFAULT '',
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_gallery_categories_sort ON public.gallery_categories(sort_order);

CREATE TABLE IF NOT EXISTS public.gallery_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id uuid NOT NULL REFERENCES public.gallery_categories(id) ON DELETE CASCADE,
  title text NOT NULL,
  caption text DEFAULT '',
  alt_text text NOT NULL,
  image_url text NOT NULL,
  storage_path text DEFAULT '',
  is_published boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_gallery_images_category ON public.gallery_images(category_id);
CREATE INDEX IF NOT EXISTS idx_gallery_images_published ON public.gallery_images(is_published);
CREATE INDEX IF NOT EXISTS idx_gallery_images_sort ON public.gallery_images(sort_order);

DROP TRIGGER IF EXISTS trg_gallery_images_updated_at ON public.gallery_images;
CREATE TRIGGER trg_gallery_images_updated_at
  BEFORE UPDATE ON public.gallery_images
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 6. package_views: Real database-backed package view events for analytics
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.package_views (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  package_id uuid NOT NULL REFERENCES public.tour_packages(id) ON DELETE CASCADE,
  viewed_at timestamptz NOT NULL DEFAULT now(),
  referrer_path text DEFAULT ''
);

CREATE INDEX IF NOT EXISTS idx_package_views_package_id ON public.package_views(package_id);
CREATE INDEX IF NOT EXISTS idx_package_views_viewed_at ON public.package_views(viewed_at DESC);
