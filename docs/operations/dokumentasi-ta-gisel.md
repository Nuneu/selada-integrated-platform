# Dokumentasi Tugas Akhir — Modul Business Operations

**Judul (rancangan):** Rancang Bangun Modul Business Operations (Project, Document, Product, dan Order Management) pada Selada Integrated Platform (SIP) Berbasis Web
**PIC:** Gisel
**Proyek:** Selada Integrated Platform (SIP) — PT Selada Indonesia Produktif
**Teknologi:** React.js (Vite), JavaScript, Supabase (PostgreSQL + Row Level Security + Storage + RPC)

> Catatan: judul masih rancangan awal dan perlu disetujui pembimbing.

---

## 1. Latar Belakang dan Identifikasi Masalah

### 1.1 Latar Belakang
PT Selada Indonesia Produktif menjalankan dua kegiatan utama: **mengerjakan proyek IT untuk klien** (website, aplikasi, jaringan, IoT) dan **menjual layanan serta perangkat IT**. Kedua kegiatan ini melibatkan banyak pihak: admin, karyawan yang mengerjakan proyek, mitra/klien yang ingin memantau proyeknya, dan mitra yang memesan produk.

Tanpa sistem terpusat, progres proyek dilaporkan lewat pesan pribadi, dokumen proyek tersebar di berbagai penyimpanan, dan pesanan dicatat manual. Akibatnya klien sulit memantau proyek, dokumen internal berisiko terbuka ke pihak luar, dan perusahaan sulit membuat laporan. Modul Business Operations menjadi inti operasional SIP yang menghubungkan proyek, dokumen, katalog produk, pesanan, dan laporan dalam satu platform.

### 1.2 Identifikasi Masalah
1. Progres proyek belum tercatat secara terstruktur dan belum dapat dipantau klien.
2. Penugasan karyawan dan klien pada proyek belum terdokumentasi.
3. Dokumen proyek belum memiliki pengaturan siapa yang boleh melihat.
4. Katalog layanan dan perangkat belum tersedia secara daring.
5. Pemesanan belum memiliki alur keranjang, checkout, dan pelacakan status.
6. Harga dan stok dapat berubah sehingga data pesanan lama berisiko tidak akurat.
7. Belum ada ringkasan laporan proyek dan penjualan untuk manajemen.

## 2. Tujuan dan Manfaat Pengembangan

### 2.1 Tujuan
1. Membangun manajemen proyek: data proyek, penugasan staf dan klien, riwayat progres.
2. Membangun manajemen dokumen dengan unggah berkas dan tingkat akses.
3. Membangun katalog produk yang dikelola admin.
4. Membangun alur keranjang, checkout, dan pengelolaan status pesanan.
5. Membangun laporan ringkasan proyek dan penjualan yang dapat diekspor.
6. Menegakkan hak akses setiap fitur di level database (RLS).

### 2.2 Manfaat
- **Perusahaan:** proyek, dokumen, dan penjualan terpusat; laporan tersedia kapan saja.
- **Admin/Karyawan:** mencatat progres dan memproses pesanan dari satu dashboard.
- **Mitra (klien proyek):** memantau progres dan dokumen proyeknya tanpa harus bertanya manual.
- **Mitra:** melihat katalog, memesan, dan memantau status pesanan sendiri. Pelanggan tidak dapat melihat katalog (Dokumentasi Alur 7.1).
- **Modul Corporate (Devina):** dapat menampilkan portofolio dari proyek yang ditandai `is_published`.

