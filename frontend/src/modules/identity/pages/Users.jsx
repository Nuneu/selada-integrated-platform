import { useState } from 'react';
import { AsyncState, PageHeader } from '@/app/components/ui.jsx';
import { useApi } from '@/app/hooks/useApi.js';
import { tanggal } from '@/app/lib/format.js';
import { must, supabase } from '@/app/lib/supabase.js';
import { ROLE, useAuth } from '../auth.jsx';

// Kelola pengguna (admin): ubah role & status aktif.
// Akun baru dibuat lewat halaman Daftar (/register); role awal "customer".
export default function Users() {
  const { profile: me } = useAuth();
  const [q, setQ] = useState('');
  const [msg, setMsg] = useState(null);
  const { data, loading, error, reload } = useApi(() =>
    must(supabase.from('profiles').select('*').order('created_at', { ascending: false })),
  );

  const save = async (u, patch, label) => {
    setMsg(null);
    const { error: err } = await supabase.from('profiles').update(patch).eq('id', u.id);
    setMsg(err ? ['error', err.message] : ['success', `${u.full_name || u.email}: ${label}`]);
    reload();
  };

  const kw = q.trim().toLowerCase();
  const rows = (data ?? []).filter((u) => !kw || `${u.full_name} ${u.email}`.toLowerCase().includes(kw));

  return (
    <>
      <PageHeader title="Pengguna" subtitle="Kelola akun, role, dan hak akses." />
      {msg && <div className={`${msg[0]}-box`} role="status">{msg[1]}</div>}
      <input
        className="input" style={{ maxWidth: 320, marginBottom: 14 }} placeholder="Cari nama atau email…"
        value={q} onChange={(e) => setQ(e.target.value)} aria-label="Cari pengguna"
      />
      <AsyncState loading={loading} error={error} empty={!rows.length} onRetry={reload}>
        <div className="card table-wrap">
          <table>
            <thead><tr><th>Nama</th><th>Email</th><th>Telepon</th><th>Role</th><th>Status</th><th>Terdaftar</th></tr></thead>
            <tbody>
              {rows.map((u) => {
                const self = u.id === me?.id; // admin tidak boleh mengubah akunnya sendiri (cegah terkunci)
                return (
                  <tr key={u.id}>
                    <td>{u.full_name || '-'}</td>
                    <td>{u.email}</td>
                    <td>{u.phone || '-'}</td>
                    <td>
                      <select
                        className="input" value={u.role} disabled={self} aria-label={`Role ${u.email}`}
                        onChange={(e) => save(u, { role: e.target.value }, `role diubah ke ${ROLE[e.target.value][0]}`)}
                      >
                        {Object.entries(ROLE).map(([v, [l]]) => <option key={v} value={v}>{l}</option>)}
                      </select>
                    </td>
                    <td>
                      <button
                        className={`badge ${u.is_active ? 'green' : 'red'}`} disabled={self}
                        title={self ? 'Akun sendiri' : 'Klik untuk mengubah'}
                        onClick={() => save(u, { is_active: !u.is_active }, u.is_active ? 'dinonaktifkan' : 'diaktifkan')}
                      >
                        {u.is_active ? 'Aktif' : 'Nonaktif'}
                      </button>
                    </td>
                    <td>{tanggal(u.created_at)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </AsyncState>
    </>
  );
}
