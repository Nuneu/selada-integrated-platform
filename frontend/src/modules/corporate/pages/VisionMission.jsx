import Icon from '@/app/components/Icon.jsx';
import { MISSION, VALUES, VISION } from '../content.js';
import { CtaBand, PageHeader, Pill, SectionHeading } from '../components.jsx';

export default function VisionMission() {
  return (
    <>
      <PageHeader title="Visi & Misi" text="Pedoman yang mengarahkan setiap produk dan layanan yang kami bangun." />

      <section className="sip-sec">
        <div className="sip-wrap grid gap-6 lg:grid-cols-[1.2fr_1fr]">
          <article className="sip-vision sip-rv grid content-start gap-[18px] p-[clamp(28px,4vw,48px)]">
            <Pill>Visi</Pill>
            <span className="h-10 text-8xl font-bold leading-[.7] text-sip-yellow" aria-hidden="true">&ldquo;</span>
            <blockquote className="m-0 text-[clamp(24px,2.8vw,36px)] font-semibold leading-tight tracking-[-.02em] text-white">{VISION}</blockquote>
          </article>
          <article className="sip-card sip-rv grid content-start gap-[18px] p-[clamp(28px,4vw,40px)]" style={{ '--i': 1 }}>
            <Pill>Misi</Pill>
            <ol className="sip-numbered grid gap-4">
              {MISSION.map((m) => <li key={m}>{m}</li>)}
            </ol>
          </article>
        </div>
      </section>

      <section className="sip-sec bg-soft">
        <div className="sip-wrap">
          <SectionHeading className="sip-rv" eyebrow="Nilai inti" title="Lima nilai yang kami pegang"
            text="Nilai ini menjadi cara kami bekerja dengan klien, mitra, dan tim." />
          <div className="mt-10 border-t border-line">
            {VALUES.map((v, i) => (
              <div key={v.title} style={{ '--i': i }}
                className="sip-rv grid grid-cols-[48px_minmax(0,1fr)] items-center gap-x-4 gap-y-2 rounded-xl border-b border-line px-3 py-6 transition-colors hover:bg-surface md:grid-cols-[56px_minmax(0,.7fr)_minmax(0,1.3fr)] md:gap-6">
                <span className="sip-icbox"><Icon name={v.ic} /></span>
                <h3 className="text-[22px]">
                  {v.title}
                  <small className="block text-sm font-medium tracking-normal text-muted">{v.id}</small>
                </h3>
                <p className="col-start-2 md:col-start-auto">{v.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
