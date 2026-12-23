import { useId } from 'react';
import Icon from '@/app/components/Icon.jsx';
import { MISSION, VALUES, VISION } from '../content.js';
import { CtaBand, PageHeader, Pill, SectionHeading } from '../components.jsx';
import './VisionMission.css';

const VALUE_TITLES = ['Inovasi', 'Integritas', 'Kolaborasi', 'Berorientasi pada Dampak', 'Kesederhanaan'];

export default function VisionMission() {
  const patternId = useId().replace(/:/g, '');

  return (
    <>
      <PageHeader title="Visi & Misi" text="Pedoman yang mengarahkan setiap produk dan layanan yang kami bangun." />

      <section className="sip-sec vision-mission-section" aria-label="Visi dan misi SIP">
        <div className="vision-mission__backdrop" aria-hidden="true">
          <span className="vision-mission__glow vision-mission__glow--top" />
          <span className="vision-mission__glow vision-mission__glow--bottom" />
          <svg className="vision-mission__dots vision-mission__dots--top" viewBox="0 0 100 100" fill="currentColor">
            <defs>
              <pattern id={`${patternId}-top`} width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="2" /></pattern>
            </defs>
            <rect width="100" height="100" fill={`url(#${patternId}-top)`} />
          </svg>
          <svg className="vision-mission__dots vision-mission__dots--bottom" viewBox="0 0 100 100" fill="currentColor">
            <defs>
              <pattern id={`${patternId}-bottom`} width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="2" /></pattern>
            </defs>
            <rect width="100" height="100" fill={`url(#${patternId}-bottom)`} />
          </svg>
        </div>

        <div className="sip-wrap vision-mission__wrap">
          <svg className="vision-mission__connector" viewBox="0 0 120 120" fill="none" aria-hidden="true">
            <path d="M10 20 C 65 20, 55 100, 110 100" />
            <circle className="vision-mission__connector-start" cx="10" cy="20" r="4.5" />
            <circle className="vision-mission__connector-end" cx="110" cy="100" r="4.5" />
          </svg>

          <div className="vision-mission__grid">
            <article className="vision-card sip-rv">
              <div className="vision-card__glow" aria-hidden="true" />
              <span className="vision-card__quote" aria-hidden="true">&ldquo;</span>
              <div className="vision-card__content">
                <Pill>Visi</Pill>
                <h2>Visi</h2>
                <blockquote>{VISION}</blockquote>
                <div className="vision-card__rule" aria-hidden="true"><span /></div>
              </div>
              <span className="vision-card__corner" aria-hidden="true" />
            </article>

            <article className="mission-card sip-rv" style={{ '--i': 1 }}>
              <span className="mission-card__accent" aria-hidden="true" />
              <span className="mission-card__orb" aria-hidden="true" />
              <div className="mission-card__content">
                <Pill>Misi</Pill>
                <h2>Misi</h2>
                <ol className="mission-list">
                  {MISSION.map((mission, index) => (
                    <li key={mission} className="mission-list__item">
                      <span className="mission-list__number" aria-hidden="true">{index + 1}</span>
                      <p>{mission}</p>
                    </li>
                  ))}
                </ol>
              </div>
            </article>
          </div>
        </div>
      </section>

      <section className="sip-sec bg-soft vision-values-section">
        <div className="sip-wrap">
          <SectionHeading className="sip-rv" eyebrow="Nilai inti" title="Lima nilai yang kami pegang"
            text="Nilai ini menjadi cara kami bekerja dengan klien, mitra, dan tim." />
          <div className="vision-values__list mt-6 border-t border-line">
            {VALUES.map((v, i) => (
              <div key={v.title} style={{ '--i': i }}
                className="vision-values__row sip-rv grid grid-cols-[40px_minmax(0,1fr)] items-center gap-x-3 gap-y-2 rounded-xl border border-transparent border-b-line px-3 py-3.5 md:grid-cols-[48px_minmax(0,.7fr)_minmax(0,1.3fr)] md:gap-4">
                <span className="vision-values__icon sip-icbox"><Icon name={v.ic} /></span>
                <h3 className="vision-values__title text-[16px] sm:text-[18px]">
                  {VALUE_TITLES[i]}
                </h3>
                <p className="vision-values__description col-start-2 text-[14px] md:col-start-auto md:text-[15px]">{v.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
