import { useState } from 'react';
import { AsyncState, Badge, PageHeader } from '@/app/components/ui.jsx';
import { useApi } from '@/app/hooks/useApi.js';
import { useBusy } from '@/app/hooks/useBusy.js';
import { tanggal } from '@/app/lib/format.js';
import { must, supabase } from '@/app/lib/supabase.js';
import { ROLE, WAJIB } from '../auth.jsx';

const APP_STATUS = { pending: ['Menunggu', 'yellow'], approved: ['Disetujui', 'green'], rejected: ['Ditolak', 'red'] };
const FIELDS = [
  ['company_name', 'Nama perusahaan', true],
  ['contact_person', 'Narahubung', true],
  ['contact_phone', 'Telepon', false],
  ['contact_email', 'Email', false],
  ['address', 'Alamat', false],
];

// Kelola mitra (admin): tinjau pengajuan + tambah/ubah/nonaktifkan data mitra.
export default function Partners() {
  const [msg, setMsg] = useState(null);
  const [editing, setEditing] = useState(null); // null = form tertutup, {} = tambah, {id,...} = ubah
  const [busy, lock] = useBusy();

  const apps = useApi(() =>
    must(supabase.from('partner_applications').select('*, applicant:profiles!applicant_id(full_name, email)')
      .order('created_at', { ascending: false })),
  );
  const partners = useApi(() =>
    must(supabase.from('partners').select('*, account:profiles!profile_id(email, is_active)').order('company_name')),
  );
  const accounts = useApi(() => must(supabase.from('profiles').select('id, email').eq('role', 'partner').order('email')));

  const done = (err, ok) => {
    setMsg(err ? ['error', err.message] : ['success', ok]);
    apps.reload();
    partners.reload();
    accounts.reload();
  };

  const review = lock(async (a, approve) => {
    if (!window.confirm(`${approve ? 'Setujui' : 'Tolak'} pengajuan ${a.company_name}?`)) return;
    const { error } = await supabase.rpc('review_partner_application', { p_id: a.id, p_approve: approve });
    done(error, `Pengajuan ${a.company_name} ${approve ? 'disetujui' : 'ditolak'}.`);
  });

  const submit = lock(async (e) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget));
    for (const k in f) f[k] = f[k].trim() || null;
    // Pilihan akun baru hanya berisi akun ber-role partner, yang sudah punya akses. Status mitranya ikut aktif.
    if (f.profile_id && f.profile_id !== editing.profile_id) f.is_active = true;
    let { error } = editing.id
      ? await supabase.from('partners').update({ ...f, updated_at: new Date().toISOString() }).eq('id', editing.id)
      : await supabase.from('partners').insert(f);
    if (!error) setEditing(null);
    // Akses dibaca dari role akun, jadi akun yang dilepas dari mitra dikembalikan ke customer (role staf tidak disentuh).
    if (!error && editing.profile_id && f.profile_id !== editing.profile_id)
      ({ error } = await supabase.from('profiles').update({ role: 'customer' }).eq('id', editing.profile_id).eq('role', 'partner'));
    done(error, `Data mitra ${f.company_name} disimpan.`);
  });

  // Hak akses mengikuti role akun (get_my_role), bukan partners.is_active. Jadi mitra yang punya akun
  // dinonaktifkan dengan mengubah role partner -> customer (dan sebaliknya); trigger profiles_sync_partner
  // ikut mengubah partners.is_active. Mitra tanpa akun tidak bisa login, cukup datanya yang diubah.
  const toggle = lock(async (p) => {
    if (p.is_active && !window.confirm(`Nonaktifkan mitra ${p.company_name}?`)) return;
    const [from, to] = p.is_active ? ['partner', 'customer'] : ['customer', 'partner'];
    let { data, error } = p.profile_id
      ? await supabase.from('profiles').update({ role: to }).eq('id', p.profile_id).eq('role', from).select('id')
      : await supabase.from('partners')
        .update({ is_active: !p.is_active, updated_at: new Date().toISOString() }).eq('id', p.id).select('id');
    // Role akun bukan `from` (mis. sudah diubah jadi karyawan): jangan timpa role staf.
    if (!error && !data.length) error = new Error(`Role akun ${p.account?.email} bukan ${ROLE[from][0]}. Ubah lewat halaman Pengguna.`);
    done(error, `${p.company_name} ${p.is_active ? 'dinonaktifkan' : 'diaktifkan'}.`);
  });

  const pending = (apps.data ?? []).filter((a) => a.status === 'pending');
  // Akun mitra yang belum terhubung ke perusahaan, ditambah akun yang sedang terhubung ke data yang diubah.
  const freeAccounts = (accounts.data ?? []).filter((u) => !partners.data?.some((p) => p.profile_id === u.id));
  const accountOptions = editing?.profile_id
    ? [{ id: editing.profile_id, email: editing.account?.email }, ...freeAccounts] : freeAccounts;

  return (
    <>
      <PageHeader
        title="Mitra"
        subtitle="Pengajuan kemitraan dan data mitra perusahaan."
        action={<button className="btn btn-accent" onClick={() => setEditing({})}>+ Mitra Baru</button>}
      />
      {msg && <div className={`${msg[0]}-box`} role="status">{msg[1]}</div>}

      {editing && (
        <form className="card" style={{ maxWidth: 560, marginBottom: 16 }} onSubmit={submit} key={editing.id ?? 'new'}>
          <h3 style={{ marginBottom: 12 }}>{editing.id ? 'Ubah Mitra' : 'Tambah Mitra'}</h3>
          {FIELDS.map(([k, label, req]) => (
            <div className="field" key={k}>
              <label htmlFor={`pt-${k}`}>{label}{req && ' *'}</label>
              <input id={`pt-${k}`} name={k} className="input" {...(req && WAJIB)} defaultValue={editing[k] ?? ''}
                type={k === 'contact_email' ? 'email' : 'text'} />
            </div>
          ))}
          <div className="field">
            <label htmlFor="pt-profile_id">Akun login</label>
            <select id="pt-profile_id" name="profile_id" className="input" defaultValue={editing.profile_id ?? ''}>
              <option value="">Tanpa akun</option>
              {accountOptions.map((u) => <option key={u.id} value={u.id}>{u.email}</option>)}
            </select>
          </div>
          <div className="row">
            <button className="btn btn-primary" type="submit" disabled={busy}>{busy ? 'Menyimpan…' : 'Simpan'}</button>
            <button className="btn" type="button" onClick={() => setEditing(null)}>Batal</button>
          </div>
        </form>
      )}

      <h3 style={{ margin: '8px 0 12px' }}>Pengajuan Menunggu ({pending.length})</h3>
      <AsyncState loading={apps.loading} error={apps.error} empty={!pending.length} onRetry={apps.reload}>
        <div className="card table-wrap" style={{ marginBottom: 24 }}>
          <table>
            <thead><tr><th>Perusahaan</th><th>Pemohon</th><th>Kontak</th><th>Pesan</th><th>Tanggal</th><th>Aksi</th></tr></thead>
            <tbody>
              {pending.map((a) => (
                <tr key={a.id}>
                  <td>{a.company_name}</td>
                  <td>{a.applicant?.full_name || a.applicant?.email}</td>
                  <td>{a.contact_person}<br /><small>{a.contact_phone} {a.contact_email}</small></td>
                  <td>{a.message || '-'}</td>
                  <td>{tanggal(a.created_at)}</td>
                  <td className="row">
                    <button className="btn btn-primary" disabled={busy} onClick={() => review(a, true)}>Setujui</button>
                    <button className="btn" disabled={busy} onClick={() => review(a, false)}>Tolak</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </AsyncState>

      <h3 style={{ margin: '8px 0 12px' }}>Daftar Mitra</h3>
      <AsyncState loading={partners.loading} error={partners.error} empty={!partners.data?.length} onRetry={partners.reload}>
        <div className="card table-wrap" style={{ marginBottom: 24 }}>
          <table>
            <thead><tr><th>Perusahaan</th><th>Narahubung</th><th>Kontak</th><th>Akun</th><th>Status</th><th>Aksi</th></tr></thead>
            <tbody>
              {(partners.data ?? []).map((p) => (
                <tr key={p.id}>
                  <td>{p.company_name}<br /><small>{p.address}</small></td>
                  <td>{p.contact_person}</td>
                  <td>{p.contact_phone || '-'}<br /><small>{p.contact_email}</small></td>
                  <td>{p.account?.email || '-'}</td>
                  <td><Badge map={{ true: ['Aktif', 'green'], false: ['Nonaktif', 'red'] }} value={String(p.is_active)} />
                    {p.account?.is_active === false && <><br /><small>Akun login nonaktif</small></>}</td>
                  <td className="row">
                    <button className="btn" onClick={() => setEditing(p)}>Ubah</button>
                    <button className="btn" disabled={busy} onClick={() => toggle(p)}>{p.is_active ? 'Nonaktifkan' : 'Aktifkan'}</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </AsyncState>

      <h3 style={{ margin: '8px 0 12px' }}>Riwayat Pengajuan</h3>
      <div className="card table-wrap">
        <table>
          <thead><tr><th>Perusahaan</th><th>Pemohon</th><th>Status</th><th>Diajukan</th><th>Ditinjau</th></tr></thead>
          <tbody>
            {(apps.data ?? []).filter((a) => a.status !== 'pending').map((a) => (
              <tr key={a.id}>
                <td>{a.company_name}</td>
                <td>{a.applicant?.full_name || a.applicant?.email}</td>
                <td><Badge map={APP_STATUS} value={a.status} /></td>
                <td>{tanggal(a.created_at)}</td>
                <td>{tanggal(a.reviewed_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
