import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth.jsx';
import AuthShell, { Field, Notice } from '../AuthShell.jsx';

export default function Login() {
  const { session, profile, signIn } = useAuth();
  const navigate = useNavigate();
  const from = useLocation().state?.from ?? '/app';
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (session && profile?.is_active) return <Navigate to={from} replace />;

  const onSubmit = async (e) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    setError('');
    try {
      await signIn(f.get('email').trim(), f.get('password'));
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell title="Masuk" subtitle="Masuk ke dasbor Selada Integrated Platform." onSubmit={onSubmit}
      footer={<>Belum punya akun? <Link to="/register" className="font-semibold text-sip-blue">Daftar</Link></>}>
      {error && <Notice>{error}</Notice>}
      <Field id="l-email" label="Email" name="email" type="email" placeholder="nama@perusahaan.com" required autoComplete="email" />
      <Field id="l-pass" label="Kata sandi" name="password" type="password" required autoComplete="current-password" />
      <button className="sip-btn sip-btn-primary w-full" type="submit" disabled={busy}>
        {busy ? 'Memproses…' : 'Masuk'}
      </button>
    </AuthShell>
  );
}
