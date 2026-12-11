import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import logoSip from '@/assets/logo-sip.png';
import { useAuth } from '@/modules/identity/auth.jsx';
import { COMPANY, SERVICES } from '@/modules/corporate/content.js';
import Icon from './Icon.jsx';

// Kerangka website publik (navbar + footer). Menu datang dari modul Corporate.
// Tema: atribut data-theme di <html>, disimpan di localStorage 'sip-theme' (lihat index.html).
export default function PublicLayout({ nav }) {
  const { pathname } = useLocation();
  const { session } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [dark, setDark] = useState(() => document.documentElement.dataset.theme === 'dark');
  const themeTimer = useRef();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Pindah halaman: tutup menu mobile dan kembali ke atas.
  useEffect(() => {
    setOpen(false);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);

  const toggleTheme = () => {
    const root = document.documentElement;
    const next = dark ? 'light' : 'dark';
    root.classList.add('sip-theming');
    root.dataset.theme = next;
    setDark(!dark);
    try { localStorage.setItem('sip-theme', next); } catch { /* mode privat: tema tidak tersimpan */ }
    clearTimeout(themeTimer.current);
    themeTimer.current = setTimeout(() => root.classList.remove('sip-theming'), 450);
  };

  const brand = (
    <>
      <img src={logoSip} alt="Logo SIP IT Solution" width="40" height="40" className="h-10 w-10 rounded-[10px] object-cover" />
      <span className="hidden sm:block">
        <b className="block whitespace-nowrap text-[15px] font-semibold leading-tight text-title">{COMPANY.brand}</b>
        <small className="block text-[13px] leading-tight text-muted">IT Solution</small>
      </span>
    </>
  );

  return (
    <div className="sip">
      <header className={`sip-nav${scrolled ? ' is-solid is-scrolled' : ''}${open ? ' is-solid is-open' : ''}`}>
        <div className="sip-wrap sip-nav-in">
          <Link to="/" className="mr-auto flex items-center gap-3">{brand}</Link>
          <nav id="sip-menu" className="sip-menu" aria-label="Menu utama">
            {nav.map((n) => <NavLink key={n.to} to={n.to} end={n.to === '/'}>{n.label}</NavLink>)}
          </nav>
          <div className="flex items-center gap-2">
            <button type="button" className="sip-iconbtn" onClick={toggleTheme}
              aria-label={dark ? 'Ganti ke tema terang' : 'Ganti ke tema gelap'}>
              <Icon name={dark ? 'sun' : 'moon'} />
            </button>
            {session
              ? <Link to="/app" className="sip-btn sip-btn-primary sip-btn-sm">Dasbor</Link>
              : <Link to="/login" className="sip-btn sip-btn-primary sip-btn-sm">Masuk</Link>}
            <button type="button" className="sip-iconbtn sip-burger" onClick={() => setOpen(!open)}
              aria-label={open ? 'Tutup menu' : 'Buka menu'} aria-expanded={open} aria-controls="sip-menu">
              <Icon name={open ? 'close' : 'menu'} />
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="bg-[var(--foot)] pb-7 pt-16 text-slate-400">
        <div className="sip-wrap">
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
            <div>
              <Link to="/" className="mb-[18px] flex items-center gap-3">
                <img src={logoSip} alt="Logo SIP IT Solution" width="40" height="40" className="h-10 w-10 rounded-[10px] object-cover" />
                <span>
                  <b className="block text-[15px] font-semibold leading-tight text-white">{COMPANY.brand}</b>
                  <small className="block text-[13px] leading-tight text-sip-yellow">{COMPANY.slogan}</small>
                </span>
              </Link>
              <p className="max-w-[340px] text-[14.5px]">Solusi digital terintegrasi untuk transformasi dan efisiensi bisnis, dari koperasi hingga UMKM.</p>
            </div>
            <FooterCol title="Perusahaan">
              <li><Link className="hover:text-white" to="/tentang">Tentang Kami</Link></li>
              <li><Link className="hover:text-white" to="/visi-misi">Visi &amp; Misi</Link></li>
              <li><Link className="hover:text-white" to="/portofolio">Portofolio</Link></li>
              <li><Link className="hover:text-white" to="/berita">Berita</Link></li>
            </FooterCol>
            <FooterCol title="Layanan">
              {SERVICES.map((s) => <li key={s.title}><Link className="hover:text-white" to="/layanan">{s.title}</Link></li>)}
            </FooterCol>
            <FooterCol title="Kontak">
              <li>{COMPANY.address}</li>
              <li><a className="hover:text-white" href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a></li>
              <li>{COMPANY.phone}</li>
            </FooterCol>
          </div>
          <div className="mt-12 flex flex-wrap justify-between gap-3 border-t border-white/10 pt-[22px] text-[13.5px]">
            <span>&copy; {new Date().getFullYear()} {COMPANY.name} &middot; SIP 5.0</span>
            <span>{COMPANY.slogan}</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

function FooterCol({ title, children }) {
  return (
    <div>
      <h4 className="mb-4 text-[15px] font-semibold tracking-normal text-white">{title}</h4>
      <ul className="grid gap-2.5 text-[14.5px] [overflow-wrap:anywhere]">{children}</ul>
    </div>
  );
}
