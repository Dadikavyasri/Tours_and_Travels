import { PACKAGE_LIMIT } from '../config/demoContent';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { deleteImageFromStorage } from './storageService';

function getPackageStoragePaths(pkg) {
  return [...new Set([
    pkg.cover_image_storage_path,
    ...(Array.isArray(pkg.gallery_image_storage_paths) ? pkg.gallery_image_storage_paths : []),
  ].filter(Boolean))];
}

async function removeUnusedPackageImages(paths) {
  const results = await Promise.allSettled(
    paths.map((path) => deleteImageFromStorage(path, 'package-images'))
  );
  return results
    .filter((result) => result.status === 'rejected')
    .map((result) => result.reason.message || 'Unable to remove a package image from Storage.');
}

export async function fetchPublishedPackages({ featuredOnly = false } = {}) {
  if (!isSupabaseConfigured || !supabase) {
    return { data: [], isConfigured: false };
  }

  let query = supabase
    .from('tour_packages')
    .select('*')
    .eq('is_published', true)
    .order('is_featured', { ascending: false })
    .order('created_at', { ascending: false })
    .limit(PACKAGE_LIMIT);

  if (featuredOnly) {
    query = query.eq('is_featured', true);
  }

  const { data, error } = await query;
  if (error) {
    throw new Error(error.message || 'Failed to fetch tour packages.');
  }

  return { data: data || [], isConfigured: true };
}

export async function fetchPackageBySlug(slug) {
  if (!isSupabaseConfigured || !supabase) {
    return { data: null, isConfigured: false };
  }

  const { data, error } = await supabase
    .from('tour_packages')
    .select('*')
    .eq('slug', slug)
    .eq('is_published', true)
    .maybeSingle();

  if (error) {
    throw new Error(error.message || 'Failed to load tour package.');
  }

  return { data, isConfigured: true };
}

export async function recordPackageView(packageId, referrerPath = '') {
  if (!isSupabaseConfigured || !supabase || !packageId) return;
  const { error } = await supabase.from('package_views').insert({
    package_id: packageId,
    referrer_path: referrerPath,
  });
  if (error) {
    throw new Error(error.message || 'Unable to record this package view.');
  }
}

// Admin operations
export async function fetchAllPackagesAdmin() {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase is not configured.');
  }

  const { data, error } = await supabase
    .from('tour_packages')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(error.message || 'Failed to load packages.');
  }

  return data || [];
}

export async function createPackageAdmin(payload) {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase is not configured.');
  }

  // Client-side pre-check in addition to PostgreSQL trigger enforcement
  const { count, error: countError } = await supabase
    .from('tour_packages')
    .select('id', { count: 'exact', head: true });

  if (countError) {
    throw new Error(countError.message || 'Unable to verify package quota.');
  }
  if ((count ?? 0) >= PACKAGE_LIMIT) {
    throw new Error(`Maximum limit of ${PACKAGE_LIMIT} packages reached. Remove a package before adding another.`);
  }

  const { data, error } = await supabase
    .from('tour_packages')
    .insert(payload)
    .select()
    .single();

  if (error) {
    throw new Error(error.message || 'Failed to create tour package.');
  }

  return data;
}

export async function updatePackageAdmin(id, payload) {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase is not configured.');
  }

  const { data: current, error: currentError } = await supabase
    .from('tour_packages')
    .select('cover_image_storage_path, gallery_image_storage_paths')
    .eq('id', id)
    .single();

  if (currentError) {
    throw new Error(currentError.message || 'Failed to load the existing package images.');
  }

  const { data, error } = await supabase
    .from('tour_packages')
    .update(payload)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    throw new Error(error.message || 'Failed to update tour package.');
  }

  const nextPaths = new Set(getPackageStoragePaths(data));
  const stalePaths = getPackageStoragePaths(current).filter((path) => !nextPaths.has(path));

  return {
    data,
    storageCleanupErrors: await removeUnusedPackageImages(stalePaths),
  };
}

export async function deletePackageAdmin(id) {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase is not configured.');
  }

  const { data, error } = await supabase
    .from('tour_packages')
    .delete()
    .eq('id', id)
    .select('cover_image_storage_path, gallery_image_storage_paths')
    .single();

  if (error) {
    throw new Error(error.message || 'Failed to delete tour package.');
  }

  return {
    storageCleanupErrors: await removeUnusedPackageImages(getPackageStoragePaths(data)),
  };
}
