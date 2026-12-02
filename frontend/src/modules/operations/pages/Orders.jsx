import { Fragment, useState } from 'react';
import { api } from '../api/index.js';
import { useApi } from '@/app/hooks/useApi.js';
import { AsyncState, Badge, PageHeader } from '@/app/components/ui.jsx';
import { ORDER_STATUS, rupiah, tanggal } from '@/app/lib/format.js';
import { useAuth } from '@/modules/identity/auth.jsx';

const FINAL = ['completed', 'cancelled'];

function OrderDetail({ id }) {
  const { data: o, loading, error, reload } = useApi(() => api.getOrder(id), [id]);
  return (
    <AsyncState loading={loading} error={error} onRetry={reload}>
      {o && (
        <div className="grid-2" style={{ padding: '8px 0' }}>
          <div>
            <strong>Item</strong>
            <table>
              <tbody>
                {o.order_items.map((i) => (
                  <tr key={i.id}>
                    <td>{i.product_name}</td>
                    <td className="num">{i.quantity} × {rupiah(i.unit_price)}</td>
                    <td className="num">{rupiah(i.subtotal)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p style={{ marginTop: 8, color: 'var(--muted)' }}>
              {o.customer_phone || '-'} · {o.shipping_address || '-'}{o.note && ` · Catatan: ${o.note}`}
            </p>
          </div>
          <div>
            <strong>Riwayat Status</strong>
            <ul className="timeline">
              {o.order_status_logs.map((l) => (
                <li key={l.id}>
                  <time>{new Date(l.created_at).toLocaleString('id-ID')}</time>
                  <div><Badge map={ORDER_STATUS} value={l.status} /> {l.note}</div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </AsyncState>
  );
}

export default function Orders() {
  const { role } = useAuth();
  const staff = role === 'admin' || role === 'karyawan';
  const { data, loading, error, reload } = useApi(api.getOrders);
  const [filter, setFilter] = useState('');
  const [openId, setOpenId] = useState(null);
  const [msg, setMsg] = useState(null);
  const rows = (data ?? []).filter((o) => !filter || o.status === filter);

  const change = async (o, status) => {
    if (status === 'cancelled' && !window.confirm(`Batalkan pesanan ${o.order_number}?`)) return;
    setMsg(null);
    try {
      await api.updateOrderStatus(o.id, status, staff ? null : 'Dibatalkan pelanggan');
      setMsg(['success', `${o.order_number}: ${ORDER_STATUS[status][0]}.`]);
      setOpenId(null);
      reload();
    } catch (err) {
      setMsg(['error', err.message]);
    }
  };

  return (
    <>
      <PageHeader title="Pesanan" subtitle={staff ? 'Pantau dan perbarui status pesanan.' : 'Riwayat dan status pesanan Anda.'} />
      {msg && <div className={`${msg[0]}-box`} role="status">{msg[1]}</div>}
      <div className="card">
        <div className="row" style={{ marginBottom: 14 }}>
          <select className="input" style={{ maxWidth: 220 }} value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filter status">
            <option value="">Semua status</option>
            {Object.entries(ORDER_STATUS).map(([v, [l]]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </div>
        <AsyncState loading={loading} error={error} empty={!rows.length} onRetry={reload}>
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>No. Pesanan</th><th>Pemesan</th><th>Tanggal</th><th>Item</th><th className="num">Total</th><th>Status</th><th /></tr>
              </thead>
              <tbody>
                {rows.map((o) => (
                  <Fragment key={o.id}>
                    <tr>
                      <td>
                        <button className="btn" onClick={() => setOpenId(openId === o.id ? null : o.id)} aria-expanded={openId === o.id}>
                          {o.order_number}
                        </button>
                      </td>
                      <td>{o.customer_name}</td>
                      <td>{tanggal(o.created_at)}</td>
                      <td>{o.order_items[0]?.count ?? 0}</td>
                      <td className="num">{rupiah(o.total_amount)}</td>
                      <td>
                        {staff && !FINAL.includes(o.status) ? (
                          <select className="input" value={o.status} onChange={(e) => change(o, e.target.value)} aria-label={`Status ${o.order_number}`}>
                            {Object.entries(ORDER_STATUS).map(([v, [l]]) => <option key={v} value={v}>{l}</option>)}
                          </select>
                        ) : (
                          <Badge map={ORDER_STATUS} value={o.status} />
                        )}
                      </td>
                      <td>
                        {!staff && o.status === 'pending' && <button className="btn" onClick={() => change(o, 'cancelled')}>Batalkan</button>}
                      </td>
                    </tr>
                    {openId === o.id && (
                      <tr><td colSpan={7}><OrderDetail id={o.id} /></td></tr>
                    )}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </AsyncState>
      </div>
    </>
  );
}
