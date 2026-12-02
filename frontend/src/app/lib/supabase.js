// Klien Supabase bersama untuk semua modul (auth + database).
import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;
if (!url || !key) throw new Error('VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY belum diisi di frontend/.env');

export const supabase = createClient(url, key);

// Ubah hasil query Supabase { data, error } menjadi data atau melempar Error,
// supaya cocok dengan hook useApi.
export async function must(query) {
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data;
}
