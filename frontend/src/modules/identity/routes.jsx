// Modul User & Partner — pemilik: Nuneu
// Login/daftar (di luar dashboard) + halaman akun di bawah /app.
// `roles` pada menu & route = RBAC: hanya role tersebut yang boleh melihat/membuka.
import { RequireAuth } from './auth.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Overview from './pages/Overview.jsx';
import Users from './pages/Users.jsx';
import Partners from './pages/Partners.jsx';
import Partnership from './pages/Partnership.jsx';
import Profile from './pages/Profile.jsx';

const only = (roles, el) => <RequireAuth roles={roles}>{el}</RequireAuth>;

export const authRoutes = [
  { path: '/login', element: <Login /> },
  { path: '/register', element: <Register /> },
];

export const dashboardRoutes = [
  { index: true, element: <Overview /> },
  { path: 'users', element: only(['admin'], <Users />) },
  { path: 'partners', element: only(['admin'], <Partners />) },
  { path: 'partnership', element: only(['customer', 'partner'], <Partnership />) },
  { path: 'profile', element: <Profile /> },
];

export const dashboardNav = {
  title: 'Akun & Pengguna',
  items: [
    { to: '/app', label: 'Ringkasan', end: true },
    { to: '/app/users', label: 'Pengguna', roles: ['admin'] },
    { to: '/app/partners', label: 'Mitra', roles: ['admin'] },
    { to: '/app/partnership', label: 'Kemitraan', roles: ['customer', 'partner'] },
    { to: '/app/profile', label: 'Profil' },
  ],
};
