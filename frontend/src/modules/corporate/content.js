// Konten statis website publik (sumber: company profile PT Selada Indonesia Produktif 2025).
// Ubah teks perusahaan di file ini saja; halaman di pages/ hanya menampilkan.
// Data dinamis (berita, proyek klien, pesan masuk) tetap dari Supabase lewat api.js.
// `ic` = nama ikon di src/app/components/Icon.jsx.

export const COMPANY = {
  name: 'PT Selada Indonesia Produktif',
  brand: 'Selada Integrated Platform',
  slogan: 'Beyond Limits, Into Tech.',
  address: 'Jl. Sulaksana Makmur Raya No. 30, Bandung',
  email: 'hello@sip.technology',
  phone: '+62 812 2447 2214',
  website: 'sip.technology',
  ceo: 'Bhakti Prambanan, S.E.',
};

export const VISION =
  'Menjadi katalis utama inklusi digital di Indonesia, dengan menciptakan masa depan di mana setiap organisasi, mulai dari koperasi di pedesaan hingga UMKM di perkotaan, dapat berkembang dalam ekonomi digital.';

export const MISSION = [
  'Merancang, mengembangkan, dan menghadirkan solusi TI mutakhir yang disesuaikan dengan kebutuhan untuk menyelesaikan masalah nyata.',
  'Meningkatkan efisiensi operasional dan membuka peluang baru bagi klien.',
  'Menjembatani kesenjangan digital dengan platform yang andal, mudah digunakan, dan terjangkau, dengan fokus pada modernisasi koperasi.',
];

// Strip keunggulan di bawah hero beranda.
export const HIGHLIGHTS = [
  { ic: 'bulb', title: 'Inovatif', text: 'Teknologi yang siap menghadapi masa depan' },
  { ic: 'trend', title: 'Terukur', text: 'Tumbuh seiring kebutuhan bisnis' },
  { ic: 'shield', title: 'Andal & aman', text: 'Dibangun dengan praktik yang etis' },
  { ic: 'sliders', title: 'Mudah & terjangkau', text: 'Sederhana untuk dipakai setiap hari' },
];

// short = ringkasan di beranda, desc + features = halaman Layanan.
export const SERVICES = [
  {
    ic: 'code', title: 'Pengembangan Perangkat Lunak', en: 'Software development',
    short: 'Aplikasi web, mobile, dan sistem inti sesuai proses bisnis Anda.',
    desc: 'Merancang dan membangun aplikasi web, mobile, dan sistem inti yang disesuaikan dengan proses bisnis klien.',
    features: ['Aplikasi web & portal', 'Aplikasi mobile', 'Integrasi sistem & API'],
  },
  {
    ic: 'cloud', title: 'Komputasi Awan', en: 'Cloud computing',
    short: 'Infrastruktur cloud yang cepat, aman, dan mudah dikembangkan.',
    desc: 'Menyiapkan dan mengelola infrastruktur cloud agar layanan tetap cepat, aman, dan siap tumbuh.',
    features: ['Migrasi ke cloud', 'Deployment & pemantauan', 'Backup & pemulihan'],
  },
  {
    ic: 'shield', title: 'Keamanan Siber', en: 'Cybersecurity',
    short: 'Termasuk uji penetrasi untuk menemukan celah lebih awal.',
    desc: 'Menilai dan memperkuat keamanan aplikasi serta jaringan, termasuk uji penetrasi untuk menemukan celah sebelum disalahgunakan.',
    features: ['Penetration testing', 'Audit keamanan aplikasi', 'Rekomendasi perbaikan'],
  },
  {
    ic: 'chip', title: 'Data & Kecerdasan Buatan', en: 'Data & AI',
    short: 'Dasbor, analitik, dan solusi AI untuk keputusan bisnis.',
    desc: 'Mengolah data menjadi dasbor, analitik, dan solusi berbasis AI yang membantu keputusan bisnis sehari-hari.',
    features: ['Dasbor & analitik', 'Otomasi proses', 'Solusi berbasis AI'],
  },
];

export const STEPS = [
  { ic: 'msg', title: 'Konsultasi', text: 'Memahami kebutuhan, proses bisnis, dan target Anda.' },
  { ic: 'pen', title: 'Perancangan', text: 'Menyusun alur, arsitektur, dan rancangan antarmuka.' },
  { ic: 'code', title: 'Pengembangan', text: 'Membangun, menguji, dan menyiapkan sistem untuk rilis.' },
  { ic: 'headset', title: 'Pendampingan', text: 'Pelatihan, pemeliharaan, dan dukungan setelah rilis.' },
];

