import { useAuth } from './AuthProvider.jsx';

export default function RequireRole({ roles, children }) {
  const { profile } = useAuth();

  if (!roles.includes(profile?.role)) {
    return <div className="card state" role="alert">Anda tidak memiliki akses ke halaman ini.</div>;
  }
  return children;
}
