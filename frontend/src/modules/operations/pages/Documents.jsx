import { useState } from 'react';
import { api, fromForm } from '../api/index.js';
import { useApi } from '@/app/hooks/useApi.js';
import { AsyncState, Badge, PageHeader } from '@/app/components/ui.jsx';
import { VISIBILITY, tanggal, ukuranFile } from '@/app/lib/format.js';
import { useAuth } from '@/modules/identity/auth.jsx';

const MAX = 10 * 1024 * 1024; // sama dengan batas bucket "documents"

export default function Documents() {
  const { role, profile } = useAuth();
  const staff = role === 'admin' || role === 'karyawan';
  const { data, loading, error, reload } = useApi(api.getDocuments);
  const projects = useApi(() => (staff ? api.getProjects() : Promise.resolve([])), [staff]);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);

  const upload = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const f = fromForm(e);
    if (!f.file?.size) return setMsg(['error', 'Pilih berkas terlebih dahulu.']);
    if (f.file.size > MAX) return setMsg(['error', 'Ukuran berkas maksimal 10 MB.']);
    setBusy(true);
    setMsg(null);
    try {
      await api.uploadDocument({ ...f, project_id: f.project_id ? Number(f.project_id) : null });
      form.reset();
      setMsg(['success', 'Dokumen diunggah.']);
      reload();
    } catch (err) {
      setMsg(['error', err.message]);
    } finally {
      setBusy(false);
    }
  };

  const download = async (d) => {
    try {
      // Bukan window.open: Safari memblokirnya sesudah await. Berkas tetap terunduh tanpa pindah halaman.
      window.location.assign(await api.downloadUrl(d));
    } catch (err) {
      setMsg(['error', err.message]);
    }
  };

  const remove = async (d) => {
    if (!window.confirm(`Hapus dokumen "${d.title}"?`)) return;
    try {
      await api.deleteDocument(d);
      setMsg(['success', 'Dokumen dihapus.']);
      reload();
    } catch (err) {
      setMsg(['error', err.message]);
    }
  };

  return (
    <>
      <PageHeader
        title="Dokumen"
        subtitle="Dokumen proyek dengan pengaturan akses."
        action={staff && (
          <button className="btn btn-accent" onClick={() => setOpen(!open)}>{open ? 'Tutup' : '+ Unggah Dokumen'}</button>
        )}
      />
      {msg && <div className={`${msg[0]}-box`} role="status">{msg[1]}</div>}

      {open && (
        <form className="card" style={{ maxWidth: 640, marginBottom: 16 }} onSubmit={upload}>
          <div className="grid-2">
            <div className="field">
              <label htmlFor="doc-title">Judul *</label>
              <input id="doc-title" name="title" className="input" required maxLength={200} />
            </div>
            <div className="field">
              <label htmlFor="doc-project">Proyek</label>
              <select id="doc-project" name="project_id" className="input">
                <option value="">(tanpa proyek)</option>
                {projects.data?.map((p) => <option key={p.id} value={p.id}>{p.code} · {p.name}</option>)}
              </select>
            </div>
            <div className="field">
              <label htmlFor="doc-vis">Akses</label>
              <select id="doc-vis" name="visibility" className="input" defaultValue="internal">
                <option value="internal">Internal (admin & karyawan)</option>
                <option value="shared">Dibagikan (+ klien proyek)</option>
                <option value="private">Privat (admin & pengunggah)</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="doc-file">Berkas * (maks 10 MB)</label>
              <input id="doc-file" name="file" type="file" className="input" required />
            </div>
          </div>
          <div className="field">
            <label htmlFor="doc-desc">Keterangan</label>
            <textarea id="doc-desc" name="description" className="input" rows={2} />
          </div>
          <button className="btn btn-primary" type="submit" disabled={busy}>{busy ? 'Mengunggah…' : 'Unggah'}</button>
        </form>
      )}

      <div className="card">
        <AsyncState loading={loading} error={error} empty={!data?.length} onRetry={reload}>
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Judul</th><th>Proyek</th><th>Berkas</th><th>Ukuran</th><th>Akses</th><th>Diunggah</th><th /></tr>
              </thead>
              <tbody>
                {data?.map((d) => (
                  <tr key={d.id}>
                    <td>{d.title}</td>
                    <td>{d.projects?.code ?? '-'}</td>
                    <td>{d.file_name}</td>
                    <td>{d.file_size != null ? ukuranFile(d.file_size) : '-'}</td>
                    <td><Badge map={VISIBILITY} value={d.visibility} /></td>
                    <td>{tanggal(d.created_at)}</td>
                    <td className="row" style={{ gap: 6 }}>
                      <button className="btn" onClick={() => download(d)}>Unduh</button>
                      {(role === 'admin' || d.uploaded_by === profile?.id) && (
                        <button className="btn" onClick={() => remove(d)}>Hapus</button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </AsyncState>
      </div>
    </>
  );
}
