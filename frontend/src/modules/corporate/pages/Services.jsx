import { Link } from 'react-router-dom';
import Icon from '@/app/components/Icon.jsx';
import { SECTORS, SERVICES, STEPS } from '../content.js';
import { CtaBand, PageHeader, SectionHeading } from '../components.jsx';

export default function Services() {
  return (
    <>
      <PageHeader title="Layanan"
        text="Empat bidang layanan teknologi informasi untuk membangun, menjalankan, dan mengamankan solusi digital Anda." />

      <section className="sip-sec">
        <div className="sip-wrap grid gap-6 md:grid-cols-2">
          {SERVICES.map((s, i) => (
            <article key={s.title} className="sip-card sip-hover sip-rv grid content-start gap-3.5 p-[clamp(24px,3vw,36px)]" style={{ '--i': i }}>
              <div className="flex items-center gap-4">
                <span className="sip-icbox"><Icon name={s.ic} /></span>
                <div>
                  <h3>{s.title}</h3>
                  <p className="text-[13px] text-muted">{s.en}</p>
                </div>
              </div>
              <p>{s.desc}</p>
              <ul className="mt-1.5 grid gap-2.5 border-t border-line pt-4">
                {s.features.map((f) => (
                  <li key={f} className="flex items-center gap-2.5 text-[15px] text-title">
                    <Icon name="check" className="h-[18px] w-[18px] text-sip-blue" />{f}
                  </li>
                ))}
              </ul>
              <Link className="sip-link mt-1" to="/kontak">Konsultasikan <Icon name="arrow" /></Link>
            </article>
          ))}
        </div>
      </section>

      <section className="sip-sec bg-soft">
        <div className="sip-wrap">
          <SectionHeading className="sip-rv mx-auto justify-items-center text-center" eyebrow="Cara kami bekerja" title="Empat langkah dari ide sampai rilis" />
          <div className="sip-steps relative mt-12 grid grid-cols-2 gap-x-6 gap-y-9 md:grid-cols-4">
            {STEPS.map((s, i) => (
              <div key={s.title} className="sip-rv grid justify-items-center gap-2 text-center" style={{ '--i': i }}>
                <span className="relative mb-2 grid h-14 w-14 place-items-center rounded-full border border-line bg-surface text-sip-blue shadow-card">
                  <Icon name={s.ic} />
                  <em className="absolute -right-1.5 -top-1.5 h-6 w-6 rounded-full bg-sip-yellow text-[13px] font-bold not-italic leading-6 text-sip-navy">{i + 1}</em>
                </span>
                <h3>{s.title}</h3>
                <p className="max-w-[240px] text-[15px] text-muted">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="sip-sec">
        <div className="sip-wrap grid items-center gap-[clamp(28px,5vw,72px)] lg:grid-cols-[1.25fr_1fr]">
          <SectionHeading className="sip-rv" eyebrow="Sektor" title="Sektor yang kami dukung"
            text="Berangkat dari produk yang sudah berjalan di sektor keuangan, koperasi, dan ritel." />
          <div className="sip-rv flex flex-wrap gap-3" style={{ '--i': 1 }}>
            {SECTORS.map((s) => (
              <span key={s.label} className="flex items-center gap-2.5 rounded-full border border-line bg-surface px-[18px] py-3 font-medium text-title">
                <Icon name={s.ic} className="text-sip-blue" />{s.label}
              </span>
            ))}
          </div>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
