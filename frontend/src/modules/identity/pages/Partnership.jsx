import { useState } from 'react';
import { AsyncState, Badge, PageHeader } from '@/app/components/ui.jsx';
import { useApi } from '@/app/hooks/useApi.js';
import { useBusy } from '@/app/hooks/useBusy.js';
import { tanggal } from '@/app/lib/format.js';
import { must, supabase } from '@/app/lib/supabase.js';
import { pesanError, useAuth, WAJIB } from '../auth.jsx';

const APP_STATUS = { pending: ['Menunggu', 'yellow'], approved: ['Disetujui', 'green'], rejected: ['Ditolak', 'red'] };

// Pelanggan: ajukan diri menjadi mitra. Mitra: lihat data perusahaan mitra.
export default function Partnership() {
  const { profile, refreshProfile } = useAuth();
  const [msg, setMsg] = useState(null);
  const [busy, lock] = useBusy();
  const { data, loading, error, reload } = useApi(async () => ({
    apps: await must(supabase.from('partner_applications').select('*').eq('applicant_id', profile.id)
      .order('created_at', { ascending: false })),
    partner: await must(supabase.from('partners').select('*').eq('profile_id', profile.id).maybeSingle()),
  }), [profile.id]);

  const hasPending = data?.apps.some((a) => a.status === 'pending');

  const submit = lock(async (e) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget));
    for (const k in f) f[k] = f[k].trim() || null;
    const { error: err } = await supabase.from('partner_applications').insert({ ...f, applicant_id: profile.id });
    setMsg(err ? ['error', pesanError(err)] : ['success', 'Pengajuan terkirim. Admin akan meninjau.']);
    if (!err) reload(); // saat gagal jangan muat ulang, supaya isian form tidak hilang
    refreshProfile(); // role bisa sudah berubah bila admin baru menyetujui
  });

  return (
    <>
      <PageHeader title="Kemitraan" subtitle="Pengajuan dan data kemitraan dengan PT Selada Indonesia Produktif." />
      {msg && <div className={`${msg[0]}-box`} role="status">{msg[1]}</div>}
      <AsyncState loading={loading} error={error} onRetry={reload}>
        {data?.partner && (
          <div className="card" style={{ maxWidth: 560, marginBottom: 16 }}>
            <h3 style={{ marginBottom: 12 }}>Data Mitra</h3>
            <p><strong>{data.partner.company_name}</strong></p>
            <p>Narahubung: {data.partner.contact_person}</p>
            <p>Telepon: {data.partner.contact_phone || '-'} · Email: {data.partner.contact_email || '-'}</p>
            <p>Alamat: {data.partner.address || '-'}</p>
            <p style={{ marginTop: 8 }}>
              <Badge map={{ true: ['Aktif', 'green'], false: ['Nonaktif', 'red'] }} value={String(data.partner.is_active)} />
            </p>
          </div>
        )}

        {profile.role === 'partner' && !data?.partner && (
          <div className="card state">Data perusahaan belum dihubungkan ke akun kamu. Hubungi admin.</div>
        )}

        {profile.role === 'customer' && !hasPending && (
          <form className="card" style={{ maxWidth: 560, marginBottom: 16 }} onSubmit={submit}>
            <h3 style={{ marginBottom: 12 }}>Ajukan Kemitraan</h3>
            <div className="field">
              <label htmlFor="pa-company">Nama perusahaan *</label>
              <input id="pa-company" name="company_name" className="input" {...WAJIB} />
            </div>
            <div className="field">
              <label htmlFor="pa-person">Narahubung *</label>
              <input id="pa-person" name="contact_person" className="input" {...WAJIB} defaultValue={profile.full_name} />
            </div>
            <div className="field">
              <label htmlFor="pa-phone">Telepon *</label>
              <input id="pa-phone" name="contact_phone" className="input" {...WAJIB} defaultValue={profile.phone ?? ''} />
            </div>
            <div className="field">
              <label htmlFor="pa-email">Email perusahaan</label>
              <input id="pa-email" name="contact_email" type="email" className="input" />
            </div>
            <div className="field">
              <label htmlFor="pa-msg">Pesan</label>
              <textarea id="pa-msg" name="message" className="input" rows={3} />
            </div>
            <button className="btn btn-primary" type="submit" disabled={busy}>{busy ? 'Mengirim…' : 'Kirim Pengajuan'}</button>
          </form>
        )}

        {!!data?.apps.length && (
          <div className="card table-wrap">
            <table>
              <thead><tr><th>Perusahaan</th><th>Status</th><th>Diajukan</th><th>Ditinjau</th></tr></thead>
              <tbody>
                {data.apps.map((a) => (
                  <tr key={a.id}>
                    <td>{a.company_name}</td>
                    <td><Badge map={APP_STATUS} value={a.status} /></td>
                    <td>{tanggal(a.created_at)}</td>
                    <td>{tanggal(a.reviewed_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </AsyncState>
    </>
  );
}
