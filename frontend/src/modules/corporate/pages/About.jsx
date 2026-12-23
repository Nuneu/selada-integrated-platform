import logoSip from '@/assets/logo-sip.png';
import heroPhoto from '@/assets/bg-header-tentang-kami-sip.png';
import Icon from '@/app/components/Icon.jsx';
import { COMPANY, FOCUS, ORG } from '../content.js';
import { Link } from 'react-router-dom';
import { CtaBand, Pill, SectionHeading } from '../components.jsx';
import './About.css';

export default function About() {
  const facts = [
    ['Nama', COMPANY.name], ['Alamat', COMPANY.address], ['CEO', COMPANY.ceo],
    ['Website', COMPANY.website], ['Email', COMPANY.email], ['Telepon', COMPANY.phone],
  ];

  return (
    <>
      <div className="about-page">
        <header className="about-hero sip-head sip-blueprint">
          <div className="about-hero__inner">
            <div className="about-hero__copy">
              <nav className="sip-rv mb-[18px] flex items-center gap-2 text-sm text-muted" aria-label="Breadcrumb">
                <Link to="/" className="hover:text-sip-blue">Beranda</Link><span>/</span>
                <b className="font-medium text-title" aria-current="page">Tentang Kami</b>
              </nav>
              <h1 className="sip-rv text-[clamp(36px,5vw,60px)] leading-[1.05] tracking-[-.03em]" style={{ '--i': 1 }}>Tentang Kami</h1>
              <p className="sip-rv mt-4 max-w-[600px] text-[17px]" style={{ '--i': 2 }}>
                Perusahaan teknologi Indonesia yang memberdayakan bisnis dan masyarakat melalui solusi digital yang inovatif, terukur, dan berkelanjutan.
              </p>
            </div>
            <div className="about-hero__visual" aria-hidden="true">
              <img src={heroPhoto} alt="" fetchPriority="high" />
            </div>
          </div>
        </header>

      <section className="sip-sec about-who">
        <div className="sip-wrap grid items-start gap-[clamp(28px,5vw,72px)] lg:grid-cols-[1.25fr_1fr]">
          <div className="sip-rv grid gap-[18px] text-[16.5px]">
            <Pill>Siapa kami</Pill>
            <h2>Menjembatani kesenjangan digital, satu solusi pada satu waktu.</h2>
            <p>
              PT Selada Indonesia Produktif meyakini bahwa teknologi seharusnya menghilangkan hambatan, bukan menciptakannya.
              Karena itu kami menyediakan platform perangkat lunak yang andal, mudah digunakan, dan terjangkau, dengan fokus
              khusus pada modernisasi sektor koperasi.
            </p>
            <p>
              Sebagai perusahaan teknologi informasi, kami berkomitmen menghadirkan solusi digital terintegrasi yang mendorong
              transformasi dan efisiensi bisnis di berbagai industri, dengan slogan <b>{COMPANY.slogan}</b>
            </p>
          </div>
          <aside className="sip-card sip-rv p-7" style={{ '--i': 1 }} aria-label="Data perusahaan">
            <div className="mb-3 flex items-center gap-3">
              <img src={logoSip} alt="" className="h-11 w-11 rounded-[10px]" />
              <h3>Data perusahaan</h3>
            </div>
            <dl className="m-0 grid grid-cols-[auto_minmax(0,1fr)] text-[15px]">
              {facts.map(([k, v]) => [
                <dt key={`${k}-k`} className="whitespace-nowrap border-t border-line py-[13px] pr-5 text-muted">{k}</dt>,
                <dd key={`${k}-v`} className="m-0 border-t border-line py-[13px] font-medium text-title [overflow-wrap:anywhere]">{v}</dd>,
              ])}
            </dl>
          </aside>
        </div>
      </section>

      <section className="sip-sec about-focus">
        <div className="sip-wrap">
          <SectionHeading className="sip-rv mb-10" eyebrow="Fokus kami" title="Tiga hal yang kami kerjakan setiap hari" />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {FOCUS.map((f, i) => (
              <article key={f.title} className="sip-card sip-hover sip-rv grid content-start gap-3 p-7" style={{ '--i': i }}>
                <span className="sip-icbox"><Icon name={f.ic} /></span>
                <h3>{f.title}</h3>
                <p>{f.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="sip-sec about-org">
        <div className="sip-wrap">
          <SectionHeading className="sip-rv" eyebrow="Struktur organisasi" title="Tim di balik SIP"
            text="Setiap jabatan memiliki tanggung jawab sendiri dan saling berkoordinasi." />
          <div className="mt-10 grid gap-7">
            {ORG.map((tier, i) => (
              <div key={tier.level} style={{ '--i': i }}
                className="sip-rv grid items-center gap-2.5 border-b border-dashed border-line pb-7 last:border-b-0 last:pb-0 sm:grid-cols-[150px_minmax(0,1fr)] sm:gap-5">
                <span className="about-org__level text-sm font-medium">{tier.level}</span>
                <div className="flex flex-wrap gap-3">
                  {tier.nodes.map(([name, role]) => (
                    <div key={name} className="about-org__card rounded-xl border px-[18px] py-3 text-[15px] font-semibold leading-snug shadow-card">
                      {name}
                      <small className="about-org__role block text-[13px] font-normal">{role}</small>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      </div>

      <CtaBand />
    </>
  );
}
