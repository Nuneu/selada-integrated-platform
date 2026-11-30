// Modul Corporate & Content — pemilik: Devina
// Website publik. Route di bawah "/" (di dalam PublicLayout).
import Home from './pages/Home.jsx';
import Services from './pages/Services.jsx';
import Contact from './pages/Contact.jsx';

export const publicRoutes = [
  { index: true, element: <Home /> },
  { path: 'layanan', element: <Services /> },
  { path: 'kontak', element: <Contact /> },
];

export const publicNav = [
  { to: '/', label: 'Beranda' },
  { to: '/#about', label: 'Tentang Kami' },
  { to: '/#services', label: 'Layanan' },
  { to: '/#portfolio', label: 'Portofolio' },
  { to: '/#news', label: 'Berita' },
  { to: '/#contact', label: 'Kontak' },
];