export const SECTORS = [
  { ic: 'net', label: 'Koperasi' },
  { ic: 'bank', label: 'Perbankan' },
  { ic: 'cart', label: 'Ritel & UMKM' },
  { ic: 'globe', label: 'Marketplace' },
];

// Kategori produk: label filter, ikon sampul, dan gradasi sampul (hanya biru/navy).
export const CATEGORIES = {
  keuangan: { label: 'Perbankan & Keuangan', ic: 'bank', colors: ['#1d4ed8', '#3b82f6'] },
  koperasi: { label: 'Koperasi', ic: 'net', colors: ['#0b1f44', '#2563eb'] },
  ritel: { label: 'Ritel & Marketplace', ic: 'cart', colors: ['#1e40af', '#60a5fa'] },
  produk: { label: 'Produk SIP', ic: 'apps', colors: ['#172554', '#3b82f6'] },
};

// `featured` = tampil di beranda.
export const PRODUCTS = [
  { title: 'Sistem Koperasi', cat: 'koperasi', text: 'Core system koperasi untuk modernisasi layanan anggota.', featured: true },
  { title: 'Laku Pandai BJB', cat: 'keuangan', text: 'Sistem Laku Pandai, layanan keuangan tanpa kantor.', featured: true },
  { title: 'Laku Pandai NTBS', cat: 'keuangan', text: 'Sistem Laku Pandai, layanan keuangan tanpa kantor.' },
  { title: 'Cashless VA', cat: 'keuangan', text: 'Pembayaran nontunai berbasis virtual account.' },
  { title: 'Mobile Banking', cat: 'keuangan', text: 'Aplikasi mobile banking.' },
  { title: 'seladasegar.com', cat: 'ritel', text: 'Marketplace sayuran.', featured: true },
  { title: 'Point of Sales (POS)', cat: 'ritel', text: 'Sistem kasir untuk usaha ritel.' },
  { title: 'Mireta Pro', cat: 'produk', text: 'Produk digital PT Selada Indonesia Produktif.' },
  { title: 'S-Pay', cat: 'produk', text: 'Produk digital PT Selada Indonesia Produktif.' },
];

export const FOCUS = [
  { ic: 'bulb', title: 'Inovasi', text: 'Menjelajahi teknologi baru untuk menjawab tantangan era digital.' },
  { ic: 'net', title: 'Integrasi sistem', text: 'Menghubungkan proses bisnis dalam satu solusi digital yang terintegrasi.' },
  { ic: 'code', title: 'Pengembangan teknologi', text: 'Membangun platform yang andal, mudah digunakan, dan terjangkau.' },
];

// Nama Founder sengaja tidak ditulis: ejaannya belum dikonfirmasi.
export const ORG = [
  { level: 'Pimpinan', nodes: [['Founder', 'Pendiri'], [COMPANY.ceo, 'Chief Executive Officer']] },
  { level: 'Eksekutif', nodes: [['Chief Business Officer', 'Komersial & pasar'], ['Chief Operation Officer', 'Operasional & keuangan']] },
  { level: 'Manajer & leader', nodes: [['Business Manager', 'Penjualan & kemitraan'], ['Product Manager', 'Siklus hidup produk'], ['Admin Leader', 'Administrasi'], ['Tax & Financial Analyst', 'Pajak & keuangan']] },
  { level: 'Tim pelaksana', nodes: [['Marketing', 'Leader & division'], ['IT', 'Leader & division'], ['Admin Division', 'Administrasi operasional']] },
];

export const VALUES = [
  { ic: 'bulb', title: 'Innovation', id: 'Inovasi', text: 'Terus menjelajahi teknologi baru untuk membangun solusi yang siap menghadapi masa depan.' },
  { ic: 'badge', title: 'Integrity', id: 'Integritas', text: 'Membangun kepercayaan melalui transparansi, keandalan, dan praktik bisnis yang etis.' },
  { ic: 'users', title: 'Collaboration', id: 'Kolaborasi', text: 'Bekerja bersama klien sebagai mitra, karena keberhasilan klien adalah keberhasilan kami.' },
  { ic: 'trend', title: 'Impact-Driven', id: 'Berorientasi dampak', text: 'Mengukur keberhasilan dari pertumbuhan dan pemberdayaan nyata bagi klien dan komunitasnya.' },
  { ic: 'sliders', title: 'Simplicity', id: 'Kesederhanaan', text: 'Mengubah tantangan teknologi yang rumit menjadi aplikasi yang intuitif dan mudah digunakan.' },
];
