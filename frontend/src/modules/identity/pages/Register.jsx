import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '@/app/lib/supabase.js';
import { pesanError } from '../auth.jsx';

// Pendaftaran akun baru. Role awal selalu "customer" (diatur trigger handle_new_user di database);
// role lain diberikan admin lewat halaman Pengguna.
export default function Register() {
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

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
    <div className="auth-wrap">
      <form className="card auth-card" onSubmit={onSubmit}>
        <div className="brand-mark">SIP</div>
        <h1>Daftar Akun</h1>
        <p style={{ color: 'var(--muted)', marginBottom: 16 }}>Selada Integrated Platform</p>
        {error && <div className="error-box" role="alert">{error}</div>}
        {done ? (
          <div className="success-box">Pendaftaran berhasil. Cek email kamu untuk konfirmasi, lalu masuk.</div>
        ) : (
          <>
            <div className="field">
              <label htmlFor="r-name">Nama lengkap</label>
              <input id="r-name" name="full_name" className="input" required maxLength={150} autoComplete="name" />
            </div>
            <div className="field">
              <label htmlFor="r-email">Email</label>
              <input id="r-email" name="email" type="email" className="input" required autoComplete="email" />
            </div>
            <div className="field">
              <label htmlFor="r-pass">Kata sandi (min. 6 karakter)</label>
              <input id="r-pass" name="password" type="password" className="input" required minLength={6} autoComplete="new-password" />
            </div>
            <div className="field">
              <label htmlFor="r-pass2">Ulangi kata sandi</label>
              <input id="r-pass2" name="password2" type="password" className="input" required minLength={6} autoComplete="new-password" />
            </div>
            <button className="btn btn-primary" type="submit" style={{ width: '100%' }} disabled={busy}>
              {busy ? 'Memproses…' : 'Daftar'}
            </button>
          </>
        )}
        <p style={{ marginTop: 16, textAlign: 'center', color: 'var(--muted)' }}>
          Sudah punya akun? <Link to="/login">Masuk</Link>
        </p>
      </form>
    </div>
  );
}
