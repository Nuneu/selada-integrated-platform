# Redesign UI Website Publik SIP

Untuk: Devina (pemilik modul Corporate & Content)
Tanggal: 5 Desember 2026
Acuan visual: `docs/design/referensi-ui-sip.html` (buka langsung di browser; halaman "Panduan gaya" ada di `#panduan`)

Dokumen ini menjelaskan apa yang berubah di website publik, bagaimana tampilannya dibangun, dan cara mengubah isinya tanpa merusak desain.

---

## 1. Ringkasan

- Website publik sekarang punya **7 halaman dengan URL sendiri**. Dulu menu memakai anchor di beranda (`/#about`, `/#services`, dan seterusnya).
- Tampilan memakai **Tailwind CSS** dan file `public.css`. Gaya lama di `theme.css` untuk halaman publik sudah dihapus.
- Ada **tema terang dan gelap** dengan tombol di navbar. Pilihan tema tersimpan di browser.
- Identitas SIP tetap sama: biru `#3b82f6`, kuning `#facc15` untuk menu aktif dan aksen, font Poppins.
- Data dinamis tetap dari Supabase lewat `api.js`: berita, proyek klien, dan form kontak. Query dan RLS tidak diubah.
- Teks profil perusahaan (visi, misi, nilai, layanan, produk, kontak) diambil dari company profile 2025 dan ditulis di **satu file**: `content.js`.
- Dasbor `/app`, halaman login, dan halaman daftar **tidak berubah**.

## 2. Halaman dan route

| URL | File | Isi |
|---|---|---|
| `/` | `pages/Home.jsx` | Hero, keunggulan, tentang singkat, layanan, produk unggulan, visi, 3 berita terbaru, ajakan kontak |
| `/tentang` | `pages/About.jsx` | Profil, data perusahaan, fokus, struktur organisasi |
| `/visi-misi` | `pages/VisionMission.jsx` | Visi, 3 misi, 5 nilai inti |
| `/layanan` | `pages/Services.jsx` | 4 layanan, 4 langkah kerja, sektor |
| `/portofolio` | `pages/Portfolio.jsx` | 9 produk SIP dengan filter kategori, lalu proyek klien dari Supabase |
| `/berita` | `pages/News.jsx` | Artikel terbaru (besar), pencarian, daftar artikel |
| `/berita/:slug` | `pages/Article.jsx` | Isi satu artikel |
| `/kontak` | `pages/Contact.jsx` | Info kantor dan form pesan (masuk ke `contact_inquiries`) |

Semua path ada di `frontend/src/modules/corporate/routes.jsx` (`publicRoutes`). Menu navbar ada di `publicNav` di file yang sama.

## 3. File yang berubah

| File | Status | Keterangan |
|---|---|---|
| `frontend/tailwind.config.js` | diubah | `content`, `darkMode`, warna token SIP, preflight dimatikan |
| `frontend/src/app/styles/public.css` | baru | Token warna terang/gelap, reset ringan, kelas komponen `sip-*` |
| `frontend/src/app/styles/theme.css` | diubah | Gaya publik lama (`.public-*`, `.hero`, `.corporate-home`, dll.) dihapus; gaya dasbor dan login tetap |
| `frontend/src/main.jsx` | diubah | Import `public.css` |
| `frontend/index.html` | diubah | Skrip kecil yang memasang tema sebelum halaman tampil (supaya tidak berkedip) |
| `frontend/src/app/components/PublicLayout.jsx` | ditulis ulang | Navbar, tombol tema, menu mobile, footer |
| `frontend/src/app/components/Icon.jsx` | baru | Kumpulan ikon garis |
| `frontend/src/modules/corporate/content.js` | baru | Semua teks statis perusahaan |
| `frontend/src/modules/corporate/components.jsx` | baru | Komponen bersama halaman publik |
| `frontend/src/modules/corporate/routes.jsx` | diubah | Route dan menu baru |
| `frontend/src/modules/corporate/pages/*.jsx` | diubah/baru | 4 halaman baru (About, VisionMission, Portfolio, News); 4 halaman ditulis ulang (Home, Services, Contact, Article) |

