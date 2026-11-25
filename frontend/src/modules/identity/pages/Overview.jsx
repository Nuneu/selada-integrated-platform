import { Link } from 'react-router-dom';
import { PageHeader } from '@/app/components/ui.jsx';
import { useAuth } from '../auth/AuthProvider.jsx';

export default function Overview() {
  const { profile } = useAuth();
  const roleLabels = {
    admin: 'Administrator',
    customer: 'Customer',
    partner: 'Partner',
    karyawan: 'Karyawan',
  };

  return (
    <>
      <PageHeader
        title={`Selamat datang${profile?.full_name ? `, ${profile.full_name}` : ''}`}
        subtitle={`Anda masuk sebagai ${roleLabels[profile?.role] ?? 'Pengguna'}.`}
      />
      <div className="card">
        <h2 style={{ fontSize: 16, marginBottom: 8 }}>Akun Anda</h2>
        <p style={{ color: 'var(--muted)' }}>Sesi aktif dan profil telah diverifikasi.</p>
        <div className="row" style={{ marginTop: 16 }}>
          <Link className="btn btn-primary" to="/app/profile">Lihat profil</Link>
          {profile?.role === 'admin' && <Link className="btn" to="/app/users">Kelola pengguna</Link>}
          {(profile?.role === 'admin' || profile?.role === 'partner') && <Link className="btn" to="/app/partners">Mitra</Link>}
        </div>
      </div>
    </>
  );
}
