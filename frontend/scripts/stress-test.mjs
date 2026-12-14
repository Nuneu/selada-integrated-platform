// Stress test website publik SIP sebagai pengunjung anonim, langsung ke Supabase (REST).
// Jalankan dari folder frontend: node scripts/stress-test.mjs
// Pesan kontak uji bernama "STRESS-TEST <runId>"; SQL untuk menghapusnya dicetak di akhir.
process.loadEnvFile(new URL('../.env', import.meta.url));

const STAGES = [10, 25, 50];   // jumlah pengunjung bersamaan per tahap
const STAGE_MS = 30_000;       // lama tiap tahap
const STOP_ERROR_RATE = 0.2;   // berhenti naik tahap kalau error > 20%, supaya tim tidak ikut kena

const REST = `${process.env.VITE_SUPABASE_URL}/rest/v1`;
const KEY = process.env.VITE_SUPABASE_ANON_KEY;
const H = { apikey: KEY, Authorization: `Bearer ${KEY}` };
const runId = Date.now().toString(36);
const iso = () => encodeURIComponent(new Date().toISOString());

async function req(path, init = { headers: H }) {
  const t = performance.now();
  try {
    const r = await fetch(`${REST}/${path}`, { ...init, signal: AbortSignal.timeout(10_000) });
    await r.arrayBuffer();
    return [performance.now() - t, r.ok ? null : `HTTP ${r.status}`];
  } catch (e) {
    return [performance.now() - t, e.name === 'TimeoutError' ? 'timeout' : e.cause?.code ?? e.name];
  }
}

const articles = (limit) => req(`articles?select=id,slug,title,excerpt,cover_url,published_at&status=eq.published`
  + `&deleted_at=is.null&published_at=lte.${iso()}&order=published_at.desc&limit=${limit}`);

const first = await fetch(`${REST}/articles?select=slug&status=eq.published&deleted_at=is.null&limit=1`, { headers: H });
if (!first.ok) throw new Error(`Supabase tidak bisa diakses: HTTP ${first.status}`);
const slug = (await first.json())[0]?.slug;

// Bobot meniru halaman publik: Beranda, Berita, detail artikel, Portofolio, Kontak.
const scenarios = [
  ['beranda (3 artikel)', 30, () => articles(3)],
  ['berita (60 artikel)', 20, () => articles(60)],
  slug && ['detail artikel', 20, () => req(`articles?select=*&slug=eq.${encodeURIComponent(slug)}&status=eq.published&deleted_at=is.null`)],
  ['portofolio', 25, () => req('projects?select=id,code,name,description,finished_at&is_published=is.true'
    + '&status=eq.completed&deleted_at=is.null&order=finished_at.desc.nullslast&limit=6')],
  ['kirim pesan kontak', 5, () => req('contact_inquiries', {
    method: 'POST',
    headers: { ...H, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
    body: JSON.stringify({ name: `STRESS-TEST ${runId}`, email: 'stress@test.local', message: 'Pesan uji stress test, aman dihapus.' }),
  })],
].filter(Boolean);
const totalWeight = scenarios.reduce((s, [, w]) => s + w, 0);
const pick = () => { let r = Math.random() * totalWeight; return scenarios.find(([, w]) => (r -= w) < 0) ?? scenarios[0]; };

const pct = (sorted, p) => sorted[Math.max(0, Math.ceil((p / 100) * sorted.length) - 1)];
console.assert(pct([1, 2, 3, 4], 50) === 2 && pct([1, 2, 3, 4], 95) === 4, 'pct salah');

function row(name, ms, err, secs) {
  const s = ms.toSorted((a, b) => a - b);
  const nErr = Object.values(err).reduce((a, b) => a + b, 0);
  return {
    skenario: name, request: s.length, 'req/s': +(s.length / secs).toFixed(1),
    'avg ms': Math.round(s.reduce((a, b) => a + b, 0) / s.length), 'p50 ms': Math.round(pct(s, 50)),
    'p95 ms': Math.round(pct(s, 95)), 'max ms': Math.round(s.at(-1)),
    'error %': +((nErr / s.length) * 100).toFixed(1),
    error: Object.entries(err).map(([k, v]) => `${k}×${v}`).join(', '),
  };
}

console.log(`Run ${runId}: ${STAGES.join(' → ')} pengunjung, ${STAGE_MS / 1000} s per tahap, ke ${REST}`);
for (const vus of STAGES) {
  const stats = new Map();
  const end = Date.now() + STAGE_MS;
  await Promise.all(Array.from({ length: vus }, async () => {
    while (Date.now() < end) {
      const [name, , run] = pick();
      const [ms, err] = await run();
      const s = stats.get(name) ?? stats.set(name, { ms: [], err: {} }).get(name);
      s.ms.push(ms);
      if (err) s.err[err] = (s.err[err] ?? 0) + 1;
    }
  }));
  const secs = STAGE_MS / 1000;
  const all = { ms: [], err: {} };
  const rows = [...stats].map(([name, s]) => {
    all.ms.push(...s.ms);
    for (const [k, v] of Object.entries(s.err)) all.err[k] = (all.err[k] ?? 0) + v;
    return row(name, s.ms, s.err, secs);
  });
  const total = row('TOTAL', all.ms, all.err, secs);
  console.log(`\n=== ${vus} pengunjung bersamaan ===`);
  console.table([...rows, total]);
  if (total['error %'] / 100 > STOP_ERROR_RATE) { console.log('Error di atas batas, tahap berikutnya dibatalkan.'); break; }
}

console.log(`\nHapus pesan kontak uji:\ndelete from public.contact_inquiries where name = 'STRESS-TEST ${runId}';`);