## 3. Batasan Masalah
1. Autentikasi dan role memakai modul User & Partner (Nuneu): **admin, karyawan, partner, customer**. Klien proyek adalah pengguna ber-role *partner*.
2. Proyek dibuat dan dikelola oleh admin. Karyawan hanya menambah progres pada proyek yang ditugaskan kepadanya.
3. Pembayaran online belum diimplementasikan; tabel `transactions` disiapkan generik untuk pengembangan berikutnya. Pendapatan dihitung dari pesanan berstatus **Selesai**.
4. Berkas dokumen maksimal 10 MB, disimpan di Supabase Storage (bucket privat).
5. Pengaturan akses dokumen per user/role (`document_access`) tersedia di database, tetapi belum ada halaman untuk mengelolanya; antarmuka memakai tiga tingkat visibilitas (internal, dibagikan, privat).
6. Ongkos kirim, diskon, dan pajak tidak dihitung.
7. Laporan berupa ringkasan + produk terlaris, diekspor ke CSV (bukan PDF).
8. Gambar produk berupa URL, belum unggah berkas.
9. Pelanggan (role *customer*) tidak dapat melihat katalog, memesan, maupun membuka halaman Pesanan. Untuk memesan, pelanggan harus mengajukan kemitraan lebih dulu (modul User & Partner).
10. Zona waktu laporan terbatas pada tiga pilihan: Indonesia (Asia/Jakarta), Arab Saudi (Asia/Riyadh), dan Inggris (Europe/London). Tampilan bahasa masih Indonesia.

## 4. Analisis Kebutuhan Sistem

### 4.1 Aktor
| Aktor | Keterangan |
|---|---|
| Admin | Mengelola proyek, penugasan, dokumen, katalog, pesanan, dan laporan. |
| Karyawan | Menambah progres proyek yang ditugaskan, mengunggah dokumen, memproses pesanan, melihat laporan. |
| Partner (Mitra/Klien) | Memantau proyek dan dokumen bersama miliknya; dapat memesan produk. |
| Customer (Pelanggan) | Tidak dapat melihat katalog maupun memesan (Dokumentasi Alur 7.1). Katalog, keranjang, dan checkout hanya untuk Mitra; admin/karyawan dapat melihat katalog. |
| Pengunjung | Belum login; tidak dapat mengakses katalog. Katalog hanya untuk staf dan mitra. |

### 4.2 Kebutuhan Fungsional
| Kode | Kebutuhan | Aktor |
|---|---|---|
| F-01 | Melihat dan mencari daftar proyek | Admin, Karyawan, Partner (hanya proyeknya) |
| F-02 | Membuat proyek (kode unik, nama, status, prioritas, tanggal) | Admin |
| F-03 | Menugaskan/melepas karyawan dan klien pada proyek | Admin |
| F-04 | Menambah progres (persentase, status, catatan, tampil ke klien) | Admin, Karyawan anggota proyek |
| F-05 | Progres terbaru otomatis menjadi progres proyek | Sistem |
| F-06 | Menandai proyek selesai untuk portofolio website | Admin |
| F-07 | Menghapus (mengarsipkan) proyek | Admin |
| F-08 | Mengunggah dokumen dengan tingkat akses | Admin, Karyawan |
| F-09 | Melihat dan mengunduh dokumen sesuai hak akses | Semua aktor proyek |
| F-10 | Menghapus dokumen | Admin, pengunggah |
| F-11 | Menambah, mengubah, mengaktif/nonaktifkan produk | Admin |
| F-12 | Menambah produk ke keranjang, mengubah jumlah, menghapus item | Partner |
| F-13 | Checkout: membuat pesanan dari keranjang dengan data pemesan | Partner |
| F-14 | Menolak checkout bila stok kurang atau produk nonaktif | Sistem |
| F-15 | Melihat pesanan (mitra: miliknya; staf: semua) beserta item dan riwayat status | Semua |
| F-16 | Mengubah status pesanan | Admin, Karyawan |
| F-17 | Membatalkan pesanan sendiri yang masih menunggu; stok dikembalikan | Partner |
| F-18 | Melihat ringkasan laporan per periode dan zona waktu (Indonesia, Arab Saudi, Inggris) serta produk terlaris | Admin, Karyawan |
| F-19 | Mengekspor laporan ke CSV dan menyimpan riwayatnya | Admin, Karyawan |

### 4.3 Kebutuhan Non-Fungsional
| Kode | Kebutuhan |
|---|---|
| NF-01 | Hak akses ditegakkan dengan Row Level Security; menyembunyikan menu hanya pelengkap. |
| NF-02 | Checkout dan perubahan status pesanan bersifat atomik (stok, total, dan log berubah bersama). |
| NF-03 | Harga dan nama produk disalin ke item pesanan (snapshot) agar pesanan lama tidak berubah. |
| NF-04 | Berkas dokumen di bucket privat; unduhan memakai tautan bertanda tangan yang berlaku 60 detik. |
| NF-05 | Validasi data di database (CHECK, UNIQUE, NOT NULL) selain di form. |
| NF-06 | Pesan kesalahan berbahasa Indonesia; tampilan konsisten dengan tema SIP dan responsif. |

