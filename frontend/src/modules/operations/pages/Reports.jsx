import { useState } from 'react';
import { api } from '../api/index.js';
import { useApi } from '@/app/hooks/useApi.js';
import { AsyncState, PageHeader, StatCard } from '@/app/components/ui.jsx';
import { rupiah, tanggal } from '@/app/lib/format.js';

const LABEL = {
  projects_total: 'Total proyek', projects_active: 'Proyek berjalan', projects_completed: 'Proyek selesai',
  orders_total: 'Total pesanan', orders_pending: 'Pesanan menunggu', revenue: 'Pendapatan (pesanan selesai)',
};

const ZONA = {
  'Asia/Jakarta': 'Indonesia (WIB)', 'Asia/Riyadh': 'Arab Saudi (AST)', 'Europe/London': 'Inggris (GMT/BST)',
};

const csvCell = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;

function toCsv(d, start, end, tz) {
  const rows = [
    ['Laporan Ringkasan SIP'], ['Periode', start || 'awal', end || 'sekarang'], ['Zona waktu', ZONA[tz]], [],
    ['Indikator', 'Nilai'], ...Object.entries(LABEL).map(([k, l]) => [l, d[k]]), [],
    ['Produk terlaris', 'Jumlah', 'Total'], ...d.top_products.map((p) => [p.name, p.qty, p.total]),
  ];
  return rows.map((r) => r.map(csvCell).join(',')).join('\r\n');
}

export default function Reports() {
  const [period, setPeriod] = useState({ start: '', end: '', tz: 'Asia/Jakarta' });
  const { data, loading, error, reload } = useApi(
    () => api.getReportSummary(period.start || null, period.end || null, period.tz), [period.start, period.end, period.tz],
  );
  const history = useApi(api.getReports);
  const [msg, setMsg] = useState(null);

  const exportCsv = async () => {
    setMsg(null);
    const blob = new Blob(['﻿' + toCsv(data, period.start, period.end, period.tz)], { type: 'text/csv;charset=utf-8' });
    const a = Object.assign(document.createElement('a'), {
      href: URL.createObjectURL(blob), download: `laporan-sip-${period.start || 'awal'}_${period.end || 'sekarang'}.csv`,
    });
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    try {
      await api.saveReport({
        title: `Ringkasan ${period.start || 'awal'} s.d. ${period.end || 'sekarang'}`, report_type: 'summary',
        period_start: period.start || null, period_end: period.end || null, parameters: period, result: data,
      });
      history.reload();
    } catch (err) {
      setMsg(['error', `CSV terunduh, tetapi riwayat gagal disimpan: ${err.message}`]);
    }
  };

  const setP = (k) => (e) => setPeriod((p) => ({ ...p, [k]: e.target.value }));

  return (
    <>
      <PageHeader
        title="Laporan"
        subtitle="Ringkasan proyek dan penjualan."
        action={<button className="btn" onClick={exportCsv} disabled={!data || loading}>Ekspor CSV</button>}
      />
      {msg && <div className={`${msg[0]}-box`} role="status">{msg[1]}</div>}
      <div className="card row" style={{ gap: 12, marginBottom: 16, flexWrap: 'wrap' }}>
        <label className="row" style={{ gap: 6 }}>Dari <input type="date" className="input" value={period.start} onChange={setP('start')} /></label>
        <label className="row" style={{ gap: 6 }}>Sampai <input type="date" className="input" value={period.end} onChange={setP('end')} /></label>
        <label className="row" style={{ gap: 6 }}>
          Zona waktu
          <select className="input" value={period.tz} onChange={setP('tz')}>
            {Object.entries(ZONA).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </label>
        <small style={{ color: 'var(--muted)' }}>Periode berlaku untuk data pesanan; data proyek selalu kondisi terkini.</small>
      </div>

      <AsyncState loading={loading} error={error} onRetry={reload}>
        {data && (
          <>
            <div className="grid-4">
              <StatCard label="Proyek Berjalan" value={data.projects_active} hint={`${data.projects_completed} selesai · ${data.projects_total} total`} />
              <StatCard label="Total Pesanan" value={data.orders_total} />
              <StatCard label="Pesanan Menunggu" value={data.orders_pending} />
              <StatCard label="Pendapatan" value={rupiah(data.revenue)} hint="dari pesanan selesai" />
            </div>
            <div className="card" style={{ marginBottom: 16 }}>
              <h3 style={{ marginBottom: 12 }}>Produk Terlaris</h3>
              {data.top_products.length === 0 ? <p className="state">Belum ada penjualan pada periode ini.</p> : (
                <table>
                  <thead><tr><th>Produk</th><th className="num">Terjual</th><th className="num">Total</th></tr></thead>
                  <tbody>
                    {data.top_products.map((p) => (
                      <tr key={p.name}><td>{p.name}</td><td className="num">{p.qty}</td><td className="num">{rupiah(p.total)}</td></tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </>
        )}
      </AsyncState>

      <div className="card">
        <h3 style={{ marginBottom: 12 }}>Riwayat Ekspor</h3>
        <AsyncState {...history} empty={!history.data?.length} onRetry={history.reload}>
          <table>
            <thead><tr><th>Judul</th><th>Dibuat</th><th className="num">Pendapatan</th></tr></thead>
            <tbody>
              {history.data?.map((r) => (
                <tr key={r.id}><td>{r.title}</td><td>{tanggal(r.created_at)}</td><td className="num">{rupiah(r.result?.revenue ?? 0)}</td></tr>
              ))}
            </tbody>
          </table>
        </AsyncState>
      </div>
    </>
  );
}
