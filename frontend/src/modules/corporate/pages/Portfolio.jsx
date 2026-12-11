import { useState } from 'react';
import Icon from '@/app/components/Icon.jsx';
import { useApi } from '@/app/hooks/useApi.js';
import { tanggal } from '@/app/lib/format.js';
import { api } from '../api.js';
import { CATEGORIES, PRODUCTS } from '../content.js';
import { Cover, CtaBand, DataState, PageHeader, ProductCard, SectionHeading } from '../components.jsx';

const FILTERS = [['semua', 'Semua'], ...Object.entries(CATEGORIES).map(([k, c]) => [k, c.label])];

export default function Portfolio() {
  const [cat, setCat] = useState('semua');
  // Proyek klien dari Supabase (RLS: hanya status completed + is_published).
  const projects = useApi(api.getPortfolio);
  const shown = PRODUCTS.filter((p) => cat === 'semua' || p.cat === cat);

  return (
    <>
      <PageHeader title="Portofolio" text="Produk dan sistem yang telah kami kembangkan untuk perbankan, koperasi, dan ritel." />

      <section className="sip-sec">
        <div className="sip-wrap">
          <div className="sip-rv mb-8 flex flex-wrap gap-2" role="group" aria-label="Filter kategori">
            {FILTERS.map(([key, label]) => (
              <button key={key} type="button" className="sip-chip" aria-pressed={cat === key} onClick={() => setCat(key)}>
                {label}
                <em className="text-[13px] not-italic opacity-70">
                  {key === 'semua' ? PRODUCTS.length : PRODUCTS.filter((p) => p.cat === key).length}
                </em>
              </button>
            ))}
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {shown.map((p, i) => <ProductCard key={p.title} product={p} i={i} />)}
          </div>
        </div>
      </section>

      <section className="sip-sec bg-soft" aria-labelledby="client-title">
        <div className="sip-wrap">
          <SectionHeading id="client-title" className="sip-rv mb-10" eyebrow="Proyek klien"
            title="Proyek yang telah kami selesaikan" text="Proyek yang sudah selesai dan disetujui untuk ditampilkan." />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {projects.data?.length ? projects.data.map((p, i) => (
              <article key={p.id} className="sip-card sip-hover sip-rv flex flex-col overflow-hidden" style={{ '--i': i % 3 }}>
                <div className="sip-cover">
                  <Cover ic="layers" colors={['#0b1f44', '#3b82f6']} seed={i + 5} />
                  <span className="sip-badge">{p.code}</span>
                </div>
                <div className="flex flex-1 flex-col gap-2.5 p-[22px]">
                  {p.finished_at && (
                    <div className="flex items-center gap-1.5 text-[13.5px] text-muted">
                      <Icon name="check" className="h-[15px] w-[15px]" />Selesai {tanggal(p.finished_at)}
                    </div>
                  )}
                  <h3>{p.name}</h3>
                  {p.description && <p className="text-[15px]">{p.description}</p>}
                </div>
              </article>
            )) : <DataState {...projects} empty="Proyek klien akan segera ditampilkan." />}
          </div>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
