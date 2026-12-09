import { DEFAULT_WEBSITE_SETTINGS } from '../config/demoContent';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

export async function fetchWebsiteSettings() {
  if (!isSupabaseConfigured || !supabase) {
    return { data: DEFAULT_WEBSITE_SETTINGS, fromDatabase: false };
  }

  const { data, error } = await supabase
    .from('website_settings')
    .select('*')
    .eq('id', 1)
    .maybeSingle();

  if (error) {
    throw new Error(error.message || 'Failed to load website settings.');
  }

  if (!data) {
    return { data: DEFAULT_WEBSITE_SETTINGS, fromDatabase: false };
  }

  return {
    data: {
      ...DEFAULT_WEBSITE_SETTINGS,
      ...data,
      social_links: {
        ...DEFAULT_WEBSITE_SETTINGS.social_links,
        ...(data.social_links || {}),
      },
      featured_sections: {
        ...DEFAULT_WEBSITE_SETTINGS.featured_sections,
        ...(data.featured_sections || {}),
      },
    },
    fromDatabase: true,
  };
}

export async function updateWebsiteSettings(payload) {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase is not configured. Cannot save website settings.');
  }

  const { data, error } = await supabase
    .from('website_settings')
    .upsert({ id: 1, ...payload }, { onConflict: 'id' })
    .select()
    .single();

  if (error) {
    throw new Error(error.message || 'Failed to update website settings.');
  }

  return data;
}
