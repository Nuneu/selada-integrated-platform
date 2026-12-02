import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useApi } from '@/app/hooks/useApi.js';
import { tanggal } from '@/app/lib/format.js';

const VALUES = [
  { number: '01', title: 'Nama nilai', text: 'Deskripsi nilai perusahaan akan ditambahkan.' },
  { number: '02', title: 'Nama nilai', text: 'Deskripsi nilai perusahaan akan ditambahkan.' },
  { number: '03', title: 'Nama nilai', text: 'Deskripsi nilai perusahaan akan ditambahkan.' },
  { number: '04', title: 'Nama nilai', text: 'Deskripsi nilai perusahaan akan ditambahkan.' },
];

const SERVICES = [
  { number: '01', title: 'Nama layanan', text: 'Deskripsi layanan resmi akan ditambahkan.' },
  { number: '02', title: 'Nama layanan', text: 'Deskripsi layanan resmi akan ditambahkan.' },
  { number: '03', title: 'Nama layanan', text: 'Deskripsi layanan resmi akan ditambahkan.' },
];

// Gaya visual kartu bergiliran (data asli dari Supabase).
const PROJECT_STYLES = ['project-visual-blue', 'project-visual-yellow', 'project-visual-mix'];
const nomor = (i) => String(i + 1).padStart(2, '0');
const articleVisual = (i) => `article-visual-${nomor(i % 3)}`;

function EmptyNote({ loading, error, text }) {
  return <p style={{ color: 'var(--muted)' }}>{loading ? 'Memuat…' : error ? `Gagal memuat: ${error}` : text}</p>;
}

function ArrowIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none">
      <path d="M4.5 10h10m-4-4 4 4-4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function SectionHeading({ id, eyebrow, title, description }) {
  return (
    <div className="corporate-section-heading">
      <span className="corporate-eyebrow">{eyebrow}</span>
      <h2 id={id}>{title}</h2>
      {description && <p>{description}</p>}
    </div>
  );
}

