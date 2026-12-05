import { useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '@/app/components/Icon.jsx';
import { useApi } from '@/app/hooks/useApi.js';
import { api } from '../api.js';
import { ArticleCard, ArticleCover, ArticleMeta, DataState, PageHeader } from '../components.jsx';

export default function News() {
  // shortcut: 60 artikel terbaru tanpa paginasi; tambah paginasi kalau artikel terbit > 60.
  const articles = useApi(() => api.getPublishedArticles(60));
  const [q, setQ] = useState('');
  const [first, ...rest] = articles.data ?? [];
  const query = q.trim().toLowerCase();
  const found = rest.filter((a) => `${a.title} ${a.excerpt ?? ''}`.toLowerCase().includes(query));

  return (
    <>
      <PageHeader title="Berita & Artikel" crumb="Berita"
        text="Kabar perusahaan dan wawasan seputar teknologi untuk koperasi, keuangan, dan UMKM." />

      <section className="sip-sec">
        <div className="sip-wrap">
          {!first ? (
            <div className="grid"><DataState {...articles} empty="Belum ada berita yang diterbitkan." /></div>
          ) : (
            <>
              <article className="sip-card sip-hover sip-rv mb-12 grid overflow-hidden lg:grid-cols-[1.15fr_1fr]">
                <div className="sip-cover min-h-[220px] lg:min-h-[320px] lg:[aspect-ratio:auto]">
                  <ArticleCover article={first} i={0} />
                  <span className="sip-badge">Terbaru</span>
                </div>
                <div className="flex flex-col justify-center gap-3.5 p-[clamp(24px,4vw,44px)]">
                  <ArticleMeta date={first.published_at} />
                  <h3 className="text-[clamp(22px,2.4vw,30px)] leading-tight">{first.title}</h3>
                  {first.excerpt && <p className="text-[15px]">{first.excerpt}</p>}
                  <Link className="sip-btn sip-btn-primary self-start" to={`/berita/${first.slug}`}>Baca artikel <Icon name="arrow" /></Link>
                </div>
              </article>

              {rest.length > 0 && (
                <>
                  <label className="sip-rv relative mb-8 block w-full max-w-[300px]">
                    <Icon name="search" className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
                    <input type="search" className="sip-input py-2.5 pl-[42px]" placeholder="Cari artikel" aria-label="Cari artikel"
                      value={q} onChange={(e) => setQ(e.target.value)} />
                  </label>
                  <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {found.length
                      ? found.map((a, i) => <ArticleCard key={a.id} article={a} i={i + 1} />)
                      : <DataState empty="Tidak ada artikel yang cocok." />}
                  </div>
                </>
              )}
            </>
          )}
        </div>
      </section>
    </>
  );
}
