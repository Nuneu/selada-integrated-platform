// Modul User & Partner — pemilik: Nuneu
// Login (di luar dashboard) + halaman akun di bawah /app.
import Login from './pages/Login.jsx';
import Overview from './pages/Overview.jsx';
import Users from './pages/Users.jsx';
import Profile from './pages/Profile.jsx';
import Partners from './pages/Partners.jsx';
import RequireRole from './auth/RequireRole.jsx';

export const authRoutes = [
  { path: '/login', element: <Login /> },
];

export const dashboardRoutes = [
  { index: true, element: <Overview /> },
  { path: 'users', element: <RequireRole roles={['admin']}><Users /></RequireRole> },
  { path: 'partners', element: <RequireRole roles={['admin', 'partner']}><Partners /></RequireRole> },
  { path: 'profile', element: <Profile /> },
];

export const dashboardNav = {
  title: 'Akun & Pengguna',
  items: [
    { to: '/app', label: 'Ringkasan', end: true },
    { to: '/app/users', label: 'Pengguna', roles: ['admin'] },
    { to: '/app/partners', label: 'Mitra', roles: ['admin', 'partner'] },
    { to: '/app/profile', label: 'Profil' },
  ],
};
