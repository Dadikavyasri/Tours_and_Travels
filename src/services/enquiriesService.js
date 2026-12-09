import { isSupabaseConfigured, supabase } from '../lib/supabase';

export async function submitEnquiry(payload, client = supabase) {
  if (!isSupabaseConfigured || !client) {
    throw new Error(
      'Database is not connected yet. Please configure Supabase environment variables or reach out via phone/WhatsApp.'
    );
  }

  const record = {
    full_name: payload.full_name,
    phone: payload.phone,
    email: payload.email,
    package_id: payload.package_id || null,
    destination_or_package: payload.destination_or_package,
    preferred_travel_date: payload.preferred_travel_date || null,
    travellers_count: Number(payload.travellers_count) || 2,
    budget: payload.budget || '',
    message: payload.message || '',
    status: 'Pending',
    customer_id: payload.customer_id || null,
  };

  // Deliberately avoid .select() after INSERT because public visitors
  // are restricted by RLS from reading the enquiries table.
  const { error } = await client.from('enquiries').insert(record);

  if (error) {
    throw new Error(error.message || 'Unable to submit booking enquiry.');
  }

  return { submitted: true };
}

export async function fetchAllEnquiriesAdmin() {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase is not configured.');
  }

  const { data, error } = await supabase
    .from('enquiries')
    .select('*, tour_packages(id, title, slug)')
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(error.message || 'Failed to load enquiries.');
  }

  return data || [];
}

export async function updateEnquiryAdmin(id, updates) {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase is not configured.');
  }

  const { data, error } = await supabase
    .from('enquiries')
    .update(updates)
    .eq('id', id)
    .select('*, tour_packages(id, title, slug)')
    .single();

  if (error) {
    throw new Error(error.message || 'Failed to update enquiry.');
  }

  return data;
}

export async function deleteEnquiryAdmin(id) {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase is not configured.');
  }

  const { error } = await supabase.from('enquiries').delete().eq('id', id);
  if (error) {
    throw new Error(error.message || 'Failed to delete enquiry.');
  }
}
