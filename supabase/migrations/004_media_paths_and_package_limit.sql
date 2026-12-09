-- Track uploaded package images so they can be removed from Storage safely.
ALTER TABLE public.tour_packages
  ADD COLUMN IF NOT EXISTS cover_image_storage_path text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS gallery_image_storage_paths jsonb NOT NULL DEFAULT '[]'::jsonb;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'tour_packages_gallery_image_storage_paths_array'
      AND conrelid = 'public.tour_packages'::regclass
  ) THEN
    ALTER TABLE public.tour_packages
      ADD CONSTRAINT tour_packages_gallery_image_storage_paths_array
      CHECK (jsonb_typeof(gallery_image_storage_paths) = 'array');
  END IF;
END;
$$;

-- A locked counter serializes concurrent inserts, unlike a count-only trigger.
CREATE TABLE IF NOT EXISTS public.tour_package_capacity (
  id smallint PRIMARY KEY CHECK (id = 1),
  total_packages integer NOT NULL CHECK (total_packages >= 0)
);

ALTER TABLE public.tour_package_capacity ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.tour_package_capacity FROM PUBLIC, anon, authenticated;

INSERT INTO public.tour_package_capacity (id, total_packages)
SELECT 1, count(*)::integer
FROM public.tour_packages
ON CONFLICT (id) DO UPDATE
SET total_packages = EXCLUDED.total_packages;

CREATE OR REPLACE FUNCTION public.maintain_tour_package_capacity()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE public.tour_package_capacity
    SET total_packages = total_packages + 1
    WHERE id = 1 AND total_packages < 50;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'Maximum limit of 50 tour packages reached. Delete an existing package before creating a new one.';
    END IF;

    RETURN NEW;
  END IF;

  UPDATE public.tour_package_capacity
  SET total_packages = GREATEST(total_packages - 1, 0)
  WHERE id = 1;

  RETURN OLD;
END;
$$;

REVOKE ALL ON FUNCTION public.maintain_tour_package_capacity() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_enforce_max_tour_packages ON public.tour_packages;
DROP TRIGGER IF EXISTS trg_track_tour_package_capacity_insert ON public.tour_packages;
DROP TRIGGER IF EXISTS trg_track_tour_package_capacity_delete ON public.tour_packages;

CREATE TRIGGER trg_track_tour_package_capacity_insert
  BEFORE INSERT ON public.tour_packages
  FOR EACH ROW EXECUTE FUNCTION public.maintain_tour_package_capacity();

CREATE TRIGGER trg_track_tour_package_capacity_delete
  AFTER DELETE ON public.tour_packages
  FOR EACH ROW EXECUTE FUNCTION public.maintain_tour_package_capacity();

DROP FUNCTION IF EXISTS public.enforce_max_tour_packages();
