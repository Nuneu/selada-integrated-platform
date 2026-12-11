import { Link, useParams } from 'react-router-dom';
import Icon from '@/app/components/Icon.jsx';
import { useApi } from '@/app/hooks/useApi.js';
import { api } from '../api.js';
import { ArticleMeta, CtaBand, DataState, PageHeader } from '../components.jsx';

export default function Article() {
  const { slug } = useParams();
  const article = useApi(() => api.getArticle(slug), [slug]);
  const a = article.data;

  if (!a) {
    return (
      <>
        <PageHeader title="Berita & Artikel" crumb="Berita" />
        <section className="sip-sec">
          <div className="sip-wrap grid"><DataState {...article} empty="Artikel tidak ditemukan atau belum diterbitkan." /></div>
        </section>
      </>
    );
  }

  return (
    <>
      <header className="sip-head sip-blueprint border-b border-line pb-14 pt-[120px] lg:pt-[150px]">
        <div className="sip-wrap max-w-[860px]">
          <Link to="/berita" className="sip-link sip-rv mb-5">
            <Icon name="back" />Kembali ke berita
          </Link>
          <h1 className="sip-rv text-[clamp(30px,4.4vw,52px)] leading-[1.1] tracking-[-.03em]" style={{ '--i': 1 }}>{a.title}</h1>
          <div className="sip-rv mt-4" style={{ '--i': 2 }}><ArticleMeta date={a.published_at} /></div>
        </div>
      </header>

      <section className="sip-sec">
        <article className="sip-wrap max-w-[860px]">
          {a.cover_url && <img src={a.cover_url} alt="" className="mb-8 w-full rounded-2xl border border-line" />}
          {/* Konten disimpan sebagai teks biasa (bukan HTML) supaya aman dari XSS. */}
          <div className="whitespace-pre-wrap text-[17px] leading-[1.8]">{a.content}</div>
        </article>
      </section>

      <CtaBand />
    </>
  );
}