## 5. Perancangan Sistem dan UI/UX

### 5.1 Arsitektur
```
Browser (React + Vite)
  ├── useAuth / RequireAuth (modul identity) ── role pengguna
  └── modules/operations
        ├── pages/*.jsx  ── tampilan
        └── api/index.js ──► supabase-js ──► Supabase
                                              ├── PostgreSQL + RLS (15 tabel operations)
                                              ├── RPC: checkout, set_order_status, report_summary, list_people
                                              └── Storage: bucket privat "documents"
```
Operasi sederhana (lihat/tambah/ubah) langsung ke tabel dan disaring RLS. Operasi yang menyentuh banyak tabel sekaligus (checkout, ubah status pesanan) dijalankan sebagai fungsi database (RPC) agar atomik.

### 5.2 Perancangan Database (ERD)
ERD lengkap (Mermaid) dan catatan keputusan: `database/operations/ERD.md`. Skema: `database/operations/01_operations_schema.sql`.

| Kelompok | Tabel |
|---|---|
| Proyek | `projects`, `project_members`, `project_clients`, `project_updates` |
| Dokumen | `documents`, `document_access` |
| Katalog | `product_categories`, `products` |
| Keranjang & pesanan | `carts`, `cart_items`, `orders`, `order_items`, `order_status_logs`, `transactions` |
| Laporan | `reports` |

Semua relasi ke pengguna memakai `uuid` yang merujuk `public.profiles(id)` milik modul User & Partner.

| Keputusan | Alasan |
|---|---|
| `order_items` menyimpan `product_name` & `unit_price` | Harga saat pesan tetap walau produk diedit. |
| `subtotal` kolom *generated* | Tidak mungkin tidak konsisten dengan harga × jumlah. |
| Satu keranjang aktif per user (indeks unik parsial) | Mencegah keranjang ganda. |
| `products.stock` boleh NULL | NULL = layanan (stok tidak dikelola). |
| `project_updates.visible_to_client` | Klien hanya melihat progres yang diizinkan. |
| Trigger `apply_project_update` | Progres/status proyek selalu sama dengan entri progres terbaru. |
| Fungsi `list_people()` | Tabel `profiles` hanya terbaca pemilik/admin; fungsi ini memberi nama (tanpa email/telepon) kepada staf & mitra. Mitra hanya mendapat nama staf dan dirinya sendiri, bukan pelanggan atau mitra lain. |

### 5.3 Matriks Hak Akses (RBAC)
| Fitur / Data | Admin | Karyawan | Partner | Customer |
|---|:-:|:-:|:-:|:-:|
| Ringkasan Operasi | ✓ | ✓ | ✗ | ✗ |
| Lihat proyek | semua | semua | proyek sebagai klien | ✗ |
| Buat/ubah/hapus proyek, penugasan | ✓ | ✗ | ✗ | ✗ |
| Tambah progres | ✓ | proyek yang ditugaskan | ✗ | ✗ |
| Lihat progres | semua | semua | yang ditandai "tampil ke klien" | ✗ |
| Dokumen internal | ✓ | ✓ | ✗ | ✗ |
| Dokumen dibagikan | ✓ | ✓ | proyek sebagai klien | ✗ |
| Dokumen privat | ✓ | hanya miliknya | ✗ | ✗ |
| Unggah dokumen | ✓ | ✓ | ✗ | ✗ |
| Katalog (lihat produk aktif) | ✓ (+nonaktif) | ✓ | ✓ | ✗ |
| Kelola produk | ✓ | ✗ | ✗ | ✗ |
| Keranjang & checkout | ✗ | ✗ | ✓ | ✗ |
| Lihat pesanan | semua | semua | miliknya | ✗ |
| Ubah status pesanan | ✓ | ✓ | batalkan (pending) | ✗ |
| Laporan | ✓ | ✓ | ✗ | ✗ |

