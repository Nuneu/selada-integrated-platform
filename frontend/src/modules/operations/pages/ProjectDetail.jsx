import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, fromForm } from '../api/index.js';
import { useApi } from '@/app/hooks/useApi.js';
import { AsyncState, Badge, PageHeader, Progress } from '@/app/components/ui.jsx';
import { PROJECT_STATUS, tanggal } from '@/app/lib/format.js';
import { useAuth } from '@/modules/identity/auth.jsx';

export default function ProjectDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { role, profile } = useAuth();
  const [msg, setMsg] = useState(null);
  const { data: p, loading, error, reload } = useApi(() => api.getProject(id), [id]);
  const people = useApi(() => (role === 'admin' ? api.getPeople() : Promise.resolve([])), [role]);

  const isAdmin = role === 'admin';
  const canUpdate = isAdmin || (role === 'karyawan' && p?.members.some((m) => m.user_id === profile?.id));

  // jalankan aksi, tampilkan pesan, muat ulang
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

  const addUpdate = (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const f = fromForm(e);
    run(async () => {
      await api.addProjectUpdate({
        project_id: Number(id), progress: Number(f.progress), status: f.status, note: f.note,
        visible_to_client: f.visible_to_client === 'on',
      });
      form.reset();
    }, 'Progres ditambahkan.');
  };

  const assign = (e, kind) => {
    e.preventDefault();
    const f = fromForm(e);
    if (!f.user_id) return;
    run(() => (kind === 'member' ? api.addMember(Number(id), f.user_id, f.role_label) : api.addClient(Number(id), f.user_id)),
      kind === 'member' ? 'Staf ditugaskan.' : 'Klien ditambahkan.');
  };

  const remove = async () => {
    if (!window.confirm(`Hapus proyek ${p.code}? Proyek tidak akan tampil lagi.`)) return;
    try {
      await api.deleteProject(p.id);
      navigate('/app/projects');
    } catch (err) {
      setMsg(['error', err.message]);
    }
  };

  const taken = new Set([...(p?.members ?? []).map((m) => m.user_id), ...(p?.clients ?? []).map((c) => c.client_id)]);
  const pick = (r) => (people.data ?? []).filter((u) => u.role === r && !taken.has(u.id));

  return (
    <>
      <PageHeader
        title={p?.name ?? 'Detail Proyek'}
        subtitle={p?.code}
        action={<Link to="/app/projects" className="btn">← Kembali</Link>}
      />
      {msg && <div className={`${msg[0]}-box`} role="status">{msg[1]}</div>}
      <AsyncState loading={loading} error={error} onRetry={reload}>
        {p && (
          <div className="grid-2">
            <div>
              {canUpdate && (
                <form className="card" style={{ marginBottom: 16 }} onSubmit={addUpdate}>
                  <h3 style={{ marginBottom: 12 }}>Tambah Progres</h3>
                  <div className="grid-2">
                    <div className="field">
                      <label htmlFor="pu-progress">Progres (%) *</label>
                      <input id="pu-progress" name="progress" type="number" min={0} max={100} required className="input" defaultValue={p.progress} />
                    </div>
                    <div className="field">
                      <label htmlFor="pu-status">Ubah status</label>
                      <select id="pu-status" name="status" className="input" defaultValue="">
                        <option value="">(tetap)</option>
                        {Object.entries(PROJECT_STATUS).map(([v, [l]]) => <option key={v} value={v}>{l}</option>)}
                      </select>
                    </div>
                  </div>
                  <div className="field">
                    <label htmlFor="pu-note">Catatan *</label>
                    <textarea id="pu-note" name="note" className="input" rows={2} required />
                  </div>
                  <label className="row" style={{ gap: 6, marginBottom: 12 }}>
                    <input type="checkbox" name="visible_to_client" /> Tampilkan ke klien
                  </label>
                  <button className="btn btn-primary" type="submit">Simpan Progres</button>
                </form>
              )}

              <div className="card">
                <h3 style={{ marginBottom: 14 }}>Riwayat Progres</h3>
                {p.updates.length === 0 && <div className="state">Belum ada pembaruan.</div>}
                <ul className="timeline">
                  {p.updates.map((u) => (
                    <li key={u.id}>
                      <time>{tanggal(u.created_at)} · {u.author}{role !== 'partner' && u.visible_to_client && ' · terlihat klien'}</time>
                      <div style={{ margin: '4px 0' }}>{u.note}</div>
                      <Progress value={u.progress} />
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div>
              <div className="card" style={{ marginBottom: 16 }}>
                <h3 style={{ marginBottom: 14 }}>Informasi</h3>
                {p.description && <p style={{ marginBottom: 12 }}>{p.description}</p>}
                <dl style={{ display: 'grid', gap: 10 }}>
                  <div className="spread"><dt>Status</dt><dd><Badge map={PROJECT_STATUS} value={p.status} /></dd></div>
                  <div className="spread"><dt>Progres</dt><dd style={{ width: 160 }}><Progress value={p.progress} /></dd></div>
                  <div className="spread"><dt>Mulai</dt><dd>{tanggal(p.start_date)}</dd></div>
                  <div className="spread"><dt>Tenggat</dt><dd>{tanggal(p.due_date)}</dd></div>
                  {p.finished_at && <div className="spread"><dt>Selesai</dt><dd>{tanggal(p.finished_at)}</dd></div>}
                </dl>
                {isAdmin && (
                  <div className="row" style={{ marginTop: 16, gap: 8, flexWrap: 'wrap' }}>
                    <button
                      className="btn" disabled={p.status !== 'completed' && !p.is_published}
                      title="Hanya proyek selesai yang bisa tampil di portofolio website"
                      onClick={() => run(() => api.updateProject(p.id, { is_published: !p.is_published }),
                        p.is_published ? 'Dihapus dari portofolio.' : 'Ditampilkan di portofolio.')}
                    >
                      {p.is_published ? 'Sembunyikan dari portofolio' : 'Tampilkan di portofolio'}
                    </button>
                    <button className="btn" onClick={remove}>Hapus proyek</button>
                    {p.status !== 'completed' && !p.is_published && (
                      <small style={{ color: 'var(--muted)', width: '100%' }}>
                        Ubah status ke Selesai lewat form Tambah Progres agar bisa tampil di portofolio.
                      </small>
                    )}
                  </div>
                )}
              </div>

              <div className="card" style={{ marginBottom: 16 }}>
                <h3 style={{ marginBottom: 12 }}>Staf</h3>
                {p.members.length === 0 && <p className="state">Belum ada staf.</p>}
                {p.members.map((m) => (
                  <div key={m.id} className="spread" style={{ padding: '6px 0' }}>
                    <span>{m.name} <small style={{ color: 'var(--muted)' }}>· {m.role_label}</small></span>
                    {isAdmin && <button className="btn" onClick={() => run(() => api.removeMember(m.id), 'Staf dilepas.')}>Lepas</button>}
                  </div>
                ))}
                {isAdmin && (
                  <form className="row" style={{ gap: 8, marginTop: 10 }} onSubmit={(e) => assign(e, 'member')}>
                    <select name="user_id" className="input" aria-label="Pilih karyawan" required>
                      <option value="">Pilih karyawan…</option>
                      {pick('karyawan').map((u) => <option key={u.id} value={u.id}>{u.full_name}</option>)}
                    </select>
                    <input name="role_label" className="input" placeholder="Peran (developer)" aria-label="Peran" maxLength={60} />
                    <button className="btn btn-primary" type="submit">Tugaskan</button>
                  </form>
                )}
              </div>

              <div className="card">
                <h3 style={{ marginBottom: 12 }}>Klien</h3>
                {p.clients.length === 0 && <p className="state">Belum ada klien.</p>}
                {p.clients.map((c) => (
                  <div key={c.id} className="spread" style={{ padding: '6px 0' }}>
                    <span>{c.name}</span>
                    {isAdmin && <button className="btn" onClick={() => run(() => api.removeClient(c.id), 'Klien dilepas.')}>Lepas</button>}
                  </div>
                ))}
                {isAdmin && (
                  <form className="row" style={{ gap: 8, marginTop: 10 }} onSubmit={(e) => assign(e, 'client')}>
                    <select name="user_id" className="input" aria-label="Pilih mitra" required>
                      <option value="">Pilih mitra…</option>
                      {pick('partner').map((u) => <option key={u.id} value={u.id}>{u.full_name}</option>)}
                    </select>
                    <button className="btn btn-primary" type="submit">Tambah</button>
                  </form>
                )}
              </div>
            </div>
          </div>
        )}
      </AsyncState>
    </>
  );
}
