import { Navigate, useRoutes } from 'react-router-dom';
import PublicLayout from './components/PublicLayout.jsx';
import DashboardLayout from './components/DashboardLayout.jsx';

// Setiap modul mengekspor route + menu miliknya sendiri.
// Tambah/ubah halaman cukup di folder modul masing-masing,
// file ini jarang perlu disentuh (ubah lewat Pull Request).
import { publicRoutes, publicNav, dashboardRoutes as corporateRoutes, dashboardNav as corporateNav } from '../modules/corporate/routes.jsx';
import { authRoutes, dashboardRoutes as identityRoutes, dashboardNav as identityNav } from '../modules/identity/routes.jsx';
import { AuthProvider, RequireAuth } from '../modules/identity/auth.jsx';
import { dashboardRoutes as operationsRoutes, dashboardNav as operationsNav } from '../modules/operations/routes.jsx';

const dashboardSections = [identityNav, operationsNav, corporateNav];

export default function App() {
  // Seluruh /app wajib login; pembatasan per role ada di routes.jsx tiap modul.
  const routes = useRoutes([
    { path: '/', element: <PublicLayout nav={publicNav} />, children: publicRoutes },
    ...authRoutes,
    {
      path: '/app',
      element: <RequireAuth><DashboardLayout sections={dashboardSections} /></RequireAuth>,
      children: [...identityRoutes, ...operationsRoutes, ...corporateRoutes],
    },
    { path: '*', element: <Navigate to="/" replace /> },
  ]);
  return <AuthProvider>{routes}</AuthProvider>;
}
