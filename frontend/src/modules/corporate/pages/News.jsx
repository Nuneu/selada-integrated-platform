import { useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '@/app/components/Icon.jsx';
import { useApi } from '@/app/hooks/useApi.js';
import { api } from '../api.js';
import { ArticleMeta, DataState } from '../components.jsx';
import './News.css';

const NEWS_STORIES = [
  {
    slug: 'mengenal-peran-digitalisasi-dalam-pengembangan-bisnis',
    title: 'Mengenal Peran Digitalisasi dalam Pengembangan Bisnis.',
    category: 'Teknologi & Inovasi',
    excerpt: 'Digitalisasi membantu organisasi menyederhanakan proses, memperluas akses layanan, dan mengambil keputusan berbasis data.',
    published_at: '2026-12-09T00:00:00.000Z',
  },
  {
    slug: 'perkembangan-teknologi-digital-di-era-modern',
    title: 'Perkembangan Teknologi Digital di Era Modern.',
    category: 'Teknologi',
    excerpt: 'Perkembangan teknologi membuka peluang untuk membangun layanan yang lebih cepat, fleksibel, dan terhubung.',
    published_at: '2026-12-01T00:00:00.000Z',
  },
  {
    slug: 'pentingnya-kolaborasi-dalam-pengembangan-bisnis',
    title: 'Pentingnya Kolaborasi dalam Pengembangan Bisnis.',
    category: 'Kemitraan',
    excerpt: 'Kolaborasi membantu berbagai pihak menyatukan perspektif, sumber daya, dan keahlian untuk menghasilkan solusi yang lebih relevan.',
    published_at: '2026-11-25T00:00:00.000Z',
  },
  {
    slug: 'inovasi-digital-untuk-mendukung-pertumbuhan-umkm',
    title: 'Inovasi Digital untuk Mendukung Pertumbuhan UMKM.',
    category: 'Inovasi',
    excerpt: 'Inovasi digital dapat membantu UMKM mengelola operasional, menjangkau pelanggan, dan meningkatkan efisiensi.',
    published_at: '2026-11-20T00:00:00.000Z',
  },
];

const normalizeTitle = (title = '') => title.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const isTestArticle = (article) => /hal+o+|hiha+|test article|dummy article/i.test(`${article.title ?? ''} ${article.excerpt ?? ''}`);

function ArticleIllustration({ variant }) {
  const gradientId = `news-${variant}-gradient`;
  const patternId = `news-${variant}-pattern`;

  return (
    <svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#0b1f44" />
          <stop offset="1" stopColor={variant === 'growth' ? '#38bdf8' : '#2563eb'} />
        </linearGradient>
        <pattern id={patternId} width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M24 0H0V24" fill="none" stroke="#fff" strokeOpacity=".07" />
        </pattern>
      </defs>
      <rect width="400" height="240" fill={`url(#${gradientId})`} />
      <rect width="400" height="240" fill={`url(#${patternId})`} />
      {variant === 'featured' && (
        <>
          <rect x="55" y="46" width="228" height="148" rx="12" fill="#eff6ff" />
          <path d="M55 60a14 14 0 0 1 14-14h200a14 14 0 0 1 14 14v12H55z" fill="#dbeafe" />
          <circle cx="72" cy="59" r="4" fill="#3b82f6" /><circle cx="87" cy="59" r="4" fill="#60a5fa" /><circle cx="102" cy="59" r="4" fill="#facc15" />
          <path d="m84 157 35-31 24 16 42-49" fill="none" stroke="#2563eb" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M181 93h75M181 112h62M181 131h72" stroke="#7dd3fc" strokeWidth="8" strokeLinecap="round" />
          <circle cx="324" cy="163" r="29" fill="#facc15" />
          <path d="M324 148v30m-15-15h30" stroke="#0b1f44" strokeWidth="5" strokeLinecap="round" />
        </>
      )}
      {variant === 'technology' && (
        <>
          <rect x="52" y="48" width="296" height="144" rx="14" fill="none" stroke="#bfdbfe" strokeOpacity=".7" strokeWidth="2" />
          {[82, 116, 150].map((y) => <path key={y} d={`M72 ${y}h256`} stroke="#bfdbfe" strokeOpacity=".18" />)}
          <path d="m82 151 52-37 47 20 57-58 49 28" fill="none" stroke="#facc15" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          {[82, 134, 181, 238, 287].map((x, i) => <circle key={x} cx={x} cy={[151, 114, 134, 76, 104][i]} r="5" fill="#facc15" />)}
        </>
      )}
      {variant === 'collaboration' && (
        <>
          <path d="M200 86 119 151m81-65 81 65m-81-65v96" stroke="#bfdbfe" strokeWidth="5" strokeLinecap="round" />
          <circle cx="200" cy="72" r="29" fill="#facc15" />
          <circle cx="105" cy="162" r="30" fill="#eff6ff" /><circle cx="295" cy="162" r="30" fill="#eff6ff" /><circle cx="200" cy="195" r="26" fill="#dbeafe" />
          <circle cx="200" cy="72" r="9" fill="#2563eb" /><circle cx="105" cy="162" r="9" fill="#2563eb" /><circle cx="295" cy="162" r="9" fill="#2563eb" /><circle cx="200" cy="195" r="8" fill="#2563eb" />
        </>
      )}
      {variant === 'growth' && (
        <>
          <rect x="58" y="58" width="265" height="132" rx="13" fill="#eff6ff" />
          <rect x="77" y="78" width="68" height="91" rx="9" fill="#dbeafe" />
          <path d="M93 148v-21m18 21v-43m18 43V99" stroke="#2563eb" strokeWidth="10" strokeLinecap="round" />
          <path d="M171 92h123M171 116h98M171 140h108" stroke="#7dd3fc" strokeWidth="9" strokeLinecap="round" />
          <circle cx="316" cy="66" r="30" fill="#facc15" />
          <path d="M316 51v30m-15-15h30" stroke="#0b1f44" strokeWidth="5" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}

export default function News() {
  // shortcut: 60 artikel terbaru tanpa paginasi; tambah paginasi kalau artikel terbit > 60.
  const articles = useApi(() => api.getPublishedArticles(60));
  const [q, setQ] = useState('');
  const published = (articles.data ?? []).filter((article) => !isTestArticle(article));
  const stories = NEWS_STORIES.map((story) => {
    const record = published.find((article) => normalizeTitle(article.title) === normalizeTitle(story.title));
    return { ...story, slug: record?.slug ?? story.slug, published_at: record?.published_at ?? story.published_at };
  });
  const [featured, ...rest] = stories;
  const query = q.trim().toLowerCase();
  const found = rest.filter((story) => `${story.title} ${story.excerpt}`.toLowerCase().includes(query));

  return (
    <div className="news-page">
      <section className="sip-sec news-page__section">
        <div className="sip-wrap news-page__content">
          <>
              <article className="sip-card sip-hover sip-rv news-page__featured">
                <div className="sip-cover news-page__featured-cover">
                  <ArticleIllustration variant="featured" />
                  <span className="sip-badge">Terbaru</span>
                </div>
                <div className="news-page__featured-copy">
                  <div className="news-page__metadata">
                    <span className="news-page__category">{featured.category}</span>
                    <ArticleMeta date={featured.published_at} />
                  </div>
                  <h2>{featured.title}</h2>
                  <p className="news-page__featured-excerpt">{featured.excerpt}</p>
                  <Link className="sip-btn sip-btn-primary news-page__featured-link" to={`/berita/${featured.slug}`}>Baca Artikel <Icon name="arrow" /></Link>
                </div>
              </article>

              <label className="news-page__search sip-rv">
                <Icon name="search" className="news-page__search-icon text-muted" />
                <input type="search" className="sip-input" placeholder="Cari artikel" aria-label="Cari artikel"
                  value={q} onChange={(e) => setQ(e.target.value)} />
              </label>
              <div className="news-page__grid">
                {found.length ? found.map((story, i) => (
                  <article key={story.slug} className="sip-card sip-hover sip-rv news-page__card" style={{ '--i': i % 3 }}>
                    <Link to={`/berita/${story.slug}`} className="sip-cover news-page__card-cover" tabIndex={-1} aria-hidden="true">
                      <ArticleIllustration variant={['technology', 'collaboration', 'growth'][i]} />
                    </Link>
                    <div className="news-page__card-copy">
                      <div className="news-page__metadata">
                        <span className="news-page__category">{story.category}</span>
                        <ArticleMeta date={story.published_at} />
                      </div>
                      <h3>{story.title}</h3>
                      <p>{story.excerpt}</p>
                      <Link className="sip-link" to={`/berita/${story.slug}`}>Baca Selengkapnya <Icon name="arrow" /></Link>
                    </div>
                  </article>
                )) : <DataState empty="Tidak ada artikel yang cocok." />}
              </div>
          </>
        </div>
      </section>
    </div>
  );
}