Lapis antarmuka: `roles` pada `dashboardNav` dan `RequireAuth` di `modules/operations/routes.jsx`. Lapis database: kebijakan RLS memakai `get_my_role()` dan `is_staff()`; RPC memeriksa role di dalam fungsi.

### 5.4 Alur Utama
**Progres Proyek**
1. Admin membuat proyek, menugaskan karyawan dan menambahkan mitra sebagai klien.
2. Karyawan anggota proyek mengisi Tambah Progres (persentase, status, catatan, centang "Tampilkan ke klien").
3. Trigger memperbarui `projects.progress`/`status`; bila status Selesai, `finished_at` terisi.
4. Mitra membuka proyeknya dan hanya melihat progres yang ditandai untuk klien.
5. Proyek selesai dapat ditampilkan di portofolio website (`is_published`).

**Pemesanan**
1. Mitra membuka Katalog → + Keranjang (keranjang aktif dibuat otomatis).
2. Di Keranjang, mitra mengubah jumlah lalu mengisi data pemesan → Checkout.
3. RPC `checkout` mengunci produk, memeriksa stok & status aktif, membuat `orders` + `order_items` (snapshot harga), mengurangi stok, menghitung total, mencatat log "Pesanan dibuat", dan menutup keranjang. Gagal di satu langkah = semua dibatalkan.
4. Staf mengubah status: Menunggu → Dikonfirmasi → Diproses → Selesai. Setiap perubahan tercatat di `order_status_logs`.
5. Mitra dapat membatalkan pesanan yang masih Menunggu; stok dikembalikan. Pesanan Selesai/Dibatalkan tidak dapat diubah lagi.

**Dokumen**
1. Staf memilih berkas, judul, proyek, dan tingkat akses → berkas diunggah ke bucket `documents` lalu metadata disimpan. Bila penyimpanan metadata gagal, berkas dihapus lagi.
2. Pengguna yang berhak menekan Unduh → dibuat tautan bertanda tangan 60 detik.

### 5.5 Rancangan Halaman (UI/UX)
| Halaman | URL | Isi |
|---|---|---|
| Ringkasan Operasi | `/app/operations` | Kartu statistik, proyek terbaru, pesanan terakhir |
| Proyek | `/app/projects` | Pencarian, tabel proyek (status, progres, tenggat), form Proyek Baru (admin) |
| Detail Proyek | `/app/projects/:id` | Form progres, timeline progres, informasi, staf & klien (admin dapat menugaskan), tombol portofolio & hapus |
| Dokumen | `/app/documents` | Form unggah (staf), tabel dokumen, tombol Unduh/Hapus |
| Katalog Produk | `/app/products` | Kartu produk; tombol + Keranjang (pembeli); form produk, Ubah, Aktif/Nonaktif (admin) |
| Keranjang | `/app/cart` | Tabel item dengan jumlah yang dapat diubah, total, form data pemesan + Checkout |
| Pesanan | `/app/orders` | Filter status, tabel pesanan, detail item & riwayat status, ubah status (staf) / Batalkan (mitra) |
| Laporan | `/app/reports` | Filter periode dan zona waktu, kartu statistik, produk terlaris, Ekspor CSV, riwayat ekspor |

Tampilan memakai komponen bersama SIP (`PageHeader`, `Badge`, `StatCard`, `Progress`, `AsyncState`) dan kelas `theme.css`. Setiap aksi memberi pesan sukses/galat; tindakan yang menghapus atau membatalkan meminta konfirmasi.

> Tempelkan tangkapan layar tiap halaman di sini untuk laporan.

## 6. Implementasi Fitur

