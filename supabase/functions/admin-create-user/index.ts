// Modul User & Partner — pemilik: Nuneu
// Edge Function: admin membuat akun baru beserta role-nya, atau mereset sandi akun yang sudah ada (body berisi id).
// Secret key hanya ada di server Supabase (env otomatis), tidak pernah dikirim ke frontend.
import { createClient } from 'npm:@supabase/supabase-js@2';

const ROLES = ['admin', 'karyawan', 'partner', 'customer'];
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json({ error: 'Metode tidak didukung.' }, 405);

  const admin = createClient(Deno.env.get('SUPABASE_URL')!, JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS')!)['default']);

  // Pemanggil harus admin yang aktif.
  const token = (req.headers.get('Authorization') ?? '').replace(/^Bearer /, '');
  const { data: { user } } = await admin.auth.getUser(token);
  if (!user) return json({ error: 'Sesi tidak valid. Silakan masuk lagi.' }, 401);
  const { data: me } = await admin.from('profiles').select('role, is_active').eq('id', user.id).single();
  if (me?.role !== 'admin' || !me.is_active) return json({ error: 'Hanya admin yang boleh membuat akun.' }, 403);

  // Format email & panjang sandi divalidasi oleh Supabase Auth.
  const { id, full_name, email, password, role } = await req.json().catch(() => ({}));

  // Reset sandi. Supabase Auth ikut mengeluarkan akun itu dari semua sesi.
  if (id) {
    if (id === user.id) return json({ error: 'Ganti sandi akun sendiri lewat halaman Profil.' }, 400);
    const { error } = await admin.auth.admin.updateUserById(String(id), { password: String(password ?? '') });
    return error ? json({ error: error.message }, 400) : json({ id });
  }

  if (!String(full_name ?? '').trim()) return json({ error: 'Nama wajib diisi.' }, 400);
  if (!ROLES.includes(role)) return json({ error: 'Role tidak valid.' }, 400);

  const { data, error } = await admin.auth.admin.createUser({
    email: String(email ?? '').trim(),
    password: String(password ?? ''),
    email_confirm: true, // dibuat admin, jadi langsung aktif tanpa konfirmasi email
    user_metadata: { full_name: String(full_name).trim() },
  });
  if (error) return json({ error: error.message }, 400);

  // Trigger handle_new_user sudah membuat profil dengan role customer; ganti ke role pilihan admin.
  const { error: roleError } = await admin.from('profiles').update({ role }).eq('id', data.user.id);
  if (roleError) {
    await admin.auth.admin.deleteUser(data.user.id); // jangan sisakan akun dengan role yang salah
    return json({ error: roleError.message }, 500);
  }
  return json({ id: data.user.id });
});
