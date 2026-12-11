# Dokumentasi Tugas Akhir — Modul Corporate & Content

**Judul (rancangan):** Rancang Bangun Modul Corporate & Content (Company Profile, Portofolio, Berita, dan Formulir Kontak) pada Selada Integrated Platform (SIP) Berbasis Web
**PIC:** Devina
**Proyek:** Selada Integrated Platform (SIP) — PT Selada Indonesia Produktif
**Teknologi:** React.js (Vite), JavaScript, Supabase (PostgreSQL + Row Level Security)

> Catatan: judul masih rancangan awal dan perlu disetujui pembimbing.

---

## 1. Latar Belakang dan Identifikasi Masalah

### 1.1 Latar Belakang
Website perusahaan adalah pintu pertama calon klien mengenal PT Selada Indonesia Produktif: siapa perusahaannya, layanan apa yang ditawarkan, proyek apa yang sudah dikerjakan, dan bagaimana cara menghubunginya. Jika isi website statis, setiap berita baru atau proyek baru harus diubah langsung di kode oleh programmer, sehingga website jarang diperbarui. Pesan dari calon klien yang masuk lewat email pribadi juga mudah terlewat dan tidak tercatat siapa yang menindaklanjutinya.

Modul Corporate & Content menjadi wajah publik SIP: halaman company profile, layanan, portofolio yang otomatis diambil dari proyek selesai (modul Business Operations), berita yang dikelola lewat CMS di dashboard, serta formulir kontak yang pesannya masuk ke dashboard staf.

### 1.2 Identifikasi Masalah
1. Profil perusahaan dan layanan belum tersaji dalam satu website yang rapi.
2. Portofolio harus diperbarui manual walaupun data proyek sudah ada di sistem.
3. Berita/artikel tidak dapat ditambah tanpa mengubah kode.
4. Pesan calon klien tidak tercatat dan tidak diketahui statusnya.
5. Formulir publik berisiko disalahgunakan (memalsukan status atau membaca pesan orang lain).

## 2. Tujuan dan Manfaat Pengembangan

### 2.1 Tujuan
1. Membangun website publik: Beranda (tentang, layanan, portofolio, berita, kontak), Layanan, Kontak, dan Detail Berita.
2. Menampilkan portofolio dari proyek berstatus Selesai yang ditandai admin.
3. Membangun CMS artikel (tambah, ubah, terbitkan, hapus) untuk admin dan karyawan.
4. Membangun formulir kontak yang tersimpan ke database dan halaman Pesan Masuk untuk staf.
5. Menegakkan hak akses di level database (RLS).

### 2.2 Manfaat
- **Perusahaan:** website selalu terbarui tanpa mengubah kode; citra profesional.
- **Admin/Karyawan:** menulis berita dan menindaklanjuti pesan dari satu dashboard.
- **Pengunjung/calon klien:** mengenal perusahaan, melihat bukti proyek, dan menghubungi dengan mudah.
- **Modul Business Operations (Gisel):** proyek selesai langsung menjadi materi pemasaran.

## 3. Batasan Masalah
1. Autentikasi dan role memakai modul User & Partner (Nuneu). CMS hanya untuk **admin** dan **karyawan**.
2. Halaman Layanan bersifat statis (tidak dikelola CMS).
3. Isi artikel berupa teks biasa (baris baru dipertahankan); belum ada editor *rich text*/Markdown.
4. Gambar sampul artikel berupa URL, belum unggah berkas.
5. Portofolio memakai data `projects` milik modul Business Operations; penandaan tampil/tidak dilakukan admin di Detail Proyek.
6. Formulir kontak belum memiliki CAPTCHA/pembatasan jumlah kiriman, dan belum mengirim notifikasi email.
7. Penghapusan pesan hanya oleh admin; artikel dihapus secara *soft delete*.

## 4. Analisis Kebutuhan Sistem

### 4.1 Aktor
| Aktor | Keterangan |
|---|---|
| Pengunjung | Belum login; membaca website, portofolio, berita terbit, dan mengirim pesan kontak. |
| Admin | Mengelola artikel, memproses dan menghapus pesan, menandai proyek untuk portofolio. |
| Karyawan | Mengelola artikel dan memproses pesan (tidak dapat menghapus pesan). |
| Partner / Customer | Sama seperti pengunjung untuk halaman publik; tidak melihat menu CMS. |

