import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api, fromForm } from '../api/index.js';
import { useApi } from '@/app/hooks/useApi.js';
import { AsyncState, PageHeader } from '@/app/components/ui.jsx';
import { rupiah } from '@/app/lib/format.js';
import { useAuth } from '@/modules/identity/auth.jsx';

const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export default function Products() {
  const { role } = useAuth();
  const isAdmin = role === 'admin';
  const buyer = role === 'customer' || role === 'partner';
  const { data, loading, error, reload } = useApi(api.getProducts);
  const cats = useApi(() => (isAdmin ? api.getCategories() : Promise.resolve([])), [isAdmin]);
  const [editing, setEditing] = useState(null); // null = tutup, {} = baru, produk = ubah
  const [msg, setMsg] = useState(null);

  const run = async (fn, ok) => {
    setMsg(null);
    try {
      await fn();
      setMsg(['success', ok]);
      reload();
      return true;
    } catch (err) {
      setMsg(['error', err.message.includes('_key') ? 'SKU sudah dipakai.' : err.message]);
      return false;
    }
  };

  const save = async (e) => {
    e.preventDefault();
    const f = fromForm(e);
    const payload = {
      ...f,
      slug: slugify(`${f.sku}-${f.name}`).slice(0, 220), // SKU di depan: unik dan tidak ikut terpotong
      price: Number(f.price),
      stock: f.stock == null ? null : Number(f.stock),
      category_id: f.category_id ? Number(f.category_id) : null,
    };
    if (await run(() => api.saveProduct(payload, editing.id), editing.id ? 'Produk diperbarui.' : 'Produk ditambahkan.'))
      setEditing(null);
  };

  return (
    <>
      <PageHeader
        title="Katalog Produk"
        subtitle="Layanan dan perangkat yang dapat dipesan."
        action={isAdmin && <button className="btn btn-accent" onClick={() => setEditing(editing ? null : {})}>{editing ? 'Tutup' : '+ Produk Baru'}</button>}
      />
      {msg && (
        <div className={`${msg[0]}-box`} role="status">
          {msg[1]} {buyer && msg[0] === 'success' && <Link to="/app/cart">Lihat keranjang →</Link>}
        </div>
      )}

      {editing && (
        <form key={editing.id ?? 'new'} className="card" style={{ maxWidth: 640, marginBottom: 16 }} onSubmit={save}>
          <h3 style={{ marginBottom: 12 }}>{editing.id ? `Ubah ${editing.name}` : 'Produk Baru'}</h3>
          <div className="grid-2">
            <div className="field">
              <label htmlFor="pr-sku">SKU *</label>
              <input id="pr-sku" name="sku" className="input" required maxLength={50} defaultValue={editing.sku} />
            </div>
            <div className="field">
              <label htmlFor="pr-name">Nama *</label>
              <input id="pr-name" name="name" className="input" required maxLength={200} defaultValue={editing.name} />
            </div>
            <div className="field">
              <label htmlFor="pr-cat">Kategori</label>
              <select id="pr-cat" name="category_id" className="input" defaultValue={editing.category_id ?? ''}>
                <option value="">(tanpa kategori)</option>
                {cats.data?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div className="field">
              <label htmlFor="pr-price">Harga (Rp) *</label>
              <input id="pr-price" name="price" type="number" min={0} required className="input" defaultValue={editing.price} />
            </div>
            <div className="field">
              <label htmlFor="pr-stock">Stok (kosongkan untuk layanan)</label>
              <input id="pr-stock" name="stock" type="number" min={0} className="input" defaultValue={editing.stock ?? ''} />
            </div>
            <div className="field">
              <label htmlFor="pr-img">URL gambar</label>
              <input id="pr-img" name="image_url" type="url" className="input" defaultValue={editing.image_url ?? ''} />
            </div>
          </div>
          <div className="field">
            <label htmlFor="pr-desc">Deskripsi</label>
            <textarea id="pr-desc" name="description" className="input" rows={2} defaultValue={editing.description ?? ''} />
          </div>
          <button className="btn btn-primary" type="submit">Simpan</button>
        </form>
      )}

      <AsyncState loading={loading} error={error} empty={!data?.length} onRetry={reload}>
        <div className="grid-cards">
          {data?.map((p) => (
            <article key={p.id} className="card product-card" style={p.is_active ? undefined : { opacity: 0.6 }}>
              <div className="thumb">
                {p.image_url ? <img src={p.image_url} alt={p.name} style={{ maxWidth: '100%', maxHeight: '100%' }} /> : 'Gambar produk'}
              </div>
              <span className="badge gray">{p.product_categories?.name ?? 'Tanpa kategori'}</span>
              {!p.is_active && <span className="badge red" style={{ marginLeft: 6 }}>Nonaktif</span>}
              <h3 style={{ fontSize: 15, margin: '10px 0 4px' }}>{p.name}</h3>
              <p style={{ color: 'var(--muted)', minHeight: 40 }}>{p.description}</p>
              <div className="price">{rupiah(p.price)}</div>
              <div className="spread">
                <small style={{ color: 'var(--muted)' }}>{p.stock === null ? 'Layanan' : `Stok ${p.stock}`}</small>
                {buyer && (
                  <button
                    className="btn btn-primary" disabled={p.stock === 0}
                    onClick={() => run(() => api.addToCart(p.id, 1, p.stock), `${p.name} ditambahkan ke keranjang.`)}
                  >
                    {p.stock === 0 ? 'Habis' : '+ Keranjang'}
                  </button>
                )}
              </div>
              {isAdmin && (
                <div className="row" style={{ gap: 6, marginTop: 10 }}>
                  <button className="btn" onClick={() => { setEditing(p); window.scrollTo(0, 0); }}>Ubah</button>
                  <button
                    className="btn"
                    onClick={() => run(() => api.saveProduct({ is_active: !p.is_active }, p.id), p.is_active ? 'Produk dinonaktifkan.' : 'Produk diaktifkan.')}
                  >
                    {p.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                  </button>
                </div>
              )}
            </article>
          ))}
        </div>
      </AsyncState>
    </>
  );
}
