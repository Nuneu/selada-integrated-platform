import { useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../auth/AuthProvider.jsx';

export default function Login() {
  const { user, loading, error: sessionError, profileError, configurationError, signIn } = useAuth();
  const location = useLocation();
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const destination = location.state?.from?.pathname || '/app';
  const visibleError = error || sessionError || profileError || configurationError;

  if (!loading && user) return <Navigate to={destination} replace />;

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    const form = new FormData(e.currentTarget);
    try {
      await signIn(String(form.get('email')).trim(), String(form.get('password')));
    } catch (signInError) {
      setError(signInError.message || 'Login gagal. Periksa kembali kredensial Anda.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-wrap">
      <form className="card auth-card" onSubmit={onSubmit}>
        <div className="brand-mark">SIP</div>
        <h1>Masuk</h1>
        <p style={{ color: 'var(--muted)', marginBottom: 16 }}>Selada Integrated Platform</p>
        {visibleError && <div className="error-box" role="alert">{visibleError}</div>}
        <div className="field">
          <label htmlFor="l-email">Email</label>
          <input id="l-email" name="email" type="email" className="input" placeholder="nama@perusahaan.com" autoComplete="email" required />
        </div>
        <div className="field">
          <label htmlFor="l-pass">Kata sandi</label>
          <input id="l-pass" name="password" type="password" className="input" autoComplete="current-password" required />
        </div>
        <button className="btn btn-primary" type="submit" style={{ width: '100%' }} disabled={submitting}>
          {submitting ? 'Memproses...' : 'Masuk'}
        </button>
        <p style={{ marginTop: 16, textAlign: 'center' }}>
          <Link to="/" style={{ color: 'var(--muted)' }}>← Kembali ke website</Link>
        </p>
      </form>
    </div>
  );
}
