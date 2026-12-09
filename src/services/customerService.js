import { isSupabaseConfigured } from '../lib/supabase';
import { customerProfileSchema } from '../validations/schemas';

function requireCustomerClient(client, customerId) {
  if (!isSupabaseConfigured || !client) {
    throw new Error('Supabase is not configured for customer accounts.');
  }
  if (!customerId) {
    throw new Error('A signed-in customer account is required.');
  }
}

export async function fetchCustomerOverview(client, customerId) {
  requireCustomerClient(client, customerId);

  const [profileResult, enquiriesResult] = await Promise.all([
    client
      .from('customer_profiles')
      .select('user_id, full_name, mobile_number, updated_at')
      .eq('user_id', customerId)
      .maybeSingle(),
    client
      .from('enquiries')
      .select(
        'id, destination_or_package, preferred_travel_date, travellers_count, status, created_at, package_id, tour_packages(title, slug)'
      )
      .eq('customer_id', customerId)
      .order('created_at', { ascending: false })
      .limit(100),
  ]);

  if (profileResult.error) {
    throw new Error(`Unable to load your profile: ${profileResult.error.message}`);
  }
  if (enquiriesResult.error) {
    throw new Error(`Unable to load your enquiries: ${enquiriesResult.error.message}`);
  }
  if (!profileResult.data) {
    throw new Error('Your customer profile is missing. Please contact the travel team.');
  }

  return {
    profile: profileResult.data,
    enquiries: enquiriesResult.data || [],
  };
}

export async function updateCustomerProfile(client, customerId, values) {
  requireCustomerClient(client, customerId);
  const validation = customerProfileSchema.safeParse(values);
  if (!validation.success) {
    throw new Error(validation.error.issues[0]?.message || 'Check your profile details and try again.');
  }

  const { data, error } = await client
    .from('customer_profiles')
    .update({
      full_name: validation.data.full_name,
      mobile_number: validation.data.mobile_number,
    })
    .eq('user_id', customerId)
    .select('user_id, full_name, mobile_number, updated_at')
    .single();

  if (error) {
    throw new Error(`Unable to save your profile: ${error.message}`);
  }

  return data;
}
