// Komponen bersama halaman publik modul Corporate (Devina).
// Kelas `sip-*` didefinisikan di src/app/styles/public.css; sisanya utilitas Tailwind.
import { useId } from 'react';
import { Link } from 'react-router-dom';
import Icon, { ICONS } from '@/app/components/Icon.jsx';
import { tanggal } from '@/app/lib/format.js';
import { CATEGORIES, COMPANY } from './content.js';

export function Pill({ children }) {
  return <span className="sip-pill"><i className="sip-dot" />{children}</span>;
}

// Label kecil + judul seksi + deskripsi.
export function SectionHeading({ eyebrow, title, text, id, className = '' }) {
  return (
    <div className={`grid max-w-[640px] gap-3.5 ${className}`}>
      {eyebrow && <Pill>{eyebrow}</Pill>}
      <h2 id={id}>{title}</h2>
      {text && <p className="text-muted">{text}</p>}
    </div>
  );
}

// Garis sirkuit dekoratif (ide dari bingkai logo SIP).
export function Trace() {
  return (
    <svg className="sip-trace" viewBox="0 0 560 320" aria-hidden="true">
      <path d="M560 46H392l-28 28H232" /><circle cx="232" cy="74" r="5" />
      <path d="M560 104H420l-22 22H300" /><circle cx="300" cy="126" r="5" />
      <path d="M560 168H448l-36 36H340" /><circle className="y" cx="340" cy="204" r="5" />
      <path d="M560 236H372" /><circle cx="372" cy="236" r="5" />
      <path d="M560 290H470l-20-20H404" /><circle cx="404" cy="270" r="5" />
      <g className="dots">{[250, 262, 274, 286, 298].map((cx) => <circle key={cx} cx={cx} cy="160" r="2" />)}</g>
    </svg>
  );
}

// Header halaman dalam: breadcrumb, judul, deskripsi.
export function PageHeader({ title, text, crumb = title }) {
  return (
    <header className="sip-head sip-blueprint border-b border-line pb-14 pt-[120px] lg:pb-[72px] lg:pt-[150px]">
      <div className="hidden lg:block"><Trace /></div>
      <div className="sip-wrap">
        <nav className="sip-rv mb-[18px] flex items-center gap-2 text-sm text-muted" aria-label="Breadcrumb">
          <Link to="/" className="hover:text-sip-blue">Beranda</Link><span>/</span>
          <b className="font-medium text-title" aria-current="page">{crumb}</b>
        </nav>
        <h1 className="sip-rv text-[clamp(36px,5vw,60px)] leading-[1.05] tracking-[-.03em]" style={{ '--i': 1 }}>{title}</h1>
        {text && <p className="sip-rv mt-4 max-w-[600px] text-[17px]" style={{ '--i': 2 }}>{text}</p>}
      </div>
    </header>
  );
}

// Sampul kartu tanpa foto: gradasi biru + pola grid + ikon besar.
export function Cover({ ic, colors, seed = 0 }) {
  const id = useId().replace(/:/g, ''); // ":" dari useId bisa merusak url(#id) di SVG
  const cx = 60 + ((seed * 97) % 280);
  return (
    <svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={colors[0]} /><stop offset="1" stopColor={colors[1]} />
        </linearGradient>
        <pattern id={`${id}p`} width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M24 0H0V24" fill="none" stroke="#fff" strokeOpacity=".07" />
        </pattern>
      </defs>
      <rect width="400" height="240" fill={`url(#${id}g)`} />
      <rect width="400" height="240" fill={`url(#${id}p)`} />
      <circle cx={cx} cy="30" r="120" fill="none" stroke="#fff" strokeOpacity=".12" />
      <circle cx={cx} cy="30" r="76" fill="none" stroke="#fff" strokeOpacity=".1" />
      <path d="M0 196H96l24-24h64" fill="none" stroke="#fff" strokeOpacity=".2" />
      <circle cx="184" cy="172" r="3.5" fill="#facc15" />
      <g transform="translate(159 78) scale(3.4)" fill="none" stroke="#fff" strokeWidth=".9" strokeLinecap="round" strokeLinejoin="round"
        dangerouslySetInnerHTML={{ __html: ICONS[ic] ?? '' }} />
    </svg>
  );
}

