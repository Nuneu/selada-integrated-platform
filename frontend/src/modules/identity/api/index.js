import { supabase } from '../auth/supabase.js';

const PROFILE_COLUMNS = 'id,full_name,email,phone,avatar_url,role,is_active,created_at,updated_at';
const PROFILE_MANAGEMENT_COLUMNS = `${PROFILE_COLUMNS},partner_id,deleted_at`;
const PARTNER_COLUMNS = 'id,company_name,contact_person,contact_phone,contact_email,address,is_active,created_at,updated_at,deleted_at';

function getClient() {
  if (!supabase) throw new Error('Konfigurasi Supabase belum tersedia.');
  return supabase;
}

export async function getProfile(id) {
  const { data, error } = await getClient()
    .from('profiles')
    .select(PROFILE_COLUMNS)
    .eq('id', id)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function hasIdentityV2Schema() {
  const { error: profileError } = await getClient()
    .from('profiles')
    .select('partner_id,deleted_at')
    .limit(0);
  if (profileError?.code === '42703') return false;
  if (profileError) throw profileError;

  const { error: partnerError } = await getClient()
    .from('partners')
    .select('deleted_at')
    .limit(0);
  if (partnerError?.code === '42703') return false;
  if (partnerError) throw partnerError;
  return true;
}

export async function updateOwnPhone(id, phone) {
  const { data, error } = await getClient()
    .from('profiles')
    .update({ phone: phone || null })
    .eq('id', id)
    .select(PROFILE_COLUMNS)
    .single();
  if (error) throw error;
  return data;
}

export async function updateOwnEmail(email) {
  const { data, error } = await getClient().auth.updateUser({ email });
  if (error) throw error;
  return data;
}

export async function getUsers() {
  const { data, error } = await getClient()
    .from('profiles')
    .select(PROFILE_MANAGEMENT_COLUMNS)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data;
}

export async function updateUser(id, changes) {
  const { data, error } = await getClient()
    .from('profiles')
    .update(changes)
    .eq('id', id)
    .select(PROFILE_MANAGEMENT_COLUMNS)
    .single();
  if (error) throw error;
  return data;
}

export async function getPartners() {
  const { data, error } = await getClient()
    .from('partners')
    .select(PARTNER_COLUMNS)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data;
}

export async function savePartner(partner, id) {
  const query = id
    ? getClient().from('partners').update(partner).eq('id', id)
    : getClient().from('partners').insert(partner);
  const { data, error } = await query.select(PARTNER_COLUMNS).single();
  if (error) throw error;
  return data;
}

export async function updatePartner(id, changes) {
  const { data, error } = await getClient()
    .from('partners')
    .update(changes)
    .eq('id', id)
    .select(PARTNER_COLUMNS)
    .single();
  if (error) throw error;
  return data;
}