### 4.2 Kebutuhan Fungsional
| Kode | Kebutuhan | Aktor |
|---|---|---|
| F-01 | Melihat Beranda: tentang, layanan, portofolio, berita terbaru, kontak | Semua |
| F-02 | Melihat halaman Layanan | Semua |
| F-03 | Melihat portofolio (proyek Selesai yang ditandai tampil) | Semua |
| F-04 | Membaca detail berita lewat `/berita/:slug` | Semua |
| F-05 | Mengirim pesan lewat formulir Kontak | Semua |
| F-06 | Melihat daftar artikel (draft & terbit) | Admin, Karyawan |
| F-07 | Menambah dan mengubah artikel; slug dibuat otomatis dari judul | Admin, Karyawan |
| F-08 | Menerbitkan artikel; tanggal terbit terisi otomatis | Admin, Karyawan / Sistem |
| F-09 | Menghapus artikel (*soft delete*) | Admin, Karyawan |
| F-10 | Melihat pesan masuk | Admin, Karyawan |
| F-11 | Mengubah status pesan (Baru, Diproses, Selesai) dan menambah catatan internal | Admin, Karyawan |
| F-12 | Menghapus pesan | Admin |

### 4.3 Kebutuhan Non-Fungsional
| Kode | Kebutuhan |
|---|---|
| NF-01 | Hak akses ditegakkan dengan Row Level Security; menyembunyikan menu hanya pelengkap. |
| NF-02 | Pengunjung tidak dapat membaca pesan kontak siapa pun, termasuk miliknya. |
| NF-03 | Isi artikel ditampilkan sebagai teks (tanpa HTML) sehingga aman dari XSS. |
| NF-04 | Validasi di database: format email, panjang pesan 5–5000 karakter, format & keunikan slug. |
| NF-05 | Website publik responsif; pesan kesalahan berbahasa Indonesia. |

## 5. Perancangan Sistem dan UI/UX

### 5.1 Arsitektur
```
Browser (React + Vite)
  ├── PublicLayout ── halaman publik (tanpa login, role anon)
  ├── DashboardLayout + RequireAuth (modul identity) ── CMS staf
  └── modules/corporate
        ├── pages/*.jsx ── tampilan
        └── api.js ──► supabase-js ──► Supabase PostgreSQL + RLS
                                         ├── articles, contact_inquiries (modul ini)
                                         └── projects (modul Operations, policy portofolio publik)
```

### 5.2 Perancangan Database (ERD)
ERD (Mermaid) dan catatan keputusan: `database/corporate/ERD.md`. Skema: `database/corporate/01_corporate_schema.sql`.

| Tabel | Isi |
|---|---|
| `articles` | Berita/artikel: slug, judul, ringkasan, isi, sampul, status, tanggal terbit, penulis |
| `contact_inquiries` | Pesan formulir kontak: identitas pengirim, pesan, status, penangan, catatan staf |
| `projects` (Gisel) | Sumber portofolio lewat policy `projects_public_portfolio` |

### 5.3 Matriks Hak Akses (RBAC)
| Fitur / Data | Pengunjung | Customer/Partner | Karyawan | Admin |
|---|:-:|:-:|:-:|:-:|
| Halaman publik & portofolio | ✓ | ✓ | ✓ | ✓ |
| Baca artikel terbit | ✓ | ✓ | ✓ | ✓ |
| Baca artikel draft | ✗ | ✗ | ✓ | ✓ |
| Tambah/ubah/hapus artikel | ✗ | ✗ | ✓ | ✓ |
| Kirim pesan kontak | ✓ | ✓ | ✓ | ✓ |
| Baca pesan kontak | ✗ | ✗ | ✓ | ✓ |
| Ubah status/catatan pesan | ✗ | ✗ | ✓ | ✓ |
| Hapus pesan | ✗ | ✗ | ✗ | ✓ |

Lapis antarmuka: `roles` pada `dashboardNav` dan `RequireAuth` di `modules/corporate/routes.jsx`. Lapis database: kebijakan RLS memakai `is_staff()` dan `get_my_role()`.

### 5.4 Alur Utama
**Menerbitkan Berita**
1. Staf membuka Artikel & Berita → + Artikel Baru, mengisi judul, ringkasan, isi, sampul, status.
2. Slug dibuat dari judul (mis. "Rilis Aplikasi Baru" → `rilis-aplikasi-baru`); saat artikel diubah slug lama dipertahankan agar tautan tidak putus.
3. Bila status Terbit, trigger mengisi `published_at`.
4. Artikel muncul di bagian Berita Beranda dan dapat dibuka di `/berita/<slug>`.

**Pesan Kontak**
1. Pengunjung mengisi formulir Kontak (nama, email, telepon, perusahaan, subjek, pesan) → tersimpan berstatus Baru.
2. Staf membuka Pesan Masuk, membalas lewat tautan email, mengubah status ke Diproses/Selesai, dan menambah catatan. Penangan terakhir tercatat di `handled_by`.
3. Admin dapat menghapus pesan (spam).