### 6.1 Struktur Berkas
| Berkas | Fungsi |
|---|---|
| `frontend/src/modules/operations/api/index.js` | Seluruh query Supabase modul (proyek, dokumen, katalog, keranjang, pesanan, laporan) + helper `fromForm` |
| `frontend/src/modules/operations/routes.jsx` | Route + menu beserta `roles` |
| `frontend/src/modules/operations/pages/OperationsOverview.jsx` | Ringkasan operasi |
| `frontend/src/modules/operations/pages/Projects.jsx` | Daftar & form proyek |
| `frontend/src/modules/operations/pages/ProjectDetail.jsx` | Progres, penugasan, portofolio |
| `frontend/src/modules/operations/pages/Documents.jsx` | Unggah/unduh/hapus dokumen |
| `frontend/src/modules/operations/pages/Products.jsx` | Katalog & kelola produk |
| `frontend/src/modules/operations/pages/Cart.jsx` | Keranjang & checkout |
| `frontend/src/modules/operations/pages/Orders.jsx` | Daftar, detail, dan status pesanan |
| `frontend/src/modules/operations/pages/Reports.jsx` | Laporan & ekspor CSV |
| `database/operations/01_operations_schema.sql` | Tabel, trigger, RLS, RPC, bucket Storage |
| `database/operations/02_seed.sql` | Contoh kategori & produk |
| `database/operations/ERD.md` | ERD + catatan keputusan |

### 6.2 Potongan Kode Penting
**RLS proyek** — klien hanya melihat proyek yang melibatkannya:
```sql
create policy projects_select on public.projects for select to authenticated
  using (public.is_staff() or (deleted_at is null and exists (
    select 1 from public.project_clients c where c.project_id = projects.id and c.client_id = auth.uid())));
```
**Checkout atomik (cuplikan)** — `checkout()`:
```sql
for r in select p.name, p.stock, p.is_active, ci.quantity
           from public.cart_items ci join public.products p on p.id = ci.product_id
          where ci.cart_id = v_cart for update of p loop
  if r.stock is not null and r.stock < r.quantity then
    raise exception 'Stok "%" tidak cukup (sisa %).', r.name, r.stock;
  end if;
end loop;
insert into public.order_items (order_id, product_id, product_name, unit_price, quantity)
select v_order, p.id, p.name, p.price, ci.quantity ...;   -- snapshot harga
```
**Pemanggilan dari frontend** — `api/index.js`:
```js
checkout: ({ name, phone, address, note }) =>
  must(supabase.rpc('checkout', { p_name: name, p_phone: phone, p_address: address, p_note: note })),
```
**Unggah dokumen tanpa berkas yatim**:
```js
await must(supabase.storage.from('documents').upload(path, file));
const { error } = await supabase.from('documents').insert({ ... file_path: path });
if (error) { await supabase.storage.from('documents').remove([path]); throw new Error(error.message); }
```

### 6.3 Panduan untuk Modul Lain
- **Portofolio (Devina):** proyek publik (`is_published = true` dan `status = 'completed'`) dibaca website lewat policy `projects_public_portfolio` yang dibuat modul Corporate (`database/corporate/01_corporate_schema.sql`).
- **Katalog:** hanya terbaca pengguna login dengan role admin, karyawan, atau partner. Website publik tidak dapat membaca tabel `products` (policy `products_select`).

### 6.4 Menjalankan
1. Pastikan skema identity sudah ada, lalu jalankan `database/operations/01_operations_schema.sql` dan `02_seed.sql` di SQL Editor Supabase (sudah diterapkan di proyek Supabase tim).
2. `cd frontend && npm install && npm run dev`.
3. Siapkan akun uji: daftar 4 akun lewat `/register`, lalu di SQL Editor ubah role-nya:
   `update public.profiles set role = 'karyawan' where email = '<email>';` (begitu juga `admin`, `partner`).

## 7. Pengujian Sistem

### 7.1 Pengujian Database (sudah dijalankan)
Diuji langsung di database Supabase dalam satu transaksi yang dibatalkan (data uji tidak tersimpan), dengan 4 akun uji (admin, karyawan, partner, customer) dan simulasi token JWT tiap role. Skenario D-01 sampai D-09 dan D-21 berhasil. Setelah aturan akses berubah (pelanggan tidak dapat memesan), skenario D-10 sampai D-20 diubah memakai akun partner dan perlu dijalankan ulang; skenario D-22 sampai D-24 ditambahkan. Skenario D-25 ditambahkan setelah perbaikan `list_people()` (temuan audit no. 1) dan sudah dijalankan.

