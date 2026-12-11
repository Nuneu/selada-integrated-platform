import { useState } from 'react';
import { AsyncState, PageHeader } from '@/app/components/ui.jsx';
import { useApi } from '@/app/hooks/useApi.js';
import { useBusy } from '@/app/hooks/useBusy.js';
import { tanggal } from '@/app/lib/format.js';
import { must, supabase } from '@/app/lib/supabase.js';
import { pesanError, ROLE, useAuth, WAJIB } from '../auth.jsx';

// Kelola pengguna (admin): buat akun, ubah role & status aktif.
// Pembuatan akun lewat Edge Function admin-create-user (butuh service role key, tidak boleh di frontend).
export default function Users() {
  const { profile: me } = useAuth();
  const [q, setQ] = useState('');
  const [msg, setMsg] = useState(null);
  const [creating, setCreating] = useState(false);
  const [busy, lock] = useBusy();
  const { data, loading, error, reload } = useApi(() =>
    must(supabase.from('profiles').select('*').order('created_at', { ascending: false })),
  );

  const save = lock(async (u, patch, label) => {
    setMsg(null);
    const { error: err } = await supabase.from('profiles').update(patch).eq('id', u.id);
    setMsg(err ? ['error', err.message] : ['success', `${u.full_name || u.email}: ${label}`]);
    reload();
  });

  const create = lock(async (e) => {
    e.preventDefault();
    setMsg(null);
    const f = Object.fromEntries(new FormData(e.currentTarget));
    const { error: err } = await supabase.functions.invoke('admin-create-user', { body: f });
    // Pesan galat Edge Function ada di body JSON; err.message hanya "non-2xx status code".
    const body = err?.context instanceof Response ? await err.context.json().catch(() => null) : null;
    if (!err) setCreating(false);
    setMsg(err ? ['error', pesanError({ message: body?.error ?? body?.message ?? err.message })]
      : ['success', `Akun ${f.email} dibuat sebagai ${ROLE[f.role][0]}.`]);
    reload();
  });

  const kw = q.trim().toLowerCase();
  const rows = (data ?? []).filter((u) => !kw || `${u.full_name} ${u.email}`.toLowerCase().includes(kw));

  return (
    <>
      <PageHeader
        title="Pengguna"
        subtitle="Kelola akun, role, dan hak akses."
        action={<button className="btn btn-accent" onClick={() => setCreating(true)}>+ Pengguna Baru</button>}
      />
      {msg && <div className={`${msg[0]}-box`} role="status">{msg[1]}</div>}

      {creating && (
        <form className="card" style={{ maxWidth: 560, marginBottom: 16 }} onSubmit={create}>
          <h3 style={{ marginBottom: 12 }}>Tambah Pengguna</h3>
          <div className="field">
            <label htmlFor="nu-name">Nama lengkap *</label>
            <input id="nu-name" name="full_name" className="input" {...WAJIB} />
          </div>
          <div className="field">
            <label htmlFor="nu-email">Email *</label>
            <input id="nu-email" name="email" type="email" className="input" required autoComplete="off" />
          </div>
          <div className="field">
            <label htmlFor="nu-pass">Kata sandi awal *</label>
            <input id="nu-pass" name="password" type="password" className="input" required minLength={6}
              placeholder="Min. 6 karakter" autoComplete="new-password" />
          </div>
          <div className="field">
            <label htmlFor="nu-role">Role *</label>
            <select id="nu-role" name="role" className="input" defaultValue="customer">
              {Object.entries(ROLE).map(([v, [l]]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </div>
          <div className="row">
            <button className="btn btn-primary" type="submit" disabled={busy}>{busy ? 'Memproses…' : 'Buat Akun'}</button>
            <button className="btn" type="button" onClick={() => setCreating(false)}>Batal</button>
          </div>
        </form>
      )}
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
                        className="input" value={u.role} disabled={self || busy} aria-label={`Role ${u.email}`}
                        onChange={(e) => save(u, { role: e.target.value }, `role diubah ke ${ROLE[e.target.value][0]}`)}
                      >
                        {Object.entries(ROLE).map(([v, [l]]) => <option key={v} value={v}>{l}</option>)}
                      </select>
                    </td>
                    <td>
                      <button
                        className={`badge ${u.is_active ? 'green' : 'red'}`} disabled={self || busy}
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
