import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth.jsx';
import logoSip from '@/assets/logo-sip.png';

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
    <div className="auth-wrap">
      <form className="card auth-card" onSubmit={onSubmit}>
        <img className="auth-logo" src={logoSip} alt="Logo PT Selada Indonesia Produktif" />
        <h1>Masuk</h1>
        <p style={{ color: 'var(--muted)', marginBottom: 16 }}>Selada Integrated Platform</p>
        {error && <div className="error-box" role="alert">{error}</div>}
        <div className="field">
          <label htmlFor="l-email">Email</label>
          <input id="l-email" name="email" type="email" className="input" placeholder="nama@perusahaan.com" required autoComplete="email" />
        </div>
        <div className="field">
          <label htmlFor="l-pass">Kata sandi</label>
          <input id="l-pass" name="password" type="password" className="input" required autoComplete="current-password" />
        </div>
        <button className="btn btn-primary" type="submit" style={{ width: '100%' }} disabled={busy}>
          {busy ? 'Memproses…' : 'Masuk'}
        </button>
        <p style={{ marginTop: 16, textAlign: 'center', color: 'var(--muted)' }}>
          Belum punya akun? <Link to="/register">Daftar</Link>
        </p>
        <p style={{ marginTop: 8, textAlign: 'center' }}>
          <Link to="/" style={{ color: 'var(--muted)' }}>← Kembali ke website</Link>
        </p>
      </form>
    </div>
  );
}