**Portofolio**
1. Admin menandai proyek Selesai "Tampilkan di portofolio" di Detail Proyek (modul Operations).
2. Proyek tampil di bagian Portofolio Beranda.

### 5.5 Rancangan Halaman (UI/UX)
| Halaman | URL | Isi |
|---|---|---|
| Beranda | `/` | Hero, Tentang Kami, Layanan, Portofolio (data proyek), Berita terbaru, ajakan Kontak |
| Layanan | `/layanan` | Daftar layanan perusahaan |
| Kontak | `/kontak` | Formulir kontak + informasi kontak |
| Detail Berita | `/berita/:slug` | Judul, tanggal terbit, sampul, isi artikel |
| Artikel & Berita | `/app/articles` | Form artikel, tabel artikel (status, tanggal terbit/diubah), Ubah/Hapus |
| Pesan Masuk | `/app/inquiries` | Tabel pesan, pilihan status, Catatan, Hapus (admin) |

Tampilan memakai komponen bersama SIP (`PageHeader`, `Badge`, `AsyncState`) dan kelas `theme.css`. Setiap aksi memberi pesan sukses/galat; penghapusan meminta konfirmasi. Bagian yang belum memiliki data menampilkan keterangan kosong.

> Tempelkan tangkapan layar tiap halaman di sini untuk laporan.

## 6. Implementasi Fitur

### 6.1 Struktur Berkas
| Berkas | Fungsi |
|---|---|
| `frontend/src/modules/corporate/api.js` | Seluruh query Supabase modul (publik + CMS) |
| `frontend/src/modules/corporate/routes.jsx` | Route publik, route dashboard, menu beserta `roles` |
| `frontend/src/modules/corporate/pages/Home.jsx` | Beranda dengan portofolio & berita dari database |
| `frontend/src/modules/corporate/pages/Services.jsx` | Halaman layanan |
| `frontend/src/modules/corporate/pages/Contact.jsx` | Formulir kontak |
| `frontend/src/modules/corporate/pages/Article.jsx` | Detail berita |
| `frontend/src/modules/corporate/pages/Articles.jsx` | CMS artikel |
| `frontend/src/modules/corporate/pages/Inquiries.jsx` | Pesan masuk |
| `database/corporate/01_corporate_schema.sql` | Enum, tabel, trigger, RLS, policy portofolio |
| `database/corporate/ERD.md` | ERD + catatan keputusan |

### 6.2 Potongan Kode Penting
**RLS pesan kontak** — pengunjung hanya boleh mengirim pesan baru, tidak bisa membaca:
```sql
create policy inquiries_public_insert on public.contact_inquiries for insert to anon, authenticated
  with check (status = 'new' and handled_by is null and staff_note is null);
create policy inquiries_staff_select on public.contact_inquiries for select to authenticated
  using (public.is_staff());
```
**RLS artikel** — publik hanya melihat yang terbit:
```sql
create policy articles_public_select on public.articles for select to anon, authenticated
  using (status = 'published' and deleted_at is null and published_at <= now());
```
**Kirim pesan tanpa membaca balik** — `api.js`:
```js
// Tanpa .select(): anon tidak punya izin baca contact_inquiries.
sendInquiry: (payload) => must(supabase.from('contact_inquiries').insert(payload)),
```
**Slug tetap saat artikel diubah** — `Articles.jsx`:
```js
const payload = { ...f, slug: editing.slug ?? slugify(f.title) };
```

### 6.3 Menjalankan
1. Pastikan skema identity dan operations sudah ada, lalu jalankan `database/corporate/01_corporate_schema.sql` di SQL Editor Supabase (sudah diterapkan di proyek Supabase tim).
2. `cd frontend && npm install && npm run dev`.
3. Akun uji staf: daftar lewat `/register`, lalu di SQL Editor:
   `update public.profiles set role = 'karyawan' where email = '<email>';` (atau `admin`).

## 7. Pengujian Sistem

### 7.1 Pengujian Database (sudah dijalankan)
Diuji langsung di database Supabase dalam satu transaksi yang dibatalkan (data uji tidak tersimpan), dengan akun uji admin, karyawan, customer, serta role `anon` untuk pengunjung. **Semua 18 skenario berhasil.**