`api.js`, `Articles.jsx`, `Inquiries.jsx`, dan database **tidak disentuh**.

## 4. Cara gaya dibangun

### 4.1 Dua lapis

1. **Utilitas Tailwind** di `className` untuk tata letak, jarak, ukuran teks, dan warna, misalnya `grid gap-6 sm:grid-cols-2 lg:grid-cols-3`.
2. **Kelas komponen `sip-*`** di `public.css` untuk pola yang berulang atau terlalu panjang kalau ditulis sebagai utilitas: tombol, kartu, navbar, latar hero, garis sirkuit, kotak ajakan.

Semua kelas buatan sendiri diawali `sip-` supaya tidak bentrok dengan kelas dasbor di `theme.css` (`.btn`, `.card`, `.badge`, `.nav` dipakai dasbor).

### 4.2 Kenapa dasbor tidak ikut berubah

- **Preflight Tailwind dimatikan** (`corePlugins: { preflight: false }`). Preflight mereset gaya bawaan semua elemen, termasuk di dasbor. Sebagai gantinya ada reset kecil di `public.css` yang hanya berlaku di dalam `.sip`.
- **Token warna dipasang di `.sip`**, bukan di `:root`. Dasbor tetap memakai variabel `:root` miliknya di `theme.css`.
- Reset publik ditulis dengan `:where(.sip)` sehingga spesifisitasnya 0. Akibatnya utilitas Tailwind di `className` selalu menang tanpa perlu `!important`.

### 4.3 Breakpoint

Breakpoint bawaan Tailwind: `sm` 640px, `md` 768px, `lg` 1024px. Navbar berubah ke menu hamburger di bawah 1180px (diatur di `public.css`).

## 5. Token warna

Warna yang **berubah otomatis** mengikuti tema. Nilainya ada di `public.css`, di bagian `.sip` dan `[data-theme=dark] .sip`:

| Kelas Tailwind | Variabel | Terang | Gelap | Dipakai untuk |
|---|---|---|---|---|
| `bg-page` | `--bg` | `#ffffff` | `#060b1a` | Latar halaman |
| `bg-soft` | `--soft` | `#f8fafc` | `#08102a` | Seksi berselang |
| `bg-surface` | `--surface` | `#ffffff` | `#0f1a33` | Kartu |
| `bg-surface-2` | `--surface-2` | `#f1f5f9` | `#142142` | Latar kecil di dalam kartu |
| `border-line` | `--line` | `#e2e8f0` | `#1d2b4f` | Garis dan border |
| `text-title` | `--title` | `#0b1f44` | `#ffffff` | Judul |
| `text-ink` | `--text` | `#334155` | `#cbd5e1` | Teks isi (sudah jadi warna bawaan) |
| `text-muted` | `--muted` | `#64748b` | `#94a3b8` | Teks sekunder |
| `bg-tint`, `bg-tint-2` | `--tint`, `--tint-2` | biru sangat muda | biru transparan | Latar ikon, label |

Warna **identitas** (sama di kedua tema): `sip-blue` `#3b82f6`, `sip-blue-600` `#2563eb`, `sip-blue-700` `#1d4ed8`, `sip-yellow` `#facc15`, `sip-navy` `#0b1f44`. Contoh: `bg-sip-yellow text-sip-navy`.

Aturan warna:

- Biru untuk aksi utama dan ikon. Kuning **hanya** untuk penanda aktif (menu, filter) dan aksen kecil (titik, badge).
- Jangan menambah warna lain. Cahaya cyan hanya muncul di tema gelap (sudah diatur di token).
- Merah hanya dipakai untuk pesan gagal di form kontak.

## 6. Komponen

### 6.1 Komponen React (`modules/corporate/components.jsx`)

