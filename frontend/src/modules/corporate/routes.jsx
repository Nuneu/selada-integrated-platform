// Modul Corporate & Content — pemilik: Devina
// Website publik (route di bawah "/", di dalam PublicLayout) + CMS di dashboard (/app).
// `roles` = RBAC tampilan; penegakan sebenarnya ada di RLS database.
import { RequireAuth } from '@/modules/identity/auth.jsx';
import Home from './pages/Home.jsx';
import About from './pages/About.jsx';
import VisionMission from './pages/VisionMission.jsx';
import Services from './pages/Services.jsx';
import Portfolio from './pages/Portfolio.jsx';
import News from './pages/News.jsx';
import Contact from './pages/Contact.jsx';
import Article from './pages/Article.jsx';
import Articles from './pages/Articles.jsx';
import Inquiries from './pages/Inquiries.jsx';

const STAFF = ['admin', 'karyawan'];

export const publicRoutes = [
  { index: true, element: <Home /> },
  { path: 'tentang', element: <About /> },
  { path: 'visi-misi', element: <VisionMission /> },
  { path: 'layanan', element: <Services /> },
  { path: 'portofolio', element: <Portfolio /> },
  { path: 'berita', element: <News /> },
  { path: 'berita/:slug', element: <Article /> },
  { path: 'kontak', element: <Contact /> },
];

export const publicNav = [
  { to: '/', label: 'Beranda' },
  { to: '/tentang', label: 'Tentang Kami' },
  { to: '/visi-misi', label: 'Visi & Misi' },
  { to: '/layanan', label: 'Layanan' },
  { to: '/portofolio', label: 'Portofolio' },
  { to: '/berita', label: 'Berita' },
  { to: '/kontak', label: 'Kontak' },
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
