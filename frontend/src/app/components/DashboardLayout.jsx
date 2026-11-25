import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../modules/identity/auth/AuthProvider.jsx';

// Kerangka dashboard (sidebar + topbar).
// Menu dirakit dari `dashboardNav` tiap modul: { title, items: [{ to, label, end? }] }.
// Nanti menu dirender berdasarkan permission user (GET /api/auth/me).
export default function DashboardLayout({ sections }) {
  const { user, profile, signOut } = useAuth();
  const navigate = useNavigate();
  const [signOutError, setSignOutError] = useState('');

  const handleSignOut = async () => {
    setSignOutError('');
    try {
      await signOut();
      navigate('/login', { replace: true });
    } catch (error) {
      setSignOutError(error.message || 'Logout gagal. Silakan coba lagi.');
    }
  };

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">SIP</div>
          <div className="brand-text">
            <strong>Dashboard</strong>
            <small>IT SOLUTION</small>
          </div>
        </div>
        <nav className="nav" aria-label="Menu dashboard">
          {sections.map((s) => {
            const items = s.items.filter((item) => !item.roles || item.roles.includes(profile?.role));
            if (!items.length) return null;
            return (
            <div key={s.title}>
              <div className="nav-label">{s.title.toUpperCase()}</div>
              {items.map((i) => (
                <NavLink key={i.to} to={i.to} end={i.end}>{i.label}</NavLink>
              ))}
            </div>
            );
          })}
        </nav>
      </aside>

      <div className="main">
        <header className="topbar">
          <Link to="/" className="role">← Kembali ke website</Link>
          <div className="row">
            <span className="role">{profile?.full_name || user?.email}</span>
            <button type="button" className="btn" onClick={handleSignOut}>Keluar</button>
          </div>
        </header>
        {signOutError && <p className="error-box" role="alert">{signOutError}</p>}
        <main className="content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