| No | Skenario | Hasil yang diharapkan | Hasil |
|---|---|---|---|
| D-01 | Admin memanggil `list_people()` | Nama semua pengguna aktif tampil | Berhasil |
| D-02 | Karyawan menambah progres proyek yang bukan tugasnya | Ditolak RLS | Berhasil |
| D-03 | Karyawan membuat proyek | Ditolak RLS | Berhasil |
| D-04 | Partner melihat daftar proyek | Hanya 1 proyek (sebagai klien) dari 2 | Berhasil |
| D-05 | Partner melihat progres | Hanya progres "tampil ke klien" (1 dari 2) | Berhasil |
| D-06 | Partner melihat dokumen | Hanya dokumen *shared* (1 dari 2) | Berhasil |
| D-07 | Customer melihat proyek | Tidak ada data | Berhasil |
| D-08 | Customer memanggil `list_people()` | Tidak ada data | Berhasil |
| D-09 | Customer memanggil `report_summary()` | Ditolak "Hanya admin/karyawan." | Berhasil |
| D-10 | Partner checkout keranjang kosong | Ditolak "Keranjang kosong." |  |
| D-11 | Partner checkout melebihi stok (30 router, stok 25) | Ditolak "Stok ... tidak cukup" |  |
| D-12 | Partner checkout 2 router + 1 paket website | Total Rp4.400.000 |  |
| D-13 | Stok setelah checkout | Router 25 → 23; layanan tidak berubah |  |
| D-14 | Keranjang setelah checkout | Status `checked_out` |  |
| D-15 | Partner menandai pesanannya Selesai | Ditolak |  |
| D-16 | Karyawan melihat pesanan | Semua pesanan tampil |  |
| D-17 | Laporan hari ini setelah pesanan Selesai | Pendapatan Rp4.400.000, 1 pesanan |  |
| D-18 | Mengubah pesanan yang sudah Selesai | Ditolak "Pesanan sudah final." |  |
| D-19 | Riwayat status pesanan | 3 log (Menunggu, Diproses, Selesai) |  |
| D-20 | Partner membatalkan pesanan Menunggu | Status Dibatalkan, stok kembali |  |
| D-21 | Progres proyek setelah 2 entri progres | `projects.progress` = 50 (entri terbaru) | Berhasil |
| D-22 | Customer melakukan checkout | Ditolak "Pelanggan tidak dapat memesan produk." |  |
| D-23 | Customer membaca tabel `products` | Tidak ada data |  |
| D-24 | Staf memanggil `report_summary` dengan zona waktu tidak didukung | Ditolak "Zona waktu tidak didukung." |  |
| D-25 | Partner memanggil `list_people()` | Hanya nama admin, karyawan, dan dirinya sendiri; pelanggan dan mitra lain tidak tampil | Berhasil |

Security advisor Supabase: tidak ada temuan level ERROR. Peringatan "SECURITY DEFINER dapat dipanggil pengguna login" untuk `checkout`, `set_order_status`, dan `list_people` disengaja; setiap fungsi memeriksa role/pemilik di dalamnya.

### 7.2 Pengujian Fungsional Antarmuka (Black Box)
Isi kolom Hasil saat pengujian di browser.

