import { isSupabaseConfigured, supabase } from '../lib/supabase';

const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml'];
const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export async function uploadImageToStorage(file, bucket = 'gallery-images', folder = 'uploads') {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase is not configured. Configure VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY first.');
  }
  if (!file) {
    throw new Error('No file selected for upload.');
  }
  if (!ALLOWED_MIME_TYPES.includes(file.type)) {
    throw new Error('Unsupported file format. Please upload a JPG, PNG, WebP, or SVG image.');
  }
  if (file.size > MAX_SIZE_BYTES) {
    throw new Error('Image exceeds the 5 MB upload limit.');
  }

  const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
  const safeBase = file.name
    .replace(/\.[^/.]+$/, '')
    .toLowerCase()
    .replace(/[^a-z0-9-_]/g, '-')
    .slice(0, 40);
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${safeBase}.${ext}`;

  const { error: uploadError } = await supabase.storage.from(bucket).upload(path, file, {
    cacheControl: '3600',
    upsert: false,
  });

  if (uploadError) {
    throw new Error(uploadError.message || 'Image upload failed.');
  }

  const { data } = supabase.storage.from(bucket).getPublicUrl(path);
  return {
    publicUrl: data.publicUrl,
    storagePath: path,
    bucket,
  };
}

export async function deleteImageFromStorage(storagePath, bucket = 'gallery-images') {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase is not configured. Configure your Supabase environment variables first.');
  }

  const paths = (Array.isArray(storagePath) ? storagePath : [storagePath]).filter(Boolean);
  if (paths.length === 0) {
    throw new Error('No Storage paths were provided for deletion.');
  }

  const { error } = await supabase.storage.from(bucket).remove(paths);
  if (error) {
    throw new Error(error.message || 'Unable to delete image from Supabase Storage.');
  }
}
