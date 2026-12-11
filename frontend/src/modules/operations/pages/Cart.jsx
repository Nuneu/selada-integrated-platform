import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api, fromForm } from '../api/index.js';
import { useApi } from '@/app/hooks/useApi.js';
import { AsyncState, PageHeader } from '@/app/components/ui.jsx';
import { rupiah } from '@/app/lib/format.js';
import { useAuth } from '@/modules/identity/auth.jsx';

export default function Cart() {
  const { profile } = useAuth();
  const { data, loading, error, reload } = useApi(api.getCart);
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);

  const lines = data?.cart_items ?? [];
  // products null = produk dinonaktifkan/dihapus, disembunyikan RLS.
  const hasUnavailable = lines.some((l) => !l.products);
  const total = lines.reduce((s, l) => s + (l.products?.price ?? 0) * l.quantity, 0);

  const setQty = async (l, qty) => {
    setMsg(null);
    const stock = l.products?.stock;
    if (stock != null && qty > stock) {
      setMsg(['error', `Stok "${l.products.name}" tidak cukup (sisa ${stock}).`]);
      qty = stock;
    }
    try {
      await api.setCartQty(l.id, qty);
    } catch (err) {
      setMsg(['error', err.message]);
    }
    reload();
  };

  const checkout = async (e) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      const no = await api.checkout(fromForm(e));
      setMsg(['success', `Pesanan ${no} dibuat. Pantau statusnya di halaman Pesanan.`]);
      reload();
    } catch (err) {
      setMsg(['error', err.message]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHeader title="Keranjang" subtitle="Periksa item sebelum checkout." />
      {msg && (
        <div className={`${msg[0]}-box`} role="status">
          {msg[1]} {msg[0] === 'success' && <Link to="/app/orders">Lihat pesanan →</Link>}
        </div>
      )}
      <AsyncState loading={loading} error={error} empty={!lines.length} onRetry={reload}>
        <div className="grid-2">
          <div className="card">
            <div className="table-wrap">
              <table>
                <thead><tr><th>Produk</th><th className="num">Harga</th><th className="num">Jumlah</th><th className="num">Subtotal</th><th /></tr></thead>
                <tbody>
                  {lines.map((l) => !l.products ? (
                    <tr key={l.id}>
                      <td colSpan={4} style={{ color: 'var(--muted)' }}>Produk sudah tidak tersedia</td>
                      <td><button className="btn" onClick={() => setQty(l, 0)}>Hapus</button></td>
                    </tr>
                  ) : (
                    <tr key={l.id}>
                      <td>{l.products.name}</td>
                      <td className="num">{rupiah(l.products.price)}</td>
                      <td className="num">
                        <input
                          type="number" className="input" style={{ width: 80 }} min={1}
                          max={l.products.stock ?? undefined} defaultValue={l.quantity}
                          aria-label={`Jumlah ${l.products.name}`}
                          onBlur={(e) => {
                            const q = Math.max(1, Number(e.target.value) || 1);
                            if (q === l.quantity) return;
                            e.target.value = Math.min(q, l.products.stock ?? q); // input tak terkontrol, samakan tampilannya
                            setQty(l, q);
                          }}
                        />
                      </td>
                      <td className="num">{rupiah(l.products.price * l.quantity)}</td>
                      <td><button className="btn" onClick={() => setQty(l, 0)}>Hapus</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div style={{ marginTop: 18 }}>
              Total <strong className="price" style={{ fontSize: 20, marginLeft: 8 }}>{rupiah(total)}</strong>
            </div>
          </div>

          <form className="card" onSubmit={checkout}>
            <h3 style={{ marginBottom: 12 }}>Data Pemesan</h3>
            <div className="field">
              <label htmlFor="co-name">Nama *</label>
              <input id="co-name" name="name" className="input" required maxLength={150} defaultValue={profile?.full_name} />
            </div>
            <div className="field">
              <label htmlFor="co-phone">Telepon</label>
              <input id="co-phone" name="phone" className="input" maxLength={30} defaultValue={profile?.phone ?? ''} />
            </div>
            <div className="field">
              <label htmlFor="co-addr">Alamat</label>
              <textarea id="co-addr" name="address" className="input" rows={2} />
            </div>
            <div className="field">
              <label htmlFor="co-note">Catatan</label>
              <textarea id="co-note" name="note" className="input" rows={2} />
            </div>
            {hasUnavailable && <p style={{ color: 'var(--muted)', marginBottom: 12 }}>Hapus produk yang tidak tersedia dulu untuk checkout.</p>}
            <button className="btn btn-accent" type="submit" disabled={busy || hasUnavailable}>{busy ? 'Memproses…' : 'Checkout'}</button>
          </form>
        </div>
      </AsyncState>
    </>
  );
}
