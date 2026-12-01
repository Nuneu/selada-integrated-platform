import { Link } from 'react-router-dom';
import { AsyncState, PageHeader, StatCard } from '@/app/components/ui.jsx';
import { useApi } from '@/app/hooks/useApi.js';
import { supabase } from '@/app/lib/supabase.js';
import { ROLE, useAuth } from '../auth.jsx';

// Pintasan per role (dashboard berdasarkan hak akses)
const SHORTCUTS = {
  admin: [['/app/users', 'Kelola Pengguna'], ['/app/partners', 'Kelola Mitra'], ['/app/projects', 'Proyek'], ['/app/orders', 'Pesanan']],
  karyawan: [['/app/projects', 'Proyek'], ['/app/documents', 'Dokumen'], ['/app/orders', 'Pesanan']],
  partner: [['/app/partnership', 'Data Mitra'], ['/app/projects', 'Proyek'], ['/app/products', 'Katalog Produk']],
  customer: [['/app/products', 'Katalog Produk'], ['/app/orders', 'Pesanan Saya'], ['/app/partnership', 'Ajukan Kemitraan']],
};

const count = async (table, filter = (q) => q) => {
  const { count: n, error } = await filter(supabase.from(table).select('*', { count: 'exact', head: true }));
  if (error) throw new Error(error.message);
  return n;
};

function AdminStats() {
  const { data, loading, error, reload } = useApi(async () => ({
    users: await count('profiles'),
    active: await count('profiles', (q) => q.eq('is_active', true)),
    partners: await count('partners', (q) => q.eq('is_active', true)),
    pending: await count('partner_applications', (q) => q.eq('status', 'pending')),
  }));
  return (
    <AsyncState loading={loading} error={error} onRetry={reload}>
      <div className="grid-4">
        <StatCard label="Total Pengguna" value={data?.users} hint={`${data?.active} aktif`} />
        <StatCard label="Mitra Aktif" value={data?.partners} />
        <StatCard label="Pengajuan Mitra" value={data?.pending} hint="menunggu ditinjau" />
        <StatCard label="Nonaktif" value={(data?.users ?? 0) - (data?.active ?? 0)} />
      </div>
    </AsyncState>
  );
}

export default function Overview() {
  const { profile, role } = useAuth();
  return (
    <>
      <PageHeader
        title={`Selamat datang, ${profile.full_name || profile.email}`}
        subtitle={`Kamu masuk sebagai ${ROLE[role]?.[0]}.`}
      />
      {role === 'admin' && <AdminStats />}
      <div className="card">
        <h3 style={{ marginBottom: 12 }}>Pintasan</h3>
        <div className="row">
          {(SHORTCUTS[role] ?? []).map(([to, label]) => <Link key={to} className="btn" to={to}>{label}</Link>)}
        </div>
      </div>
    </>
  );
}