| No | Skenario | Langkah | Hasil yang diharapkan | Hasil |
|---|---|---|---|---|
| O-01 | Menu sesuai role | Login tiap role | Customer tidak melihat Proyek/Dokumen/Laporan/Katalog/Keranjang/Pesanan; admin tidak melihat Keranjang | Berhasil |
| O-02 | Akses halaman tanpa hak | Customer buka `/app/reports` | "Kamu tidak punya akses ke halaman ini." | Berhasil |
| O-03 | Buat proyek | Admin isi form Proyek Baru | Pindah ke detail proyek | Berhasil |
| O-04 | Kode proyek ganda | Pakai kode yang sudah ada | "Kode proyek sudah dipakai." | Berhasil |
| O-05 | Tugaskan staf & klien | Admin pilih karyawan dan mitra | Nama muncul di kartu Staf/Klien | Berhasil |
| O-06 | Tambah progres | Karyawan anggota isi progres 40% | Timeline bertambah, progres proyek 40% | Berhasil |
| O-07 | Progres untuk klien | Mitra buka proyek | Hanya progres bertanda "tampil ke klien" | Berhasil |
| O-08 | Tampilkan di portofolio | Admin, proyek Selesai | Tombol berubah "Sembunyikan dari portofolio" | Berhasil |
| O-09 | Unggah dokumen | Staf unggah PDF < 10 MB | Dokumen muncul di tabel | Berhasil |
| O-10 | Berkas > 10 MB | Pilih berkas besar | "Ukuran berkas maksimal 10 MB." | Berhasil |
| O-11 | Unduh dokumen | Klik Unduh | Berkas terunduh | Berhasil |
| O-12 | Akses dokumen mitra | Mitra buka Dokumen | Hanya dokumen *Dibagikan* proyeknya | Berhasil |
| O-13 | Tambah/ubah produk | Admin isi form | Kartu produk baru/berubah | Berhasil |
| O-14 | Nonaktifkan produk | Admin klik Nonaktifkan | Produk hilang dari katalog mitra | Berhasil |
| O-15 | Tambah ke keranjang | Mitra klik + Keranjang 2x | Jumlah di keranjang 2 | Berhasil |
| O-16 | Ubah jumlah & hapus item | Ubah angka / klik Hapus | Subtotal & total berubah | Berhasil |
| O-17 | Checkout | Isi data pemesan, Checkout | Pesan "Pesanan ORD-… dibuat", keranjang kosong | Berhasil |
| O-18 | Checkout melebihi stok | Jumlah > stok | Pesan stok tidak cukup, pesanan tidak dibuat | Berhasil |
| O-19 | Harga snapshot | Admin ubah harga setelah pesanan | Detail pesanan lama tetap harga lama | Berhasil |
| O-20 | Ubah status | Staf ubah ke Diproses lalu Selesai | Badge berubah, riwayat status bertambah | Berhasil |
| O-21 | Batalkan pesanan | Mitra klik Batalkan (Menunggu) | Status Dibatalkan, stok kembali | Berhasil |
| O-22 | Laporan per periode | Pilih tanggal | Angka pesanan/pendapatan menyesuaikan | Berhasil |
| O-23 | Ekspor CSV | Klik Ekspor CSV | File CSV terunduh (memuat baris zona waktu), muncul di Riwayat Ekspor | Berhasil |
| O-24 | Zona waktu laporan | Admin pilih Indonesia, Arab Saudi, lalu Inggris | Angka laporan tampil tanpa galat untuk tiap zona |  |
| O-25 | Customer buka Pesanan | Customer buka `/app/orders` | "Kamu tidak punya akses ke halaman ini." |  |

## 8. Hasil dan Evaluasi Pengembangan

### 8.1 Hasil
| Ruang lingkup | Status |
|---|---|
| Project Management | Selesai (CRUD proyek, penugasan staf/klien, riwayat progres, portofolio) |
| Document Management | Selesai (unggah ke Storage, tiga tingkat akses, unduh aman, hapus) |
| Product Catalog | Selesai (lihat, tambah, ubah, aktif/nonaktif) |
| Cart & Order | Selesai (keranjang, checkout atomik, status pesanan, pembatalan, riwayat status) |
| Reports | Selesai (ringkasan per periode dengan pilihan zona waktu, produk terlaris, ekspor CSV, riwayat) |
| Hak akses | Selesai (menu/route per role + RLS + pemeriksaan di RPC) |

### 8.2 Evaluasi dan Pengembangan Lanjutan
1. **Pembayaran online** — integrasi payment gateway dan pengisian tabel `transactions`.
2. **Halaman pengaturan akses dokumen** — mengelola `document_access` per user/role dari antarmuka.
3. **Unggah gambar produk** — memakai Supabase Storage, menggantikan URL manual.
4. **Notifikasi** — email/WhatsApp ke mitra saat status pesanan berubah.
5. **Laporan PDF dan grafik** — tren penjualan bulanan.
6. **Dukungan tiga bahasa dan zona waktu lengkap** — terjemahan antarmuka (Indonesia, Arab, Inggris) dan penyesuaian format tanggal/mata uang per wilayah.
