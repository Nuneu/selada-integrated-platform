// Modul Business Operations — pemilik: Gisel
// Route berada di bawah /app (dashboard). Tambah halaman baru di sini.
// `roles` = RBAC tampilan; penegakan sebenarnya ada di RLS database.
import { RequireAuth } from '@/modules/identity/auth.jsx';
import OperationsOverview from './pages/OperationsOverview.jsx';
import Projects from './pages/Projects.jsx';
import ProjectDetail from './pages/ProjectDetail.jsx';
import Documents from './pages/Documents.jsx';
import Products from './pages/Products.jsx';
import Cart from './pages/Cart.jsx';
import Orders from './pages/Orders.jsx';
import Reports from './pages/Reports.jsx';

const STAFF = ['admin', 'karyawan'];
const PROJECT = [...STAFF, 'partner'];
const BUYER = ['partner']; // Pelanggan tidak boleh melihat katalog (Dokumentasi Alur 7.1)
const CATALOG = [...STAFF, 'partner'];
const ORDERS = [...STAFF, 'partner']; // customer tidak bisa memesan, jadi tidak perlu halaman Pesanan
const only = (roles, el) => <RequireAuth roles={roles}>{el}</RequireAuth>;

export const dashboardRoutes = [
  { path: 'operations', element: only(STAFF, <OperationsOverview />) },
  { path: 'projects', element: only(PROJECT, <Projects />) },
  { path: 'projects/:id', element: only(PROJECT, <ProjectDetail />) },
  { path: 'documents', element: only(PROJECT, <Documents />) },
  { path: 'products', element: only(CATALOG, <Products />) },
  { path: 'cart', element: only(BUYER, <Cart />) },
  { path: 'orders', element: only(ORDERS, <Orders />) },
  { path: 'reports', element: only(STAFF, <Reports />) },
];

export const dashboardNav = {
  title: 'Business Operations',
  items: [
    { to: '/app/operations', label: 'Ringkasan Operasi', roles: STAFF },
    { to: '/app/projects', label: 'Proyek', roles: PROJECT },
    { to: '/app/documents', label: 'Dokumen', roles: PROJECT },
    { to: '/app/products', label: 'Katalog Produk', roles: CATALOG },
    { to: '/app/cart', label: 'Keranjang', roles: BUYER },
    { to: '/app/orders', label: 'Pesanan', roles: ORDERS },
    { to: '/app/reports', label: 'Laporan', roles: STAFF },
  ],
};
