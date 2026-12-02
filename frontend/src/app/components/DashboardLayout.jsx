import { Link, NavLink, Outlet } from 'react-router-dom';
import { ROLE, useAuth } from '@/modules/identity/auth.jsx';

// Kerangka dashboard (sidebar + topbar).
// Menu dirakit dari `dashboardNav` tiap modul: { title, items: [{ to, label, end?, roles? }] }.
// Item dengan `roles` hanya tampil untuk role tersebut (RBAC); tanpa `roles` = semua user login.
export default function DashboardLayout({ sections }) {
  const { profile, role, signOut } = useAuth();
  const visible = sections
    .map((s) => ({ ...s, items: s.items.filter((i) => !i.roles || i.roles.includes(role)) }))
    .filter((s) => s.items.length);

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
          {visible.map((s) => (
            <div key={s.title}>
              <div className="nav-label">{s.title.toUpperCase()}</div>
              {s.items.map((i) => (
                <NavLink key={i.to} to={i.to} end={i.end}>{i.label}</NavLink>
              ))}
            </div>
          ))}
        </nav>
      </aside>

      <div className="main">
        <header className="topbar">
          <Link to="/" className="role">← Kembali ke website</Link>
          <div className="row" style={{ gap: 10 }}>
            <span className="role">{profile?.full_name || profile?.email} · {ROLE[role]?.[0]}</span>
            <Link to="/app/profile" className="avatar" title="Profil">
              {(profile?.full_name || profile?.email || '?')[0].toUpperCase()}
            </Link>
            <button className="btn" onClick={signOut}>Keluar</button>
          </div>
        </header>
        <main className="content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