| No | Skenario | Hasil yang diharapkan | Hasil |
|---|---|---|---|
| D-01 | Pengunjung mengirim pesan kontak | Tersimpan | Berhasil |
| D-02 | Pengunjung mengirim pesan dengan status `closed` | Ditolak RLS | Berhasil |
| D-03 | Pengunjung mengisi `staff_note` | Ditolak RLS | Berhasil |
| D-04 | Pengunjung mengirim email tidak valid | Ditolak CHECK | Berhasil |
| D-05 | Pengunjung membaca pesan kontak | Tidak ada data | Berhasil |
| D-06 | Pengunjung melihat artikel (1 terbit, 1 draft, 1 terhapus) | Hanya 1 artikel terbit | Berhasil |
| D-07 | Pengunjung menulis artikel | Ditolak RLS | Berhasil |
| D-08 | Pengunjung melihat portofolio (3 proyek: selesai+publik, selesai+tidak publik, berjalan+publik) | Hanya 1 proyek | Berhasil |
| D-09 | Customer menulis artikel | Ditolak RLS | Berhasil |
| D-10 | Customer membaca pesan kontak | Tidak ada data | Berhasil |
| D-11 | Karyawan melihat artikel | Draft dan terbit (2) tampil | Berhasil |
| D-12 | Karyawan menerbitkan artikel baru | `published_at` terisi otomatis | Berhasil |
| D-13 | Slug ganda | Ditolak UNIQUE | Berhasil |
| D-14 | Format slug salah (`Slug Salah!`) | Ditolak CHECK | Berhasil |
| D-15 | Karyawan membaca pesan kontak | Pesan tampil | Berhasil |
| D-16 | Karyawan mengubah status + catatan | 1 baris berubah | Berhasil |
| D-17 | Karyawan menghapus pesan | 0 baris terhapus (RLS) | Berhasil |
| D-18 | Admin menghapus pesan | 1 baris terhapus | Berhasil |

Security advisor Supabase: tidak ada temuan baru dari modul ini.

### 7.2 Pengujian Fungsional Antarmuka (Black Box)
Isi kolom Hasil saat pengujian di browser.

| No | Skenario | Langkah | Hasil yang diharapkan | Hasil |
|---|---|---|---|---|
| C-01 | Beranda tanpa login | Buka `/` | Semua bagian tampil; portofolio/berita kosong menampilkan keterangan | Berhasil |
| C-02 | Portofolio | Admin tandai proyek Selesai tampil, buka `/` | Proyek muncul di Portofolio | Berhasil |
| C-03 | Kirim pesan | Isi formulir Kontak | Pesan sukses, formulir kosong | Berhasil |
| C-04 | Pesan tidak valid | Email salah / pesan < 5 karakter | Pesan galat, data tidak tersimpan | Berhasil |
| C-05 | Menu sesuai role | Login customer | Menu Corporate & Content tidak tampil | Berhasil |
| C-06 | Akses tanpa hak | Customer buka `/app/articles` | "Kamu tidak punya akses ke halaman ini." | Berhasil |
| C-07 | Tambah artikel draft | Staf isi form, status Draft | Muncul di tabel, tidak tampil di Beranda | Berhasil |
| C-08 | Terbitkan artikel | Ubah status ke Terbit | Tanggal terbit terisi, muncul di Berita Beranda | Berhasil |
| C-09 | Detail berita | Klik judul di Beranda | Halaman `/berita/<slug>` tampil | Berhasil |
| C-10 | Judul ganda | Buat artikel dengan judul yang sama | Pesan slug sudah dipakai | Berhasil |
| C-11 | Hapus artikel | Klik Hapus, konfirmasi | Hilang dari tabel dan website | Berhasil |
| C-12 | Proses pesan | Staf ubah status ke Diproses, tambah catatan | Status & catatan tersimpan | Berhasil |
| C-13 | Hapus pesan | Admin klik Hapus | Pesan hilang; tombol tidak ada untuk karyawan | Berhasil |

## 8. Hasil dan Evaluasi Pengembangan

### 8.1 Hasil
| Ruang lingkup | Status |
|---|---|
| Company Profile & Layanan | Selesai (Beranda, Layanan, Kontak) |
| Portofolio | Selesai (data dari proyek selesai yang ditandai admin) |
| CMS Berita | Selesai (tambah, ubah, terbit/draft, hapus, detail berita publik) |
| Formulir Kontak & Pesan Masuk | Selesai (kirim, status, catatan, hapus admin) |
| Hak akses | Selesai (menu/route per role + RLS) |

### 8.2 Evaluasi dan Pengembangan Lanjutan
1. **Anti-spam formulir kontak** — CAPTCHA dan pembatasan kiriman (mis. lewat Edge Function).
2. **Notifikasi email** ke staf saat ada pesan baru.
3. **Editor rich text/Markdown** dan unggah gambar sampul ke Supabase Storage.
4. **CMS layanan dan halaman Tentang Kami** bila isinya sering berubah.
5. **SEO** — meta tag per artikel dan sitemap.
6. **Catatan:** policy `projects_public_portfolio` juga berlaku untuk pengguna login, sehingga partner/customer dapat membaca proyek portofolio (data yang memang sudah publik).
