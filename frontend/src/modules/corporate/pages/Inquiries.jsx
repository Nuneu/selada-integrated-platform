import { useState } from 'react';
import { api } from '../api.js';
import { useApi } from '@/app/hooks/useApi.js';
import { AsyncState, PageHeader } from '@/app/components/ui.jsx';
import { tanggal } from '@/app/lib/format.js';
import { useAuth } from '@/modules/identity/auth.jsx';

const STATUS = { new: 'Baru', in_progress: 'Diproses', closed: 'Selesai' };

export default function Inquiries() {
  const { profile, role } = useAuth();
  const { data, loading, error, reload } = useApi(api.getInquiries);
  const [msg, setMsg] = useState(null);

  const run = async (fn, ok) => {
    setMsg(null);
    try {
      await fn();
      setMsg(['success', ok]);
      reload();
    } catch (err) {
      setMsg(['error', err.message]);
    }
  };

  const update = (q, patch) => run(() => api.updateInquiry(q.id, { ...patch, handled_by: profile?.id }), 'Pesan diperbarui.');

  const note = (q) => {
    const text = window.prompt(`Catatan internal untuk pesan dari ${q.name}:`, q.staff_note ?? '');
    if (text !== null) update(q, { staff_note: text.trim() || null });
  };

  const remove = (q) => {
    if (!window.confirm(`Hapus pesan dari ${q.name}?`)) return;
    run(() => api.deleteInquiry(q.id), 'Pesan dihapus.');
  };

  return (
    <>
      <PageHeader title="Pesan Masuk" subtitle="Pertanyaan dari formulir kontak website." />
      {msg && <div className={`${msg[0]}-box`} role="status">{msg[1]}</div>}

      <AsyncState loading={loading} error={error} empty={!data?.length} onRetry={reload}>
        <div className="card table-wrap">
          <table>
            <thead>
              <tr><th>Tanggal</th><th>Pengirim</th><th>Pesan</th><th>Status</th><th /></tr>
            </thead>
            <tbody>
              {data?.map((q) => (
                <tr key={q.id}>
                  <td>{tanggal(q.created_at)}</td>
                  <td>
                    <strong>{q.name}</strong>{q.company && ` · ${q.company}`}<br />
                    <a href={`mailto:${q.email}`}>{q.email}</a>{q.phone && ` · ${q.phone}`}
                  </td>
                  <td style={{ whiteSpace: 'pre-wrap', maxWidth: 420 }}>
                    {q.subject && <strong>{q.subject}<br /></strong>}
                    {q.message}
                    {q.staff_note && <><br /><small style={{ color: 'var(--muted)' }}>Catatan: {q.staff_note}</small></>}
                  </td>
                  <td>
                    <select
                      className="input" aria-label={`Status pesan dari ${q.name}`} value={q.status}
                      onChange={(e) => update(q, { status: e.target.value })}
                    >
                      {Object.entries(STATUS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                    </select>
                  </td>
                  <td className="row" style={{ gap: 6 }}>
                    <button className="btn" onClick={() => note(q)}>Catatan</button>
                    {role === 'admin' && <button className="btn" onClick={() => remove(q)}>Hapus</button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </AsyncState>
    </>
  );
}
