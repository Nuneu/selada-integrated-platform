import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { supabase } from '@/app/lib/supabase.js';
import { pesanError, useAuth, WAJIB } from '../auth.jsx';
import AuthShell, { Field, Notice } from '../AuthShell.jsx';

// Pendaftaran akun baru. Role awal selalu "customer" (diatur trigger handle_new_user di database);
// role lain diberikan admin lewat halaman Pengguna.
export default function Register() {
  const { session, profile } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  if (session && profile?.is_active) return <Navigate to="/app" replace />;

  const onSubmit = async (e) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    if (f.get('password') !== f.get('password2')) return setError('Konfirmasi kata sandi tidak sama.');
    setBusy(true);
    setError('');
    const { data, error: err } = await supabase.auth.signUp({
      email: f.get('email').trim(),
      password: f.get('password'),
      options: { data: { full_name: f.get('full_name').trim() } },
    });
    setBusy(false);
    if (err) return setError(pesanError(err));
    // Supabase tidak mengirim error untuk email terdaftar saat konfirmasi email aktif; identities kosong.
    if (data.user?.identities?.length === 0) return setError('Email sudah terdaftar.');
    if (data.session) navigate('/app', { replace: true });
    else setDone(true); // konfirmasi email aktif di Supabase
  };

  return (
    <AuthShell title="Daftar Akun" subtitle="Buat akun untuk mengakses Selada Integrated Platform." onSubmit={onSubmit}
      footer={<>Sudah punya akun? <Link to="/login" className="font-semibold text-sip-blue">Masuk</Link></>}>
      {error && <Notice>{error}</Notice>}
      {done ? (
        <Notice ok>Pendaftaran berhasil. Cek email kamu untuk konfirmasi, lalu masuk.</Notice>
      ) : (
        <>
          <Field id="r-name" label="Nama lengkap" name="full_name" {...WAJIB} maxLength={150} autoComplete="name" />
          <Field id="r-email" label="Email" name="email" type="email" placeholder="nama@perusahaan.com" required autoComplete="email" />
          <div className="grid gap-[18px] sm:grid-cols-2">
            <Field id="r-pass" label="Kata sandi" name="password" type="password" placeholder="Min. 8 karakter" aria-describedby="r-hint" required minLength={8} autoComplete="new-password" />
            <Field id="r-pass2" label="Ulangi kata sandi" name="password2" type="password" required minLength={8} autoComplete="new-password" />
            <p id="r-hint" className="-mt-2 text-sm text-muted sm:col-span-2">Harus berisi huruf besar, huruf kecil, dan angka.</p>
          </div>
          <button className="sip-btn sip-btn-primary w-full" type="submit" disabled={busy}>
            {busy ? 'Memproses…' : 'Daftar'}
          </button>
        </>
      )}
    </AuthShell>
  );
}