| Komponen | Fungsi |
|---|---|
| `PageHeader` | Header halaman dalam: breadcrumb, judul, deskripsi, garis sirkuit |
| `SectionHeading` | Label kecil + judul seksi + deskripsi |
| `Pill` | Label kecil dengan titik kuning |
| `ProductCard` | Kartu produk (sampul, kategori, deskripsi, tautan ke kontak) |
| `ArticleCard` | Kartu berita (sampul, tanggal, judul, ringkasan) |
| `ArticleCover` | Gambar `cover_url` dari CMS, atau sampul SVG kalau kosong |
| `Cover` | Sampul SVG biru dengan ikon (tidak ada foto perusahaan) |
| `DataState` | Tampilan memuat / gagal + tombol "Coba lagi" / kosong |
| `CtaBand` | Kotak biru "Siap melangkah lebih jauh bersama SIP?" |
| `Trace` | Garis sirkuit dekoratif |

Ikon ada di `app/components/Icon.jsx`. Pakai `<Icon name="arrow" />`. Untuk menambah ikon, tambah satu entri di `ICONS` (path SVG 24x24, garis saja).

### 6.2 Kelas `sip-*` (`app/styles/public.css`)

| Kelas | Fungsi |
|---|---|
| `sip-wrap` | Kontainer selebar maksimal 1240px |
| `sip-sec` | Jarak atas-bawah seksi |
| `sip-btn` + `sip-btn-primary` / `-ghost` / `-dark` / `-yellow` / `-line`, `sip-btn-sm` | Tombol |
| `sip-link` | Tautan biru dengan panah |
| `sip-card`, `sip-hover` | Kartu dan efek naik saat disorot |
| `sip-icbox` | Kotak ikon biru muda |
| `sip-pill`, `sip-dot`, `sip-badge` | Label |
| `sip-chip` | Tombol filter. Status aktif lewat `aria-pressed={true}` |
| `sip-input` | Input dan textarea form |
| `sip-rv` | Animasi masuk |
| `sip-head`, `sip-blueprint` | Latar header bergradasi + grid cetak biru |
| `sip-band` | Seksi navy (portofolio di beranda) |
| `sip-cta`, `sip-vision`, `sip-stage` | Kotak biru bergradasi |

Catatan: Tailwind membuang kelas `sip-*` yang tidak ditemukan di file `.jsx`. Tulis nama kelas lengkap, jangan dirangkai seperti `` `sip-btn-${jenis}` ``.

## 7. Tema terang dan gelap

- Tema disimpan sebagai atribut di `<html data-theme="light|dark">` dan di `localStorage` dengan kunci `sip-theme`.
- Saat pertama kali dibuka, tema mengikuti pengaturan sistem (`prefers-color-scheme`). Skripnya ada di `frontend/index.html`.
- Tombol tema ada di `PublicLayout.jsx` (`toggleTheme`). Selama 450ms ditambahkan kelas `sip-theming` di `<html>` supaya pergantian warna halus.
- Kebanyakan elemen **tidak perlu** `dark:` karena token warna sudah berganti sendiri. Pakai `dark:` hanya untuk pengecualian, misalnya `dark:bg-sip-blue-700`. Setelan Tailwind: `darkMode: ['selector', '[data-theme="dark"]']`.

## 8. Animasi

| Gerak | Aturan |
|---|---|
| Masuk halaman | `sip-rv`: muncul + naik 18px, 700ms. Jeda bertahap lewat `style={{ '--i': 1 }}` (80ms per angka) |
| Hover kartu | `sip-hover`: naik 4px + bayangan biru, 250ms |
| Navbar | Transparan di atas; solid + blur setelah scroll > 12px; tinggi 76px menjadi 64px |
| Ganti tema | Transisi warna 400ms |
| Aksesibilitas | Semua animasi mati jika pengguna memilih `prefers-reduced-motion` |

Animasi masuk memakai `animation-fill-mode: backwards`. Jangan diganti ke `both` atau `forwards`: nilai akhir yang ditahan akan membuat efek hover kartu tidak jalan.

## 9. Cara mengubah konten

