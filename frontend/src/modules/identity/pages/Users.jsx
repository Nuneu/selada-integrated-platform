import { useState } from 'react';
import { AsyncState, PageHeader } from '@/app/components/ui.jsx';
import { useApi } from '@/app/hooks/useApi.js';
import { useBusy } from '@/app/hooks/useBusy.js';
import { tanggal } from '@/app/lib/format.js';
import { must, supabase } from '@/app/lib/supabase.js';
import { pesanError, ROLE, useAuth, WAJIB } from '../auth.jsx';

// Kelola pengguna (admin): buat akun, ubah role & status aktif, reset sandi.
// Buat akun dan reset sandi lewat Edge Function admin-create-user (butuh service role key, tidak boleh di frontend).
export default function Users() {
  const { profile: me } = useAuth();
  const [q, setQ] = useState('');
  const [msg, setMsg] = useState(null);
  const [form, setForm] = useState(null); // null = tertutup, 'new' = akun baru, {id,...} = reset sandi akun itu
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

  const callAdmin = async (body, ok) => {
    setMsg(null);
    const { error: err } = await supabase.functions.invoke('admin-create-user', { body });
    // Pesan galat Edge Function ada di body JSON; err.message hanya "non-2xx status code".
    const res = err?.context instanceof Response ? await err.context.json().catch(() => null) : null;
    if (!err) setForm(null);
    setMsg(err ? ['error', pesanError({ message: res?.error ?? res?.message ?? err.message })] : ['success', ok]);
  };

  const create = lock(async (e) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget));
    await callAdmin(f, `Akun ${f.email} dibuat sebagai ${ROLE[f.role][0]}.`);
    reload();
  });

  const resetPassword = lock(async (e) => {
    e.preventDefault();
    const password = new FormData(e.currentTarget).get('password');
    await callAdmin({ id: form.id, password }, `Kata sandi ${form.email} diganti. Berikan sandi baru ke pengguna.`);
  });

  const kw = q.trim().toLowerCase();
  const rows = (data ?? []).filter((u) => !kw || `${u.full_name} ${u.email}`.toLowerCase().includes(kw));

  return (
    <>
      <PageHeader
        title="Pengguna"
        subtitle="Kelola akun, role, dan hak akses."
        action={<button className="btn btn-accent" onClick={() => setForm('new')}>+ Pengguna Baru</button>}
      />
      {msg && <div className={`${msg[0]}-box`} role="status">{msg[1]}</div>}

      {form === 'new' && (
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
            <input id="nu-pass" name="password" type="password" className="input" required minLength={8}
              placeholder="Min. 8, huruf besar, kecil, angka" autoComplete="new-password" />
          </div>
          <div className="field">
            <label htmlFor="nu-role">Role *</label>
            <select id="nu-role" name="role" className="input" defaultValue="customer">
              {Object.entries(ROLE).map(([v, [l]]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </div>
          <div className="row">
            <button className="btn btn-primary" type="submit" disabled={busy}>{busy ? 'Memproses…' : 'Buat Akun'}</button>
            <button className="btn" type="button" onClick={() => setForm(null)}>Batal</button>
          </div>
        </form>
      )}
      {form?.id && (
        <form className="card" style={{ maxWidth: 560, marginBottom: 16 }} onSubmit={resetPassword} key={form.id}>
          <h3 style={{ marginBottom: 12 }}>Reset Sandi {form.email}</h3>
          <div className="field">
            <label htmlFor="rp-pass">Kata sandi baru *</label>
            <input id="rp-pass" name="password" type="password" className="input" required minLength={8} autoFocus
              placeholder="Min. 8, huruf besar, kecil, angka" autoComplete="new-password" />
          </div>
          <div className="row">
            <button className="btn btn-primary" type="submit" disabled={busy}>{busy ? 'Memproses…' : 'Simpan Sandi'}</button>
            <button className="btn" type="button" onClick={() => setForm(null)}>Batal</button>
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
            <thead><tr><th>Nama</th><th>Kontak</th><th>Role</th><th>Status</th><th>Terdaftar</th><th>Aksi</th></tr></thead>
            <tbody>
              {rows.map((u) => {
                const self = u.id === me?.id; // admin tidak boleh mengubah akunnya sendiri (cegah terkunci)
                return (
                  <tr key={u.id}>
                    <td>{u.full_name || '-'}</td>
                    <td>{u.email}<br /><small>{u.phone || '-'}</small></td>
                    <td>
                      <select
                        className="input" style={{ minWidth: 0 }} value={u.role} disabled={self || busy} aria-label={`Role ${u.email}`}
                        onChange={(e) => {
                          const role = e.target.value;
                          if (!window.confirm(`Ubah role ${u.email} dari ${ROLE[u.role][0]} menjadi ${ROLE[role][0]}?`)) return;
                          save(u, { role }, `role diubah ke ${ROLE[role][0]}`);
                        }}
                      >
                        {Object.entries(ROLE).map(([v, [l]]) => <option key={v} value={v}>{l}</option>)}
                      </select>
                    </td>
                    <td>
                      <button
                        className={`badge ${u.is_active ? 'green' : 'red'}`} disabled={self || busy}
                        title={self ? 'Akun sendiri' : 'Klik untuk mengubah'}
                        onClick={() => {
                          if (u.is_active && !window.confirm(`Nonaktifkan akun ${u.email}?`)) return;
                          save(u, { is_active: !u.is_active }, u.is_active ? 'dinonaktifkan' : 'diaktifkan');
                        }}
                      >
                        {u.is_active ? 'Aktif' : 'Nonaktif'}
                      </button>
                    </td>
                    <td>{tanggal(u.created_at)}</td>
                    <td>{self ? '-' : <button className="btn" disabled={busy} onClick={() => setForm(u)}>Reset Sandi</button>}</td>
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
