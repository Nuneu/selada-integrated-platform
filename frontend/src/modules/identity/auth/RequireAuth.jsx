import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './AuthProvider.jsx';

export default function RequireAuth({ children }) {
  const { user, loading, profile, profileLoading, profileError, refreshProfile } = useAuth();
  const location = useLocation();

  if (loading || (user && profileLoading)) return <div className="card state">Memeriksa sesi dan profil...</div>;
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  if (profileError) {
    return (
      <div className="card state" role="alert">
        <p style={{ color: 'var(--danger)', marginBottom: 12 }}>{profileError}</p>
        <button className="btn" type="button" onClick={refreshProfile}>Coba lagi</button>
      </div>
    );
  }
  if (!profile) return <div className="card state">Profil pengguna belum tersedia.</div>;
  return children;
}
