// Modul Corporate & Content — pemilik: Devina
// Website publik (route di bawah "/", di dalam PublicLayout) + CMS di dashboard (/app).
// `roles` = RBAC tampilan; penegakan sebenarnya ada di RLS database.
import { RequireAuth } from '@/modules/identity/auth.jsx';
import Home from './pages/Home.jsx';
import Services from './pages/Services.jsx';
import Contact from './pages/Contact.jsx';
import Article from './pages/Article.jsx';
import Articles from './pages/Articles.jsx';
import Inquiries from './pages/Inquiries.jsx';

const STAFF = ['admin', 'karyawan'];

export const publicRoutes = [
  { index: true, element: <Home /> },
  { path: 'layanan', element: <Services /> },
  { path: 'kontak', element: <Contact /> },
  { path: 'berita/:slug', element: <Article /> },
];

export const publicNav = [
  { to: '/', label: 'Beranda' },
  { to: '/#about', label: 'Tentang Kami' },
  { to: '/#services', label: 'Layanan' },
  { to: '/#portfolio', label: 'Portofolio' },
  { to: '/#news', label: 'Berita' },
  { to: '/#contact', label: 'Kontak' },
];

export const dashboardRoutes = [
  { path: 'articles', element: <RequireAuth roles={STAFF}><Articles /></RequireAuth> },
  { path: 'inquiries', element: <RequireAuth roles={STAFF}><Inquiries /></RequireAuth> },
];

export const dashboardNav = {
  title: 'Corporate & Content',
  items: [
    { to: '/app/articles', label: 'Artikel & Berita', roles: STAFF },
    { to: '/app/inquiries', label: 'Pesan Masuk', roles: STAFF },
  ],
};
