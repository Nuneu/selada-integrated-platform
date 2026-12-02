import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api, fromForm } from '../api.js';
import { useApi } from '@/app/hooks/useApi.js';
import { AsyncState, Badge, PageHeader } from '@/app/components/ui.jsx';
import { tanggal } from '@/app/lib/format.js';

const STATUS = { draft: ['Draft', 'gray'], published: ['Terbit', 'green'] };
const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export default function Articles() {
  const { data, loading, error, reload } = useApi(api.getArticles);
  const [editing, setEditing] = useState(null); // null = tutup, {} = baru, artikel = ubah
  const [msg, setMsg] = useState(null);

  const run = async (fn, ok) => {
    setMsg(null);
    try {
      await fn();
      setMsg(['success', ok]);
      reload();
      return true;
    } catch (err) {
      setMsg(['error', err.message.includes('slug') ? 'Judul harus mengandung huruf/angka dan belum dipakai artikel lain.' : err.message]);
      return false;
    }
  };

  const save = async (e) => {
    e.preventDefault();
    const f = fromForm(e);
    // Slug artikel lama dipertahankan agar tautan yang sudah dibagikan tidak putus.
    const payload = { ...f, slug: editing.slug ?? slugify(f.title) };
    if (await run(() => api.saveArticle(payload, editing.id), editing.id ? 'Artikel diperbarui.' : 'Artikel ditambahkan.'))
      setEditing(null);
  };

  const remove = (a) => {
    if (!window.confirm(`Hapus artikel "${a.title}"?`)) return;
    run(() => api.deleteArticle(a.id), 'Artikel dihapus.');
  };

  return (
    <>
      <PageHeader
        title="Artikel & Berita"
        subtitle="Konten berita yang tampil di website publik."
        action={<button className="btn btn-accent" onClick={() => setEditing(editing ? null : {})}>{editing ? 'Tutup' : '+ Artikel Baru'}</button>}
      />
      {msg && <div className={`${msg[0]}-box`} role="status">{msg[1]}</div>}

      {editing && (
        <form key={editing.id ?? 'new'} className="card" style={{ maxWidth: 760, marginBottom: 16 }} onSubmit={save}>
          <h3 style={{ marginBottom: 12 }}>{editing.id ? `Ubah ${editing.title}` : 'Artikel Baru'}</h3>
          <div className="grid-2">
            <div className="field">
              <label htmlFor="ar-title">Judul *</label>
              <input id="ar-title" name="title" className="input" required maxLength={200} defaultValue={editing.title} />
            </div>
            <div className="field">
              <label htmlFor="ar-status">Status</label>
              <select id="ar-status" name="status" className="input" defaultValue={editing.status ?? 'draft'}>
                <option value="draft">Draft</option>
                <option value="published">Terbit</option>
              </select>
            </div>
          </div>
          <div className="field">
            <label htmlFor="ar-cover">URL gambar sampul</label>
            <input id="ar-cover" name="cover_url" type="url" className="input" defaultValue={editing.cover_url ?? ''} />
          </div>
          <div className="field">
            <label htmlFor="ar-excerpt">Ringkasan</label>
            <textarea id="ar-excerpt" name="excerpt" className="input" rows={2} maxLength={300} defaultValue={editing.excerpt ?? ''} />
          </div>
          <div className="field">
            <label htmlFor="ar-content">Isi *</label>
            <textarea id="ar-content" name="content" className="input" rows={10} required defaultValue={editing.content} />
          </div>
          <button className="btn btn-primary" type="submit">Simpan</button>
        </form>
      )}

      <AsyncState loading={loading} error={error} empty={!data?.length} onRetry={reload}>
        <div className="card table-wrap">
          <table>
            <thead>
              <tr><th>Judul</th><th>Status</th><th>Terbit</th><th>Diubah</th><th /></tr>
            </thead>
            <tbody>
              {data?.map((a) => (
                <tr key={a.id}>
                  <td>
                    {a.status === 'published' ? <Link to={`/berita/${a.slug}`} target="_blank">{a.title}</Link> : a.title}
                  </td>
                  <td><Badge map={STATUS} value={a.status} /></td>
                  <td>{tanggal(a.published_at)}</td>
                  <td>{tanggal(a.updated_at)}</td>
                  <td className="row" style={{ gap: 6 }}>
                    <button className="btn" onClick={() => { setEditing(a); window.scrollTo(0, 0); }}>Ubah</button>
                    <button className="btn" onClick={() => remove(a)}>Hapus</button>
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
