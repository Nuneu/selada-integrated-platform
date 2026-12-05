import { Link } from 'react-router-dom';
import logoSip from '@/assets/logo-sip.png';
import Icon from '@/app/components/Icon.jsx';
import { useApi } from '@/app/hooks/useApi.js';
import { api } from '../api.js';
import { HIGHLIGHTS, PRODUCTS, SERVICES, VISION } from '../content.js';
import { ArticleCard, CtaBand, DataState, Pill, ProductCard, SectionHeading, Trace } from '../components.jsx';

// Modul platform yang mengambang di sekitar jendela dasbor hero.
const MODULE_CHIPS = [
  { ic: 'users', title: 'Identity', text: 'Pengguna & mitra', pos: 'left-0 top-[26%]' },
  { ic: 'layers', title: 'Operations', text: 'Proyek & pesanan', pos: 'right-0 top-[4%] [animation-delay:-2.3s]', yellow: true },
  { ic: 'globe', title: 'Corporate', text: 'Profil & berita', pos: 'bottom-0 left-[30%] [animation-delay:-4.6s]' },
];

export default function Home() {
  const articles = useApi(() => api.getPublishedArticles(3));

  return (
    <>
      <section className="sip-head sip-blueprint pb-28 pt-[120px] lg:pb-32 lg:pt-[150px]" aria-labelledby="hero-title">
        <div className="sip-wrap grid items-center gap-12 lg:grid-cols-[1.05fr_.95fr]">
          <div>
            <div className="sip-rv"><Pill>PT Selada Indonesia Produktif</Pill></div>
            <h1 id="hero-title" className="sip-rv mb-5 mt-[22px] text-[clamp(42px,6.4vw,80px)] leading-[1.02] tracking-[-.035em]" style={{ '--i': 1 }}>
              Beyond Limits,<br /><span className="sip-grad">Into Tech.</span>
            </h1>
            <p className="sip-rv max-w-[520px] text-[clamp(16px,1.4vw,18px)]" style={{ '--i': 2 }}>
              Solusi digital yang inovatif, terukur, dan berkelanjutan untuk memberdayakan bisnis dan masyarakat,
              dari koperasi di pedesaan hingga UMKM di perkotaan.
            </p>
            <div className="sip-rv mt-8 flex flex-wrap gap-3" style={{ '--i': 3 }}>
              <Link className="sip-btn sip-btn-primary" to="/layanan">Jelajahi Layanan <Icon name="arrow" /></Link>
              <Link className="sip-btn sip-btn-ghost" to="/kontak">Hubungi Kami</Link>
            </div>
            <div className="sip-rv mt-10" style={{ '--i': 4 }}>
              <p className="text-sm text-muted">Solusi yang telah kami kembangkan</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {['Sistem Koperasi', 'Laku Pandai', 'Mobile Banking', 'seladasegar.com'].map((t) => (
                  <span key={t} className="rounded-lg border border-line bg-surface px-3 py-1.5 text-[13.5px] font-medium text-title">{t}</span>
                ))}
              </div>
            </div>
          </div>
          <HeroArt />
        </div>
      </section>

      <div className="sip-wrap">
        <div className="sip-card sip-rv relative z-[2] -mt-16 rounded-[18px] p-2" style={{ '--i': 5 }}>
          <div className="grid gap-px overflow-hidden bg-line sm:grid-cols-2 lg:grid-cols-4">
            {HIGHLIGHTS.map((h) => (
              <div key={h.title} className="flex items-center gap-3.5 bg-surface px-5 py-[18px]">
                <span className="sip-icbox"><Icon name={h.ic} /></span>
                <div>
                  <b className="block text-[15px] font-semibold leading-snug text-title">{h.title}</b>
                  <span className="text-[13.5px] leading-snug text-muted">{h.text}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <section className="sip-sec" aria-labelledby="about-title">
        <div className="sip-wrap grid items-center gap-[clamp(24px,4vw,56px)] sm:grid-cols-2 lg:grid-cols-[1fr_1.1fr_.5fr]">
          <div className="sip-stage sip-rv">
            <Trace />
            <img src={logoSip} alt="Logo SIP IT Solution" className="relative w-[46%] rounded-2xl shadow-[0_0_0_1px_rgba(255,255,255,.12),0_20px_60px_rgba(59,130,246,.5)]" />
            <span className="absolute bottom-4 left-4 rounded-lg bg-sip-yellow px-3 py-1.5 text-[13px] font-semibold text-sip-navy">SIP 5.0</span>
          </div>
          <div className="sip-rv" style={{ '--i': 1 }}>
            <Pill>Tentang SIP</Pill>
            <h2 id="about-title" className="my-3.5">Teknologi yang menghilangkan hambatan, bukan menciptakannya.</h2>
            <p className="mb-6">
              PT Selada Indonesia Produktif adalah perusahaan teknologi informasi di Bandung yang menghadirkan solusi digital
              terintegrasi untuk mendorong transformasi dan efisiensi bisnis di berbagai industri.
            </p>
            <Link className="sip-btn sip-btn-dark" to="/tentang">Selengkapnya <Icon name="arrow" /></Link>
          </div>
          <ul className="sip-rv col-span-full grid grid-cols-3 border-t border-line lg:col-span-1 lg:grid-cols-1 lg:border-l lg:border-t-0" style={{ '--i': 2 }}>
            {[['9', 'Produk digital'], ['4', 'Bidang layanan'], ['5', 'Nilai inti']].map(([n, label], i) => (
              <li key={label} className={`py-4 pl-6 ${i ? 'border-l border-line lg:border-l-0 lg:border-t' : ''}`}>
                <b className="block text-[30px] leading-tight text-title sm:text-[38px]">{n}</b>
                <span className="text-sm text-muted">{label}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="sip-sec bg-soft" aria-labelledby="svc-title">
        <div className="sip-wrap grid items-start gap-[clamp(24px,4vw,56px)] lg:grid-cols-[.8fr_2fr]">
          <div className="sip-rv lg:sticky lg:top-24">
            <SectionHeading id="svc-title" eyebrow="Layanan kami" title="Solusi TI untuk setiap tahap bisnis Anda"
              text="Empat bidang layanan yang saling melengkapi, dari membangun aplikasi sampai menjaga keamanannya." />
            <Link className="sip-btn sip-btn-dark mt-6" to="/layanan">Semua layanan <Icon name="arrow" /></Link>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            {SERVICES.map((s, i) => (
              <article key={s.title} className="sip-card sip-hover sip-rv grid content-start gap-2.5 p-[26px]" style={{ '--i': i }}>
                <span className="sip-icbox"><Icon name={s.ic} /></span>
                <h3>{s.title}</h3>
                <p className="-mt-1.5 text-[13px] text-muted">{s.en}</p>
                <p className="text-[15px]">{s.short}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="sip-sec sip-band sip-blueprint" aria-labelledby="proj-title">
        <div className="sip-wrap">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-5">
            <SectionHeading id="proj-title" className="sip-rv" eyebrow="Portofolio" title="Produk digital yang telah kami bangun"
              text="Dari sistem inti koperasi hingga marketplace, setiap produk dirancang untuk kebutuhan nyata." />
            <Link className="sip-btn sip-btn-yellow sip-rv" to="/portofolio">Lihat semua produk <Icon name="arrow" /></Link>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {PRODUCTS.filter((p) => p.featured).map((p, i) => <ProductCard key={p.title} product={p} i={i} />)}
          </div>
        </div>
      </section>

      <section className="sip-sec" aria-label="Visi perusahaan">
        <div className="sip-wrap">
          <div className="sip-rv grid items-start gap-4 border-y border-line py-12 lg:grid-cols-[.4fr_1fr] lg:gap-10">
            <Pill>Visi kami</Pill>
            <div>
              <blockquote className="mb-5 text-[clamp(22px,2.6vw,34px)] font-semibold leading-[1.3] tracking-[-.02em] text-title">{VISION}</blockquote>
              <Link className="sip-link" to="/visi-misi">Baca visi &amp; misi <Icon name="arrow" /></Link>
            </div>
          </div>
        </div>
      </section>

      <section className="sip-sec bg-soft" aria-labelledby="news-title">
        <div className="sip-wrap">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-5">
            <SectionHeading id="news-title" className="sip-rv" eyebrow="Berita & artikel" title="Kabar dan wawasan terbaru" />
            <Link className="sip-btn sip-btn-ghost sip-rv" to="/berita">Semua berita <Icon name="arrow" /></Link>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {articles.data?.length
              ? articles.data.map((a, i) => <ArticleCard key={a.id} article={a} i={i} />)
              : <DataState {...articles} empty="Belum ada berita yang diterbitkan." />}
          </div>
        </div>
      </section>

      <CtaBand />
    </>
  );
}

// Ilustrasi hero: jendela dasbor SIP (dekoratif, angka hanya contoh).
function HeroArt() {
  return (
    <div className="sip-hero-art sip-rv justify-self-center lg:justify-self-end" style={{ '--i': 2 }} aria-hidden="true">
      <div className="sip-win">
        <div className="flex items-center gap-1.5 border-b border-line bg-soft px-3.5">
          <i className="h-[9px] w-[9px] rounded-full bg-line" /><i className="h-[9px] w-[9px] rounded-full bg-line" /><i className="h-[9px] w-[9px] rounded-full bg-line" />
          <span className="ml-2.5 flex h-[22px] max-w-[220px] flex-1 items-center overflow-hidden whitespace-nowrap rounded-md bg-surface-2 px-2.5 text-xs text-muted">sip.technology/app</span>
        </div>
        <div className="grid grid-cols-[20%_minmax(0,1fr)]">
          <div className="grid content-start gap-[9px] bg-sip-navy px-2.5 py-3.5 dark:bg-[#081128]">
            <img src={logoSip} alt="" className="mb-2 h-[30px] w-[30px] rounded-lg" />
            <i className="h-2 rounded bg-sip-yellow" />
            {[1, 2, 3, 4].map((k) => <i key={k} className="h-2 rounded bg-white/15" />)}
          </div>
          <div className="grid content-start gap-2.5 p-3.5">
            <div className="flex items-center justify-between text-[13px] font-semibold text-title">
              Ringkasan <span className="text-xs font-medium text-muted">Desember 2026</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {[['12', 'Proyek'], ['48', 'Pesanan'], ['9', 'Mitra']].map(([n, label], i) => (
                <div key={label} className={`rounded-[10px] border px-2.5 py-[7px] ${i ? 'border-line' : 'border-sip-blue bg-sip-blue'}`}>
                  <b className={`block text-lg leading-tight ${i ? 'text-title' : 'text-white'}`}>{n}</b>
                  <span className={`text-xs ${i ? 'text-muted' : 'text-white'}`}>{label}</span>
                </div>
              ))}
            </div>
            <div className="rounded-[10px] border border-line px-2 pb-1 pt-2">
              <svg viewBox="-6 -8 312 120" className="h-auto w-full">
                <defs>
                  <linearGradient id="hero-chart" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#3b82f6" stopOpacity=".35" /><stop offset="1" stopColor="#3b82f6" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path d="M0 90L30 82L60 86L90 70L120 74L150 58L180 62L210 44L240 48L270 30L300 22L300 112L0 112Z" fill="url(#hero-chart)" />
                <path d="M0 90L30 82L60 86L90 70L120 74L150 58L180 62L210 44L240 48L270 30L300 22" fill="none" stroke="#3b82f6" strokeWidth="2.5" strokeLinejoin="round" />
                <circle cx="300" cy="22" r="5" fill="#facc15" />
              </svg>
            </div>
            {['bg-tint-2', 'bg-sip-yellow/45'].map((pill) => (
              <div key={pill} className="flex items-center gap-2 rounded-lg border border-line px-2 py-1.5">
                <i className="h-[18px] w-[18px] flex-none rounded-full bg-tint-2" />
                <em className="h-[7px] flex-1 rounded bg-surface-2" />
                <s className={`h-4 w-11 flex-none rounded-full ${pill}`} />
              </div>
            ))}
          </div>
        </div>
      </div>
      {MODULE_CHIPS.map((c) => (
        <div key={c.title} className={`sip-fchip ${c.pos}`}>
          <span className={`sip-icbox ${c.yellow ? 'bg-sip-yellow/20 text-yellow-700 dark:text-sip-yellow' : ''}`}><Icon name={c.ic} /></span>
          <div>
            <b className="block text-sm leading-tight text-title">{c.title}</b>
            <span className="hidden text-[13px] text-muted min-[521px]:inline">{c.text}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
