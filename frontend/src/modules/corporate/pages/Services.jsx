import { Link } from 'react-router-dom';
import Icon from '@/app/components/Icon.jsx';
import { SECTORS, SERVICES, STEPS } from '../content.js';
import { CtaBand, PageHeader, SectionHeading } from '../components.jsx';
import './Services.css';

export default function Services() {
  return (
    <>
      <PageHeader title="Layanan"
        text="Empat bidang layanan teknologi informasi untuk membangun, menjalankan, dan mengamankan solusi digital Anda." />

      <section className="sip-sec services-catalog">
        <div className="sip-wrap services-catalog__grid grid gap-4 md:grid-cols-2">
          {SERVICES.map((s, i) => (
            <article key={s.title} className="sip-card sip-hover sip-rv services-catalog__card grid content-start gap-2.5 p-[clamp(20px,2.4vw,28px)]" style={{ '--i': i }}>
              <div className="flex items-center gap-3">
                <span className="services-catalog__icon sip-icbox"><Icon name={s.ic} /></span>
                <div>
                  <h3 className="services-catalog__title">{s.title}</h3>
                  <p className="services-catalog__subtitle text-[12px] text-muted">{s.en}</p>
                </div>
              </div>
              <p className="services-catalog__description text-[14px]">{s.desc}</p>
              <ul className="mt-1 grid gap-2 border-t border-line pt-3">
                {s.features.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-[14px] text-title">
                    <Icon name="check" className="h-4 w-4 text-sip-blue" />{f}
                  </li>
                ))}
              </ul>
              <Link className="sip-link services-catalog__link" to="/kontak">Konsultasikan <Icon name="arrow" /></Link>
            </article>
          ))}
        </div>
      </section>

      <section className="sip-sec services-process">
        <div className="sip-wrap">
          <SectionHeading className="sip-rv mx-auto justify-items-center text-center" eyebrow="Cara kami bekerja" title="Empat langkah dari ide sampai rilis" />
          <div className="services-process__steps relative mt-10 grid grid-cols-2 gap-x-6 gap-y-9 lg:grid-cols-4">
            {STEPS.map((s, i) => (
              <div key={s.title} className="services-process__step sip-rv grid justify-items-center gap-2 text-center" style={{ '--i': i }}>
                <span className="services-process__icon-wrap relative mb-2 grid h-14 w-14 place-items-center rounded-full border border-line bg-surface text-sip-blue shadow-card">
                  <Icon name={s.ic} />
                  <em className="services-process__number absolute -right-1.5 -top-1.5 grid h-5 w-5 place-items-center rounded-full text-[11px] font-bold not-italic">{i + 1}</em>
                </span>
                <h3 className="services-process__title">{s.title}</h3>
                <p className="max-w-[240px] text-[14px] text-muted">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="sip-sec services-sectors">
        <div className="sip-wrap">
          <SectionHeading className="sip-rv services-sectors__heading" eyebrow="Sektor" title="Sektor yang kami dukung"
            text="Berangkat dari produk yang sudah berjalan di sektor keuangan, koperasi, dan ritel." />
          <div className="services-sectors__grid mt-7 grid gap-4 sm:grid-cols-2">
            {SECTORS.map((s, i) => (
              <article key={s.label} className="services-sectors__card sip-rv flex items-start gap-3 rounded-2xl border p-4" style={{ '--i': i }}>
                <span className="services-sectors__icon sip-icbox h-10 w-10 rounded-xl">
                  <Icon name={s.ic} />
                </span>
                <h3 className="services-sectors__title pt-1.5">{s.label}</h3>
              </article>
            ))}
          </div>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
