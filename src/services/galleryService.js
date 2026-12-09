import { isSupabaseConfigured, supabase } from '../lib/supabase';

function requireSupabase() {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase is not configured.');
  }
  return supabase;
}

export async function fetchPublicGallery() {
  if (!isSupabaseConfigured || !supabase) {
    return { categories: [], images: [], isConfigured: false };
  }

  const [catRes, imgRes] = await Promise.all([
    supabase.from('gallery_categories').select('*').order('sort_order', { ascending: true }),
    supabase
      .from('gallery_images')
      .select('*, gallery_categories(id, name, slug)')
      .eq('is_published', true)
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false }),
  ]);

  if (catRes.error) throw new Error(catRes.error.message || 'Failed to load gallery categories.');
  if (imgRes.error) throw new Error(imgRes.error.message || 'Failed to load gallery images.');

  return {
    categories: catRes.data || [],
    images: imgRes.data || [],
    isConfigured: true,
  };
}

// Admin functions
export async function fetchGalleryAdmin() {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase is not configured.');
  }

  const [catRes, imgRes] = await Promise.all([
    supabase.from('gallery_categories').select('*').order('sort_order', { ascending: true }),
    supabase
      .from('gallery_images')
      .select('*, gallery_categories(id, name, slug)')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false }),
  ]);

  if (catRes.error) throw new Error(catRes.error.message || 'Failed to load categories.');
  if (imgRes.error) throw new Error(imgRes.error.message || 'Failed to load images.');

  return {
    categories: catRes.data || [],
    images: imgRes.data || [],
  };
}

export async function createGalleryCategoryAdmin(payload) {
  const client = requireSupabase();
  const { data, error } = await client
    .from('gallery_categories')
    .insert(payload)
    .select()
    .single();
  if (error) throw new Error(error.message || 'Failed to create gallery category.');
  return data;
}

export async function updateGalleryCategoryAdmin(id, payload) {
  const client = requireSupabase();
  const { data, error } = await client
    .from('gallery_categories')
    .update(payload)
    .eq('id', id)
    .select()
    .single();
  if (error) throw new Error(error.message || 'Failed to update gallery category.');
  return data;
}

export async function deleteGalleryCategoryAdmin(id) {
  const client = requireSupabase();
  const { error } = await client.from('gallery_categories').delete().eq('id', id);
  if (error) throw new Error(error.message || 'Failed to delete category.');
}

export async function createGalleryImageAdmin(payload) {
  const client = requireSupabase();
  const { data, error } = await client
    .from('gallery_images')
    .insert(payload)
    .select('*, gallery_categories(id, name, slug)')
    .single();
  if (error) throw new Error(error.message || 'Failed to save gallery image.');
  return data;
}

export async function updateGalleryImageAdmin(id, payload) {
  const client = requireSupabase();
  const { data, error } = await client
    .from('gallery_images')
    .update(payload)
    .eq('id', id)
    .select('*, gallery_categories(id, name, slug)')
    .single();
  if (error) throw new Error(error.message || 'Failed to update gallery image.');
  return data;
}

export async function deleteGalleryImageAdmin(id) {
  const client = requireSupabase();
  const { error } = await client.from('gallery_images').delete().eq('id', id);
  if (error) throw new Error(error.message || 'Failed to delete gallery image.');
}
