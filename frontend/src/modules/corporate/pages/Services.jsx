import { DummyNotice } from '@/app/components/ui.jsx';

const SERVICES = [
  { name: 'Pengembangan Web', desc: 'Profil perusahaan, sistem informasi, dan portal web.' },
  { name: 'Aplikasi Mobile', desc: 'Aplikasi Android/iOS untuk kebutuhan operasional.' },
  { name: 'Jaringan Komputer', desc: 'Perancangan, instalasi, dan perawatan jaringan.' },
  { name: 'IoT', desc: 'Sensor, mikrokontroler, dan dasbor pemantauan.' },
];

export default function Services() {
  return (
    <>
      <DummyNotice module="Perusahaan & Konten" owner="Devina" />
      <h1 style={{ marginBottom: 20 }}>Layanan</h1>
      <div className="grid-cards">
        {SERVICES.map((s) => (
          <div key={s.name} className="card">
            <h3 style={{ fontSize: 15, marginBottom: 8 }}>{s.name}</h3>
            <p style={{ color: 'var(--muted)' }}>{s.desc}</p>
          </div>
        ))}
      </div>
    </>
  );
}
