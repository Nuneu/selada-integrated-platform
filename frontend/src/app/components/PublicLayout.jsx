import { Link, Outlet, useLocation } from 'react-router-dom';
import logoSip from '@/assets/logo-sip.png';
import { useAuth } from '@/modules/identity/auth.jsx';

// Kerangka website publik (navbar + footer). Menu datang dari modul Corporate.
export default function PublicLayout({ nav }) {
  const { pathname, hash } = useLocation();
  const { session } = useAuth();
  const activeSection = pathname === '/layanan'
    ? '/#services'
    : pathname === '/kontak'
      ? '/#contact'
      : `${pathname}${hash}`;

  return (
    <div className="public">
      <header className="public-nav">
        <Link to="/" className="brand">
          <img className="brand-logo brand-logo-navbar" src={logoSip} alt="Logo PT Selada Indonesia Produktif" />
          <div className="brand-text">
            <strong>Selada Integrated Platform</strong>
            <small>IT SOLUTION</small>
          </div>
        </Link>
        <nav className="public-menu" aria-label="Menu publik">
          {nav.map((n) => {
            const active = n.to === '/'
              ? pathname === '/' && !hash
              : activeSection === n.to;
            return (
              <a
                key={n.to}
                href={n.to}
                className={`public-link${active ? ' active' : ''}`}
                aria-current={active ? 'location' : undefined}
              >
                {n.label}
              </a>
            );
          })}
          {session
            ? <Link to="/app" className="btn btn-primary">Dasbor</Link>
            : <Link to="/login" className="btn btn-primary">Masuk</Link>}
        </nav>
      </header>

      <main className="public-content">
        <Outlet />
      </main>

      <footer className="public-footer">
        <div className="public-footer-main">
          <Link to="/" className="brand">
            <img className="brand-logo brand-logo-footer" src={logoSip} alt="Logo PT Selada Indonesia Produktif" />
            <div className="brand-text">
              <strong>Selada Integrated Platform</strong>
              <small>BEYOND LIMITS, INTO TECH.</small>
            </div>
          </Link>
          <p>Informasi resmi perusahaan akan ditambahkan di sini.</p>
        </div>
        <nav className="public-footer-links" aria-label="Navigasi footer">
          <Link to="/layanan">Layanan</Link>
          <Link to="/kontak">Kontak</Link>
          <a href="/#top">Kembali ke atas ↑</a>
        </nav>
        <div className="public-footer-bottom">
          © 2026 PT Selada Indonesia Produktif · SIP 5.0
        </div>
      </footer>
    </div>
  );
}