export default function Home() {
  const projects = useApi(api.getPortfolio);
  const articles = useApi(() => api.getPublishedArticles(3));

  return (
    <div className="corporate-home" id="top">
      <section className="corporate-hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <span className="corporate-eyebrow"><span className="eyebrow-dot" /> PT Selada Indonesia Produktif</span>
          <h1 id="hero-title">Beyond Limits,<br /><span>Into Tech.</span></h1>
          <p>
            Selamat datang di ruang digital PT Selada Indonesia Produktif.
            Informasi resmi perusahaan akan hadir di sini.
          </p>
          <div className="hero-actions">
            <a className="corporate-button corporate-button-primary" href="/#services">
              Jelajahi layanan <ArrowIcon />
            </a>
            <a className="corporate-button corporate-button-quiet" href="/#about">Tentang Kami</a>
          </div>
          <span className="hero-note">Konten sementara · Menunggu materi resmi</span>
        </div>

        <div className="hero-visual" aria-hidden="true">
          <div className="hero-orbit hero-orbit-outer" />
          <div className="hero-orbit hero-orbit-inner" />
          <div className="hero-core">
            <span className="hero-core-mark">SIP</span>
            <span className="hero-core-line" />
            <span className="hero-core-caption">BEYOND LIMITS</span>
          </div>
          <span className="hero-node hero-node-blue" />
          <span className="hero-node hero-node-yellow" />
          <span className="hero-visual-label">TEKNOLOGI / 01</span>
          <span className="hero-visual-coordinates">PRATINJAU VISUAL / ILUSTRASI</span>
        </div>
        <div className="hero-index" aria-hidden="true"><span>SIP</span> / BERANDA</div>
      </section>

      <section className="corporate-section about-section" id="about" aria-labelledby="about-title">
        <div className="about-copy">
          <SectionHeading
            id="about-title"
            eyebrow="01 / TENTANG SIP"
            title="Mengenal SIP"
            description="Ruang untuk memperkenalkan perusahaan dengan informasi yang akurat dan relevan."
          />
          <p className="about-placeholder">
            Materi resmi mengenai profil PT Selada Indonesia Produktif akan ditambahkan di bagian ini.
          </p>
        </div>
        <div className="about-visual" aria-hidden="true">
          <div className="about-visual-grid" />
          <div className="about-visual-mark">S<span>.</span></div>
          <span className="about-visual-caption">PROFIL PERUSAHAAN / KONTEN SEMENTARA</span>
        </div>
      </section>

      <section className="corporate-section vision-section" aria-labelledby="vision-title">
        <SectionHeading
          id="vision-title"
          eyebrow="02 / ARAH & TUJUAN"
          title="Arah & Tujuan"
          description="Visi dan misi resmi akan ditampilkan setelah materi perusahaan tersedia."
        />
        <div className="vision-grid">
          <article className="vision-card">
            <span className="corporate-eyebrow">VISI</span>
            <h3>Visi perusahaan</h3>
            <p>Rumusan visi resmi akan ditambahkan di sini.</p>
            <span className="vision-card-index">01</span>
          </article>
          <article className="vision-card vision-card-accent">
            <span className="corporate-eyebrow">MISI</span>
            <h3>Misi perusahaan</h3>
            <p>Rumusan misi resmi akan ditambahkan di sini.</p>
            <span className="vision-card-index">02</span>
          </article>
        </div>
      </section>

      <section className="corporate-section values-section" aria-labelledby="values-title">
        <SectionHeading
          id="values-title"
          eyebrow="03 / PRINSIP KAMI"
          title="Nilai Inti"
          description="Nilai-nilai perusahaan akan melengkapi bagian ini."
        />
        <div className="values-grid">
          {VALUES.map((value) => (
            <article className="value-card" key={value.number}>
              <span className="metadata-label">{value.number} / NILAI</span>
              <h3>{value.title}</h3>
              <p>{value.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="corporate-section services-section" id="services" aria-labelledby="services-title">
        <SectionHeading
          id="services-title"
          eyebrow="04 / LAYANAN KAMI"
          title="Layanan"
          description="Informasi layanan resmi akan ditambahkan setelah dikonfirmasi."
        />
        <div className="services-grid">
          {SERVICES.map((service) => (
            <article className="service-card" key={service.number}>
              <span className="service-number">{service.number}</span>
              <span className="service-icon" aria-hidden="true">
                <svg viewBox="0 0 32 32" fill="none">
                  <path d="M6 8.5h20v15H6zM11 27h10M16 23.5V27M10 13h12M10 17h8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              <h3>{service.title}</h3>
              <p>{service.text}</p>
              <span className="placeholder-chip">CONTOH</span>
            </article>
          ))}
        </div>
      </section>

      <section className="corporate-section portfolio-section" id="portfolio" aria-labelledby="portfolio-title">
        <SectionHeading
          id="portfolio-title"
          eyebrow="05 / KARYA PILIHAN"
          title="Portofolio"
          description="Proyek yang telah kami selesaikan bersama klien."
        />
        {!projects.data?.length ? (
          <EmptyNote {...projects} text="Portofolio proyek akan segera ditampilkan." />
        ) : (
          <div className="portfolio-grid">
            {projects.data.map((project, i) => (
              <article className="project-card" key={project.id}>
                <div className={`project-visual ${PROJECT_STYLES[i % 3]}`} aria-hidden="true">
                  <span className="project-visual-frame" />
                  <span className="project-visual-orb" />
                  <span className="project-visual-label">{project.code}</span>
                </div>
                <div className="project-card-meta">
                  <span className="metadata-label">PROYEK / {nomor(i)}</span>
                  <span className="metadata-label">{project.finished_at ? tanggal(project.finished_at) : 'SELESAI'}</span>
                </div>
                <h3>{project.name}</h3>
                {project.description && <p>{project.description}</p>}
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="corporate-section articles-section" id="news" aria-labelledby="news-title">
        <SectionHeading
          id="news-title"
          eyebrow="06 / WAWASAN"
          title="Berita & Artikel Terbaru"
          description="Kabar terbaru dan wawasan dari PT Selada Indonesia Produktif."
        />
        {!articles.data?.length ? (
          <EmptyNote {...articles} text="Belum ada berita yang diterbitkan." />
        ) : (
          <div className="articles-grid">
            {articles.data.map((article, i) => (
              <article className="article-card" key={article.id}>
                <div
                  className={`article-visual ${articleVisual(i)}`} aria-hidden="true"
                  style={article.cover_url ? { backgroundImage: `url("${encodeURI(article.cover_url)}")`, backgroundSize: 'cover' } : undefined}
                >
                  <span className="article-visual-type">SIP / JURNAL</span>
                </div>
                <div className="article-meta">
                  <span className="metadata-label">ARTIKEL</span>
                  <span className="metadata-label">{tanggal(article.published_at)}</span>
                </div>
                <h3>{article.title}</h3>
                {article.excerpt && <p>{article.excerpt}</p>}
                <Link className="article-placeholder" to={`/berita/${article.slug}`}>BACA SELENGKAPNYA →</Link>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="corporate-contact" id="contact" aria-labelledby="contact-title">
        <div>
          <span className="corporate-eyebrow">07 / HUBUNGI KAMI</span>
          <h2 id="contact-title">Mari melangkah lebih jauh bersama.</h2>
          <p>Ceritakan kebutuhan Anda, tim kami akan segera menghubungi.</p>
        </div>
        <Link className="corporate-button corporate-button-primary" to="/kontak">
          Kirim pesan <ArrowIcon />
        </Link>
      </section>
    </div>
  );
}