| Ingin mengubah | Tempat |
|---|---|
| Alamat, email, telepon, website, CEO | `COMPANY` di `content.js` (otomatis ke Tentang, Kontak, footer, kotak ajakan) |
| Visi, misi, nilai inti | `VISION`, `MISSION`, `VALUES` di `content.js` |
| Layanan (beranda + halaman Layanan + footer) | `SERVICES` di `content.js` |
| Produk portofolio | `PRODUCTS` di `content.js`. `featured: true` = tampil di beranda (3 produk) |
| Kategori produk | `CATEGORIES` di `content.js` (label, ikon sampul, 2 warna gradasi biru) |
| Struktur organisasi | `ORG` di `content.js` |
| Langkah kerja, sektor, keunggulan, fokus | `STEPS`, `SECTORS`, `HIGHLIGHTS`, `FOCUS` di `content.js` |
| Berita | CMS di dasbor `/app/articles` (tidak perlu ubah kode) |
| Proyek klien di Portofolio | Proyek dengan status `completed` dan `is_published = true` di modul Operations |
| Menu navbar | `publicNav` di `routes.jsx` |

Angka di jendela dasbor hero beranda (12 proyek, 48 pesanan, 9 mitra) hanya ilustrasi dekoratif dan disembunyikan dari pembaca layar (`aria-hidden`).

## 10. Data dari Supabase

| Tampilan | Fungsi `api` | Catatan |
|---|---|---|
| Beranda: 3 berita | `getPublishedArticles(3)` | |
| Halaman Berita | `getPublishedArticles(60)` | Belum ada paginasi; perlu ditambah kalau artikel terbit lebih dari 60 |
| Detail berita | `getArticle(slug)` | Konten tetap teks biasa (bukan HTML), aman dari XSS |
| Portofolio: proyek klien | `getPortfolio()` | Maksimal 6 proyek terbaru |
| Form kontak | `sendInquiry()` | Nama input = nama kolom `contact_inquiries` |

Setiap bagian data punya tampilan memuat, gagal (dengan tombol "Coba lagi"), dan kosong lewat `DataState`.

Tabel `articles` belum punya kolom kategori, jadi filter kategori berita dari referensi desain belum dipasang. Pencarian berita (judul dan ringkasan) sudah berjalan.

## 11. Menambah halaman publik baru

1. Buat `frontend/src/modules/corporate/pages/NamaHalaman.jsx`. Mulai dengan `<PageHeader title="..." text="..." />`, lalu seksi `<section className="sip-sec"><div className="sip-wrap">...</div></section>`, dan akhiri dengan `<CtaBand />` bila perlu.
2. Daftarkan di `publicRoutes` (`routes.jsx`), misalnya `{ path: 'karier', element: <Karier /> }`.
3. Jika perlu muncul di menu, tambah ke `publicNav`. Menu aktif (kotak kuning) diatur otomatis oleh `NavLink`.
4. Teks statisnya taruh di `content.js`.

## 12. Halaman Masuk dan Daftar

`/login` dan `/register` (modul identity, milik Nuneu) memakai gaya yang sama lewat `modules/identity/AuthShell.jsx`:

- `AuthShell` membungkus halaman dengan `<div className="sip">`, jadi ikut token warna, Poppins, dan tema terang/gelap yang dipilih di website. Layar lebar menampilkan panel merek biru (`sip-cta`) di kiri dan form di kanan. Layar kecil hanya menampilkan form.
- `Field` adalah label dan `sip-input`. `Notice` adalah kotak status: `ok` berwarna biru, selain itu merah untuk pesan error.
- Logika masuk/daftar (`useAuth`, `supabase.auth.signUp`) tidak berubah. Aturan lama `.auth-*` di `theme.css` sudah dihapus. `.field`, `.success-box`, dan `.error-box` tetap ada karena dipakai form dasbor.

## 13. Hal yang belum dikerjakan

- Nama Founder tidak ditulis di struktur organisasi karena ejaannya (Renaldi/Rinaldi) belum dikonfirmasi. Tambahkan di `ORG` setelah pasti.
- Belum ada foto perusahaan. Semua sampul memakai SVG biru.
- Testimoni sengaja tidak dibuat karena belum ada data asli.
- Paginasi berita dan kategori artikel (perlu kolom baru di tabel `articles`).
