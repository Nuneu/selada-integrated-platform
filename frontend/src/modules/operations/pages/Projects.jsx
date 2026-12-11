import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, fromForm } from '../api/index.js';
import { useApi } from '@/app/hooks/useApi.js';
import { AsyncState, Badge, PageHeader, Progress } from '@/app/components/ui.jsx';
import { PROJECT_STATUS, tanggal } from '@/app/lib/format.js';
import { useAuth } from '@/modules/identity/auth.jsx';

export default function Projects() {
  const { role } = useAuth();
  const navigate = useNavigate();
  const { data, loading, error, reload } = useApi(api.getProjects);
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState(null);
  const rows = (data ?? []).filter((p) => `${p.code} ${p.name}`.toLowerCase().includes(q.toLowerCase()));

  const create = async (e) => {
    e.preventDefault();
    setMsg(null);
    try {
      const { id } = await api.createProject(fromForm(e));
      navigate(`/app/projects/${id}`);
    } catch (err) {
      setMsg(err.message.includes('projects_code_key') ? 'Kode proyek sudah dipakai.' : err.message);
    }
  };

  return (
    <>
      <PageHeader
        title="Proyek"
        subtitle={role === 'partner' ? 'Proyek yang melibatkan perusahaan Anda.' : 'Kelola proyek, penugasan staf, dan progres.'}
        action={role === 'admin' && (
          <button className="btn btn-accent" onClick={() => setOpen(!open)}>{open ? 'Tutup' : '+ Proyek Baru'}</button>
        )}
      />

      {open && (
        <form className="card" style={{ maxWidth: 640, marginBottom: 16 }} onSubmit={create}>
          <h3 style={{ marginBottom: 12 }}>Proyek Baru</h3>
          {msg && <div className="error-box" role="alert">{msg}</div>}
          <div className="grid-2">
            <div className="field">
              <label htmlFor="pj-code">Kode *</label>
              <input id="pj-code" name="code" className="input" required placeholder="PRJ-2026-001" maxLength={30} />
            </div>
            <div className="field">
              <label htmlFor="pj-name">Nama *</label>
              <input id="pj-name" name="name" className="input" required maxLength={200} />
            </div>
            <div className="field">
              <label htmlFor="pj-status">Status</label>
              <select id="pj-status" name="status" className="input" defaultValue="draft">
                {Object.entries(PROJECT_STATUS).map(([v, [l]]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </div>
            <div className="field">
              <label htmlFor="pj-priority">Prioritas</label>
              <select id="pj-priority" name="priority" className="input" defaultValue="medium">
                <option value="low">Rendah</option><option value="medium">Sedang</option><option value="high">Tinggi</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="pj-start">Mulai</label>
              <input id="pj-start" name="start_date" type="date" className="input" />
            </div>
            <div className="field">
              <label htmlFor="pj-due">Tenggat</label>
              <input id="pj-due" name="due_date" type="date" className="input" />
            </div>
          </div>
          <div className="field">
            <label htmlFor="pj-desc">Deskripsi</label>
            <textarea id="pj-desc" name="description" className="input" rows={3} />
          </div>
          <button className="btn btn-primary" type="submit">Simpan</button>
        </form>
      )}

      <div className="card">
        <div className="row" style={{ marginBottom: 14 }}>
          <input
            className="input" placeholder="Cari kode atau nama proyek…" aria-label="Cari proyek"
            value={q} onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <AsyncState loading={loading} error={error} empty={!rows.length} onRetry={reload}>
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Kode</th><th>Nama</th><th>Status</th><th>Progres</th><th>Tenggat</th><th></th></tr>
              </thead>
              <tbody>
                {rows.map((p) => (
                  <tr key={p.id}>
                    <td>{p.code}</td>
                    <td><Link to={`/app/projects/${p.id}`}>{p.name}</Link></td>
                    <td><Badge map={PROJECT_STATUS} value={p.status} /></td>
                    <td style={{ width: 200 }}><Progress value={p.progress} /></td>
                    <td>{tanggal(p.due_date)}</td>
                    <td><Link to={`/app/projects/${p.id}`} className="btn">Detail</Link></td>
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