export function ProductCard({ product, i }) {
  const cat = CATEGORIES[product.cat];
  return (
    <article className="sip-card sip-hover sip-rv flex flex-col overflow-hidden" style={{ '--i': i % 3 }}>
      <div className="sip-cover">
        <Cover ic={cat.ic} colors={cat.colors} seed={i + 1} />
        <span className="sip-badge">{cat.label}</span>
      </div>
      <div className="flex flex-1 flex-col gap-2.5 p-[22px]">
        <h3>{product.title}</h3>
        <p className="flex-1 text-[15px]">{product.text}</p>
        <Link className="sip-link" to="/kontak">Diskusikan solusi serupa <Icon name="arrow" /></Link>
      </div>
    </article>
  );
}

const ARTICLE_COVERS = [
  ['apps', ['#172554', '#3b82f6']], ['bank', ['#1d4ed8', '#3b82f6']], ['net', ['#0b1f44', '#2563eb']],
  ['shield', ['#0b1f44', '#1d4ed8']], ['cloud', ['#1e40af', '#60a5fa']], ['chip', ['#1e3a8a', '#3b82f6']],
];

// Gambar artikel: cover_url dari CMS kalau ada, kalau tidak sampul SVG bergiliran.
export function ArticleCover({ article, i }) {
  const [ic, colors] = ARTICLE_COVERS[i % ARTICLE_COVERS.length];
  return article.cover_url
    ? <img src={article.cover_url} alt="" loading="lazy" />
    : <Cover ic={ic} colors={colors} seed={i + 3} />;
}

export function ArticleMeta({ date }) {
  return (
    <div className="flex items-center gap-1.5 text-[13.5px] text-muted">
      <Icon name="cal" className="h-[15px] w-[15px]" />{tanggal(date)}
    </div>
  );
}

export function ArticleCard({ article, i }) {
  return (
    <article className="sip-card sip-hover sip-rv flex flex-col overflow-hidden" style={{ '--i': i % 3 }}>
      <Link to={`/berita/${article.slug}`} className="sip-cover" tabIndex={-1} aria-hidden="true">
        <ArticleCover article={article} i={i} />
      </Link>
      <div className="flex flex-1 flex-col gap-2.5 p-[22px]">
        <ArticleMeta date={article.published_at} />
        <h3>{article.title}</h3>
        <p className="flex-1 text-[15px]">{article.excerpt}</p>
        <Link className="sip-link" to={`/berita/${article.slug}`}>Baca selengkapnya <Icon name="arrow" /></Link>
      </div>
    </article>
  );
}

// Status data Supabase: memuat / gagal (+ coba lagi) / kosong.
export function DataState({ loading, error, reload, empty }) {
  return (
    <div className="col-span-full rounded-2xl border border-dashed border-line p-10 text-center text-muted" role="status">
      {loading ? 'Memuat…' : error ? (
        <>
          <p>Gagal memuat: {error}</p>
          <button type="button" className="sip-btn sip-btn-ghost sip-btn-sm mt-4" onClick={reload}>Coba lagi</button>
        </>
      ) : empty}
    </div>
  );
}

// Ajakan menghubungi (biru) di bawah halaman.
export function CtaBand() {
  const items = [['phone', COMPANY.phone], ['mail', COMPANY.email], ['pin', COMPANY.address]];
  return (
    <section className="py-[clamp(40px,6vw,80px)]">
      <div className="sip-wrap">
        <div className="sip-cta grid items-center gap-8 p-[clamp(28px,5vw,56px)] lg:grid-cols-[1.3fr_1fr]">
          <div>
            <h2 className="mb-3 text-white">Siap melangkah lebih jauh bersama SIP?</h2>
            <p>Ceritakan kebutuhan Anda. Tim kami akan menghubungi melalui email.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link className="sip-btn sip-btn-yellow" to="/kontak">Hubungi Kami <Icon name="arrow" /></Link>
              <Link className="sip-btn sip-btn-line" to="/layanan">Lihat Layanan</Link>
            </div>
          </div>
          <ul className="grid gap-4 rounded-2xl border border-white/20 bg-white/10 p-[22px]">
            {items.map(([ic, text]) => (
              <li key={ic} className="flex items-center gap-3 text-[15px] text-white [overflow-wrap:anywhere]">
                <span className="sip-icbox h-10 w-10 bg-white/15 text-white"><Icon name={ic} /></span>{text}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
