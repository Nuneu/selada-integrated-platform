# Dokumentasi Tugas Akhir — Modul User & Partner Management

**Judul (rancangan):** Rancang Bangun Modul User dan Partner Management pada Selada Integrated Platform (SIP) Berbasis Web
**PIC:** Nuneu
**Proyek:** Selada Integrated Platform (SIP) — PT Selada Indonesia Produktif
**Teknologi:** React.js (Vite), JavaScript, Supabase (Auth + PostgreSQL + Row Level Security)

> Catatan: judul masih rancangan awal dan perlu disetujui pembimbing.

---

## 1. Latar Belakang dan Identifikasi Masalah

### 1.1 Latar Belakang
SIP menggabungkan Company Profile, User Portal, Project Management, dan E-Commerce dalam satu platform. Semua modul tersebut membutuhkan cara yang sama untuk mengetahui **siapa pengguna yang sedang mengakses** dan **apa saja yang boleh ia lakukan**. Modul User & Partner Management menjadi fondasi bersama: tanpa autentikasi dan pembagian hak akses, data proyek, pesanan, dan mitra perusahaan bisa dilihat atau diubah oleh pihak yang tidak berwenang.

Selain pengguna internal (admin dan karyawan) dan pelanggan, PT Selada Indonesia Produktif juga bekerja sama dengan mitra (partner). Data mitra dan proses pengajuan kemitraan perlu dikelola secara terstruktur, bukan lewat catatan terpisah.

### 1.2 Identifikasi Masalah
1. Belum ada mekanisme login sehingga dashboard bisa dibuka siapa saja.
2. Belum ada pengelolaan data pengguna (role, status aktif).
3. Belum ada pembatasan hak akses berdasarkan peran pengguna.
4. Data mitra dan pengajuan kemitraan belum tercatat dalam sistem.
5. Pengguna belum dapat mengelola profil dan kata sandinya sendiri.

## 2. Tujuan dan Manfaat Pengembangan

### 2.1 Tujuan
1. Membangun fitur autentikasi (daftar, masuk, keluar) yang aman.
2. Membangun pengelolaan data pengguna oleh admin (ubah role, aktif/nonaktif).
3. Membangun pengelolaan data mitra dan alur pengajuan kemitraan.
4. Membangun halaman profil pengguna (ubah data diri dan kata sandi).
5. Menerapkan Role-Based Access Control (RBAC) di antarmuka dan di database.
6. Menyediakan dashboard yang menyesuaikan hak akses pengguna.

### 2.2 Manfaat
- **Perusahaan:** akses ke data internal terkendali; data mitra terpusat.
- **Admin:** dapat mengatur pengguna dan meninjau pengajuan mitra dari satu tempat.
- **Pengguna:** dapat mendaftar, masuk, dan mengelola profil secara mandiri.
- **Tim pengembang:** modul lain (Corporate, Operations) cukup memakai `useAuth()` dan `RequireAuth` untuk mengetahui pengguna dan membatasi akses.

## 3. Batasan Masalah
1. Autentikasi memakai email dan kata sandi melalui Supabase Auth (tanpa login Google/OTP).
2. Terdapat empat role tetap: **admin, karyawan, partner (mitra), customer (pelanggan)**. Satu pengguna memiliki satu role.
3. Akun baru dibuat lewat halaman Daftar (role awal selalu *customer*) atau oleh admin dari halaman Pengguna (role dipilih admin). Pembuatan akun oleh admin berjalan di Supabase Edge Function `admin-create-user`, karena membutuhkan *secret key* yang tidak boleh berada di frontend.
4. Admin pertama ditetapkan manual melalui SQL di Supabase.
5. Penghapusan pengguna diganti dengan menonaktifkan akun (data tetap tersimpan).
6. Unggah foto profil (`avatar_url`) belum diimplementasikan.
7. Hak akses halaman modul lain (Operations, Corporate) ditentukan oleh pemilik modul masing-masing dengan mekanisme `roles` yang disediakan modul ini.

## 4. Analisis Kebutuhan Sistem

### 4.1 Aktor
| Aktor | Keterangan |
|---|---|
| Pengunjung | Belum login; dapat mendaftar dan masuk. |
| Customer (Pelanggan) | Pengguna umum; dapat mengajukan diri menjadi mitra. |
| Partner (Mitra) | Customer yang pengajuannya disetujui; dapat melihat data mitranya. |
| Karyawan | Staf internal perusahaan. |
| Admin | Mengelola pengguna, role, mitra, dan pengajuan kemitraan. |

### 4.2 Kebutuhan Fungsional
| Kode | Kebutuhan | Aktor |
|---|---|---|
| F-01 | Mendaftar akun dengan nama, email, kata sandi | Pengunjung |
| F-02 | Masuk dengan email dan kata sandi | Semua |
| F-03 | Menolak login untuk akun nonaktif | Sistem |
| F-04 | Keluar (logout) dengan konfirmasi | Semua pengguna login |
| F-05 | Halaman dashboard hanya bisa dibuka setelah login | Sistem |
| F-06 | Melihat, mencari, mengubah role, dan mengaktif/nonaktifkan pengguna (ubah role dan nonaktifkan dengan konfirmasi) | Admin |
| F-07 | Menambah, mengubah, mengaktif/nonaktifkan data mitra (nonaktifkan dengan konfirmasi) | Admin |
| F-08 | Mengajukan kemitraan dan melihat status pengajuan | Customer |
| F-09 | Menyetujui/menolak pengajuan dengan konfirmasi; bila disetujui role berubah menjadi partner dan data mitra dibuat | Admin |
| F-10 | Melihat data perusahaan mitra miliknya | Partner |
| F-11 | Mengubah nama dan telepon; mengganti kata sandi dengan memasukkan kata sandi lama | Semua pengguna login |
| F-12 | Menu dan pintasan dashboard tampil sesuai role | Sistem |
| F-13 | Membuat akun baru (nama, email, kata sandi awal, role); akun langsung aktif tanpa konfirmasi email | Admin |
| F-14 | Mereset kata sandi pengguna lain | Admin |

### 4.3 Kebutuhan Non-Fungsional
| Kode | Kebutuhan |
|---|---|
| NF-01 | Hak akses ditegakkan di database (Row Level Security), bukan hanya disembunyikan di tampilan. |
| NF-02 | Pengguna non-admin tidak bisa menaikkan role atau mengaktifkan akunnya sendiri. |
| NF-03 | Kata sandi disimpan ter-hash oleh Supabase Auth; aplikasi tidak menyimpan kata sandi. |
| NF-04 | Persetujuan pengajuan bersifat atomik (semua perubahan berhasil atau tidak sama sekali). |
| NF-05 | Tampilan konsisten dengan identitas visual SIP dan responsif. |
| NF-06 | Pesan kesalahan berbahasa Indonesia dan mudah dipahami. |
| NF-07 | Kata sandi minimal 8 karakter serta memuat huruf besar, huruf kecil, dan angka; aturan ini diperiksa oleh Supabase Auth. |

## 5. Perancangan Sistem dan UI/UX

### 5.1 Arsitektur
```
Browser (React + Vite)
  ├── AuthProvider (modules/identity/auth.jsx) ── sesi + profil + role
  ├── RequireAuth  ── penjaga route (login, akun aktif, role)
  └── halaman modul ──► supabase-js ──► Supabase
                                          ├── Auth (auth.users, sesi JWT)
                                          ├── PostgreSQL + RLS (profiles, partners, partner_applications)
                                          └── Edge Function admin-create-user (secret key)
```
Frontend berbicara langsung dengan Supabase memakai *anon key*. Keamanan tidak bergantung pada frontend: setiap query dicek oleh kebijakan RLS memakai identitas dari token JWT pengguna. Operasi yang butuh hak lebih tinggi, yaitu admin membuat akun dan mereset kata sandi, dijalankan di Edge Function (server Supabase) yang memegang *secret key*.

### 5.2 Perancangan Database (ERD)
```mermaid
erDiagram
    AUTH_USERS ||--|| PROFILES : "1:1 (trigger handle_new_user)"
    PROFILES ||--o| PARTNERS : "akun mitra"
    PROFILES ||--o{ PARTNER_APPLICATIONS : "mengajukan"
    PROFILES ||--o{ PARTNER_APPLICATIONS : "meninjau (reviewed_by)"

    PROFILES {
        uuid id PK "= auth.users.id"
        text full_name
        text email
        text phone
        text avatar_url
        enum role "admin|karyawan|partner|customer"
        bool is_active
        timestamptz created_at
        timestamptz updated_at
    }
    PARTNERS {
        uuid id PK
        uuid profile_id FK "UNIQUE, boleh NULL"
        text company_name
        text contact_person
        text contact_phone
        text contact_email
        text address
        bool is_active
    }
    PARTNER_APPLICATIONS {
        uuid id PK
        uuid applicant_id FK
        text company_name
        text contact_person
        text contact_phone
        text contact_email
        text message
        enum status "pending|approved|rejected"
        uuid reviewed_by FK "NULL bila akun peninjau dihapus"
        timestamptz reviewed_at
    }
```
Skema lengkap: `database/identity/01_identity_schema.sql`.

| Keputusan | Alasan |
|---|---|
| Memakai Supabase Auth, profil di tabel terpisah | Kata sandi, sesi, dan konfirmasi email ditangani layanan yang teruji; tabel `profiles` menyimpan data bisnis (role, telepon). |
| Profil dibuat otomatis oleh trigger | Setiap akun pasti punya profil, tanpa bergantung pada frontend. |
| `partners.profile_id` boleh NULL | Admin bisa mencatat mitra yang belum punya akun login. |
| Akun dinonaktifkan, bukan dihapus | Riwayat data (pengajuan, pesanan) tetap utuh. |
| Indeks unik pengajuan `pending` per user | Mencegah pengajuan ganda. |
| Fungsi `review_partner_application` | Status pengajuan, data mitra, dan role berubah dalam satu transaksi. |
| Fungsi tersebut menolak menyetujui bila role pemohon bukan customer/partner | Pengajuan lama tidak menimpa role pengguna yang sudah dijadikan karyawan atau admin. |
| Trigger `profiles_sync_partner` | `partners.is_active` mengikuti role akun saat role berubah dari/ke partner, sehingga data mitra tidak tetap aktif setelah akunnya bukan mitra lagi. Tombol Nonaktifkan di halaman Mitra memakai trigger ini: role akun diubah ke `customer`, karena hak akses dibaca dari role akun, bukan dari `partners.is_active`. |
| Kebijakan insert `partner_applications` hanya menerima status `pending` tanpa data peninjau | Customer tidak bisa membuat pengajuan yang langsung berstatus disetujui lewat API. |

### 5.3 Matriks Hak Akses (RBAC)
| Fitur / Data | Admin | Karyawan | Partner | Customer |
|---|:-:|:-:|:-:|:-:|
| Dashboard Ringkasan | ✓ (+statistik) | ✓ | ✓ | ✓ |
| Profil sendiri (lihat/ubah nama, telepon, sandi) | ✓ | ✓ | ✓ | ✓ |
| Ubah role/status/email sendiri | ✓* | ✗ | ✗ | ✗ |
| Halaman Pengguna (semua profil) | ✓ | ✗ | ✗ | ✗ |
| Membuat akun baru dengan role tertentu | ✓ | ✗ | ✗ | ✗ |
| Halaman Mitra (kelola mitra & pengajuan) | ✓ | ✗ | ✗ | ✗ |
| Halaman Kemitraan | ✗ | ✗ | ✓ (lihat data mitra) | ✓ (ajukan) |
| Data mitra milik sendiri | ✓ | ✗ | ✓ | ✗ |

\* Di antarmuka, admin tidak bisa mengubah role/status akunnya sendiri agar tidak terkunci dari sistem.

Penegakan dilakukan di dua lapis:
1. **Antarmuka:** `RequireAuth roles={[...]}` pada route dan properti `roles` pada item menu (`DashboardLayout` menyembunyikan menu yang tidak berhak).
2. **Database:** kebijakan RLS memakai fungsi `get_my_role()`; trigger `protect_profile_columns` mengembalikan kolom `role`, `is_active`, `email` ke nilai lama bila pengubahnya bukan admin.

### 5.4 Alur Utama
**Login**
1. Pengguna mengisi email dan kata sandi → `supabase.auth.signInWithPassword`.
2. Bila gagal: tampil "Email atau kata sandi salah."
3. Bila berhasil, profil dicek; jika `is_active = false` sesi langsung dikeluarkan dan tampil "Akun dinonaktifkan".
4. Bila profil gagal dimuat karena gangguan jaringan atau server, tampil "Gagal memuat profil" (bukan pesan akun nonaktif); di dashboard tersedia tombol Coba lagi.
5. Diarahkan ke halaman yang tadi dituju (atau `/app`).

**Logout**
1. Pengguna menekan Keluar, lalu Ya, keluar pada dialog konfirmasi.
2. Sesi dihapus dan pengguna diarahkan ke `/login`. Halaman terakhir tidak diingat, sehingga pengguna berikutnya di browser yang sama masuk ke `/app`. Bila sesi berakhir sendiri, halaman terakhir tetap diingat.

**Pengajuan Kemitraan**
1. Customer mengisi form di halaman Kemitraan → baris `partner_applications` berstatus `pending`.
2. Admin membuka halaman Mitra → Setujui / Tolak, lalu OK pada konfirmasi.
3. Setujui: status `approved`, baris `partners` dibuat, role customer berubah menjadi `partner`. Tolak: status `rejected`.
4. Pengguna melihat status di halaman Kemitraan. Bila pengiriman gagal, isian form tetap ada.

**Menghubungkan Akun Mitra ke Perusahaan**
1. Dipakai bila akun menjadi partner tanpa lewat pengajuan (dibuat admin atau role-nya diubah admin). Sebelum dihubungkan, halaman Kemitraan akun itu menampilkan "Data perusahaan belum dihubungkan ke akun kamu."
2. Admin membuka halaman Mitra → + Mitra Baru atau Ubah, lalu memilih akun pada Akun login. Pilihan hanya berisi akun partner yang belum terhubung ke perusahaan lain.
3. Saat akun baru dihubungkan, status mitra ikut menjadi Aktif, karena akun partner itu sudah punya akses.
4. Saat akun dilepas atau diganti, role akun lama kembali menjadi customer sehingga aksesnya ikut dicabut. Bila akun mitra dinonaktifkan, Daftar Mitra menampilkan "Akun login nonaktif".

**Admin Membuat Akun**
1. Admin membuka halaman Pengguna → + Pengguna Baru, mengisi nama, email, kata sandi awal, dan role.
2. Frontend memanggil `supabase.functions.invoke('admin-create-user')`; token JWT admin ikut terkirim.
3. Edge Function memeriksa token dan memastikan pemanggil adalah admin aktif; bila bukan, ditolak (403).
4. `auth.admin.createUser` membuat akun dengan email langsung terkonfirmasi; trigger `handle_new_user` membuat profil, lalu role diganti sesuai pilihan admin. Bila penggantian role gagal, akun dihapus lagi agar tidak tersisa akun dengan role yang salah.
5. Admin menyerahkan email dan kata sandi awal ke pengguna; pengguna bisa menggantinya di halaman Profil.

**Admin Mereset Kata Sandi**
1. Admin menekan Reset Sandi pada baris pengguna, lalu mengisi kata sandi baru. Baris akun sendiri tidak punya tombol ini; sandi sendiri diganti lewat halaman Profil.
2. Frontend memanggil Edge Function yang sama, `admin-create-user`, dengan body `{ id, password }`. Pemeriksaan admin sama dengan saat membuat akun, dan reset untuk akun sendiri ditolak (400).
3. `auth.admin.updateUserById` mengganti sandi, dan Supabase Auth mengeluarkan akun itu dari semua sesi.
4. Admin menyerahkan sandi baru ke pengguna.

**Mengganti Kata Sandi Sendiri**
1. Pengguna mengisi kata sandi lama dan kata sandi baru di halaman Profil → `supabase.auth.updateUser({ password, current_password })`.
2. Kata sandi lama diperiksa oleh Supabase Auth, bukan frontend. Pemeriksaan ini hanya berjalan bila pengaturan *Require current password* menyala (lihat 6.4).

### 5.5 Rancangan Halaman (UI/UX)
| Halaman | URL | Isi |
|---|---|---|
| Masuk | `/login` | Form email + kata sandi, tautan Daftar, pesan galat |
| Daftar | `/register` | Nama, email, kata sandi + konfirmasi |
| Ringkasan | `/app` | Sapaan + role; statistik (admin); pintasan sesuai role |
| Pengguna | `/app/users` | Tabel pengguna, pencarian, pilihan role, tombol status, reset sandi |
| Mitra | `/app/partners` | Pengajuan menunggu, daftar mitra (tambah/ubah/nonaktif), riwayat pengajuan |
| Kemitraan | `/app/partnership` | Form pengajuan (customer) / data mitra (partner) + riwayat |
| Profil | `/app/profile` | Data akun + ganti kata sandi |

Topbar dashboard menampilkan nama, role, avatar inisial, dan tombol Keluar. Tampilan memakai komponen dan warna bersama SIP (`theme.css`, biru `#3b82f6`, kuning `#facc15`).

> Tempelkan tangkapan layar tiap halaman di sini untuk laporan.

## 6. Implementasi Fitur

### 6.1 Struktur Berkas
| Berkas | Fungsi |
|---|---|
| `frontend/src/app/lib/supabase.js` | Klien Supabase bersama + helper `must()` |
| `frontend/src/app/hooks/useBusy.js` | Kunci aksi selama diproses, mencegah data terkirim dua kali karena klik ganda |
| `frontend/src/modules/identity/auth.jsx` | `AuthProvider`, `useAuth`, `RequireAuth`, `LogoutButton`, daftar `ROLE`, `pesanError` (terjemahan galat), `WAJIB` (isian wajib, menolak spasi saja) |
| `frontend/src/modules/identity/routes.jsx` | Route + menu modul beserta `roles` |
| `frontend/src/modules/identity/pages/Login.jsx` | Halaman masuk |
| `frontend/src/modules/identity/pages/Register.jsx` | Halaman daftar |
| `frontend/src/modules/identity/pages/Overview.jsx` | Dashboard per role |
| `frontend/src/modules/identity/pages/Users.jsx` | Manajemen pengguna |
| `frontend/src/modules/identity/pages/Partners.jsx` | Manajemen mitra & pengajuan |
| `frontend/src/modules/identity/pages/Partnership.jsx` | Pengajuan/data kemitraan pengguna |
| `frontend/src/modules/identity/pages/Profile.jsx` | Profil & ganti kata sandi |
| `frontend/src/app/App.jsx` | `/app` dibungkus `AuthProvider` + `RequireAuth` |
| `frontend/src/app/components/DashboardLayout.jsx` | Menu difilter per role, info pengguna, tombol Keluar |
| `database/identity/01_identity_schema.sql` | Skema, fungsi, trigger, dan RLS |
| `supabase/functions/admin-create-user/index.ts` | Edge Function: admin membuat akun (cek admin, `auth.admin.createUser`, set role) atau mereset sandi (`auth.admin.updateUserById`) |

### 6.2 Potongan Kode Penting
**Penjaga route (RBAC antarmuka)** — `auth.jsx`
```jsx
export function RequireAuth({ roles, children }) {
  const { loading, session, profile, profileError, loggedOut } = useAuth();
  const location = useLocation();
  if (loading) return <div className="card state">Memuat…</div>;
  if (!session) return <Navigate to="/login" replace state={loggedOut ? null : { from: location.pathname }} />;
  if (profileError) return /* pesan gagal memuat + tombol Coba lagi */;
  if (!profile?.is_active) return /* pesan akun nonaktif */;
  if (roles && !roles.includes(profile.role)) return /* pesan tidak punya akses */;
  return children;
}
```
**Pemakaian di route** — `routes.jsx`
```jsx
{ path: 'users', element: <RequireAuth roles={['admin']}><Users /></RequireAuth> },
```
**RLS (RBAC database)**
```sql
create policy profiles_select on public.profiles for select
  using (id = auth.uid() or public.get_my_role() = 'admin');
```
**Persetujuan atomik** — dipanggil dari frontend:
```js
await supabase.rpc('review_partner_application', { p_id: a.id, p_approve: true });
```
**Status mitra mengikuti role** — trigger database
```sql
create trigger profiles_sync_partner
  after update of role on public.profiles for each row
  when (old.role is distinct from new.role and 'partner' in (old.role, new.role))
  execute function public.sync_partner_status();
```
**Pencegah klik ganda** — `useBusy.js`, dipakai di Pengguna, Mitra, Kemitraan, dan Profil
```jsx
const [busy, lock] = useBusy();
const submit = lock(async (e) => { /* kirim data */ });
<button type="submit" disabled={busy}>Simpan</button>
```

### 6.3 Panduan untuk Modul Lain
- Data pengguna: `const { profile, role } = useAuth();` (import dari `@/modules/identity/auth.jsx`).
- Batasi menu: tambahkan `roles: ['admin', 'karyawan']` pada item `dashboardNav`.
- Batasi halaman: bungkus elemen route dengan `<RequireAuth roles={[...]}>`.
- Relasi tabel ke pengguna: `references public.profiles(id)` (tipe `uuid`).

### 6.4 Menjalankan
1. `frontend/.env` berisi `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY`.
2. `cd frontend && npm install && npm run dev` → buka `http://localhost:5173/register`.
3. Jadikan akun pertama admin lewat SQL Editor Supabase:
   `update public.profiles set role = 'admin' where email = '<email>';`
4. Bila konfirmasi email aktif di Supabase (Authentication → Providers → Email), konfirmasi dulu email sebelum login.
5. Deploy Edge Function (ulangi setiap kali berkasnya berubah): Supabase Dashboard → Edge Functions → Deploy a new function → Via Editor, beri nama `admin-create-user`, tempel isi `supabase/functions/admin-create-user/index.ts`, lalu Deploy. Biarkan *Verify JWT* menyala. `SUPABASE_URL` dan `SUPABASE_SECRET_KEYS` sudah tersedia otomatis; pastikan ada secret key bernama `default` di Settings → API Keys. Alternatif lewat CLI: `npx supabase functions deploy admin-create-user --project-ref <project-ref>`.
6. Supabase Dashboard → Authentication → Sign In / Providers → Email: isi *Minimum password length* dengan 8, pilih *Lowercase, uppercase letters and digits* pada *Password Requirements*, dan nyalakan *Require current password*. Tanpa ini, batas 8 karakter hanya ada di formulir, sandi tanpa huruf besar atau angka tetap diterima, dan kata sandi lama di halaman Profil tidak diperiksa.

## 7. Pengujian Sistem

### 7.1 Pengujian Database (sudah dijalankan)
Diuji langsung di database Supabase. Skenario yang mengubah data dijalankan dalam transaksi yang dibatalkan (rollback), kecuali D-13 dan D-14 yang role dan status datanya dikembalikan manual ke nilai semula. Token JWT customer, partner, dan admin disimulasikan.

| No | Skenario | Hasil yang diharapkan | Hasil |
|---|---|---|---|
| D-01 | Akun baru dibuat di `auth.users` | Baris `profiles` otomatis dibuat, role `customer` | Berhasil |
| D-02 | Customer mengirim pengajuan kemitraan | Baris `partner_applications` status `pending` | Berhasil |
| D-03 | Customer mengubah role dirinya menjadi `admin` | Diabaikan; role tetap `customer` | Berhasil |
| D-04 | Customer memanggil `review_partner_application` | Ditolak: "Hanya admin yang boleh meninjau pengajuan" | Berhasil |
| D-05 | Admin menyetujui pengajuan | Role menjadi `partner`, 1 baris `partners` dibuat | Berhasil |
| D-06 | Security advisor Supabase setelah perbaikan | Fungsi trigger tidak bisa dipanggil lewat API; tidak ada akses anonim | Berhasil (sisa 2 peringatan disengaja: `get_my_role` hanya mengembalikan role sendiri, `review_partner_application` memeriksa admin di dalam fungsi) |
| D-07 | Customer mengirim pengajuan dengan status `approved` atau mengisi data peninjau | Ditolak kebijakan RLS | Berhasil |
| D-08 | Akun admin yang pernah meninjau pengajuan dihapus | Pengajuan tetap ada, `reviewed_by` menjadi NULL | Berhasil |
| D-09 | Admin menyetujui pengajuan milik pengguna yang sudah menjadi karyawan/admin | Ditolak: "Role pemohon sudah bukan pelanggan. Tolak pengajuan ini."; role tidak berubah | Berhasil |
| D-10 | Role akun mitra diubah menjadi bukan partner, lalu dikembalikan | `partners.is_active` menjadi false, lalu true lagi | Berhasil |
| D-11 | Hak eksekusi `sync_partner_status` untuk `anon` dan `authenticated` | Tidak ada, sehingga tidak bisa dipanggil lewat API | Berhasil |
| D-12 | Akun mitra dinonaktifkan admin, lalu memakai token lamanya untuk membaca data mitra, membaca pengajuan, dan mengubah profil | `get_my_role()` kosong; baris `partners` dan `partner_applications` tidak terlihat; ubah profil tidak mengenai baris apa pun; baris profil sendiri tetap terbaca (untuk pesan "Akun dinonaktifkan") | Berhasil |
| D-13 | Admin menekan Nonaktifkan pada mitra yang punya akun, lalu Aktifkan lagi (query sama dengan frontend) | Role akun menjadi `customer` dan `partners.is_active` false; mitra tidak lagi melihat proyek, dokumen, progres, dan produk. Setelah diaktifkan, role kembali `partner` dan semua akses kembali | Berhasil |
| D-14 | Tombol Aktifkan/Nonaktifkan pada mitra yang role akunnya tidak sesuai (mis. sudah diubah jadi karyawan) | Tidak ada baris yang berubah, role staf tidak tertimpa; admin mendapat pesan "Role akun ... bukan ... Ubah lewat halaman Pengguna." | Berhasil |

### 7.2 Pengujian Fungsional Antarmuka (Black Box)
Isi kolom Hasil saat pengujian di browser.

| No | Skenario | Langkah | Hasil yang diharapkan | Hasil |
|---|---|---|---|---|
| U-01 | Daftar akun | Isi form /register dengan data valid | Akun dibuat; masuk ke /app atau diminta konfirmasi email | Berhasil |
| U-02 | Daftar dengan sandi tidak sama | Isi konfirmasi berbeda | Pesan "Konfirmasi kata sandi tidak sama." | Berhasil |
| U-03 | Daftar email terpakai | Pakai email yang sudah ada | Pesan galat, akun tidak dibuat | Berhasil |
| U-04 | Login benar | Email + sandi valid | Masuk ke /app | Berhasil |
| U-05 | Login salah | Sandi salah | "Email atau kata sandi salah." | Berhasil |
| U-06 | Login akun nonaktif | Akun dinonaktifkan admin | "Akun dinonaktifkan. Hubungi admin." | Berhasil |
| U-07 | Akses /app tanpa login | Buka /app/users langsung | Diarahkan ke /login, setelah login kembali ke /app/users | Berhasil |
| U-08 | Customer buka /app/users | Ketik URL manual | "Kamu tidak punya akses ke halaman ini." | Berhasil |
| U-09 | Menu sesuai role | Login sebagai tiap role | Menu Pengguna/Mitra hanya tampil untuk admin | Berhasil |
| U-10 | Admin ubah role | Pilih role lain di tabel, lalu OK pada konfirmasi | Pesan sukses, role berubah | Berhasil |
| U-11 | Admin nonaktifkan pengguna | Klik badge Aktif, lalu OK pada konfirmasi | Badge menjadi Nonaktif | Berhasil |
| U-12 | Admin tidak bisa ubah akun sendiri | Lihat baris akun admin | Pilihan role & status nonaktif (disabled) | Berhasil |
| U-13 | Cari pengguna | Ketik nama/email | Tabel tersaring | Berhasil |
| U-14 | Customer ajukan kemitraan | Isi form Kemitraan | Status Menunggu; form tidak tampil lagi | Berhasil |
| U-15 | Admin setujui pengajuan | Klik Setujui, lalu OK pada konfirmasi | Mitra muncul di Daftar Mitra; role pemohon jadi Mitra | Berhasil |
| U-16 | Admin tolak pengajuan | Klik Tolak, lalu OK pada konfirmasi | Status Ditolak di riwayat | Berhasil |
| U-17 | Admin tambah/ubah mitra | Form + Mitra Baru / Ubah | Data tersimpan di tabel | Berhasil |
| U-18 | Ubah profil | Ganti nama/telepon | Pesan sukses, nama di topbar berubah | Berhasil |
| U-19 | Ganti kata sandi | Isi sandi lama, lalu sandi baru 2x | Pesan sukses; login berikutnya pakai sandi baru | Berhasil |
| U-20 | Logout | Klik Keluar, lalu Ya, keluar pada dialog konfirmasi | Kembali ke /login, /app tidak bisa dibuka | Berhasil |
| U-21 | Admin buat akun | Pengguna → + Pengguna Baru, isi data, role Karyawan | Pesan sukses; akun muncul di tabel dengan role Karyawan; akun bisa langsung login | Berhasil |
| U-22 | Admin buat akun dengan email terpakai | Isi email yang sudah terdaftar | "Email sudah terdaftar."; akun tidak dibuat | Berhasil |
| U-23 | Non-admin memanggil Edge Function | Login sebagai non-admin (mis. karyawan), lalu dari console browser kirim `fetch` POST ke `/functions/v1/admin-create-user` memakai token login tersebut | Ditolak: "Hanya admin yang boleh membuat akun." | Berhasil |
| U-24 | Batal logout | Klik Keluar, lalu Batal (atau tekan Esc / klik di luar dialog) | Tetap di halaman yang sama, masih login | Berhasil |
| U-25 | Isian wajib hanya spasi | Isi nama dengan spasi di Daftar, Profil, Mitra, atau Kemitraan, lalu kirim | Form tidak terkirim, data tidak berubah | Berhasil |
| U-26 | Klik ganda tombol kirim | Klik dua kali Buat Akun, Simpan mitra, Setujui, atau Kirim Pengajuan | Data diproses satu kali; tombol nonaktif selama diproses | Berhasil |
| U-27 | Hubungkan akun mitra ke perusahaan | Mitra → + Mitra Baru, pilih Akun login, Simpan; lalu login sebagai mitra | Data perusahaan tampil di halaman Kemitraan mitra tersebut | Berhasil |
| U-28 | Mitra belum dihubungkan ke perusahaan | Login sebagai mitra tanpa data perusahaan, buka Kemitraan | "Data perusahaan belum dihubungkan ke akun kamu. Hubungi admin." | Berhasil |
| U-29 | Pengajuan ditolak server | Kirim pengajuan saat masih ada pengajuan menunggu | "Masih ada pengajuan yang menunggu ditinjau."; isian form tidak hilang | Berhasil |
| U-30 | Profil gagal dimuat | Buka /app saat server bermasalah, lalu klik Coba lagi setelah pulih | "Gagal memuat profil…", lalu dashboard tampil | Berhasil |
| U-31 | Sandi baru sama dengan yang lama | Profil → isi sandi lama sebagai sandi baru | "Kata sandi baru harus berbeda dari yang lama." | Berhasil |
| U-32 | Ganti pengguna setelah logout | Admin logout di /app/users, lalu customer login di browser yang sama | Customer masuk ke /app, bukan ke halaman terakhir admin | Berhasil |
| U-33 | Nonaktifkan mitra mencabut akses | Mitra → Nonaktifkan pada mitra yang punya akun, OK pada konfirmasi, lalu login sebagai mitra tersebut | Status Nonaktif; akun masuk sebagai Pelanggan; menu Proyek, Dokumen, Katalog Produk, Keranjang, dan Pesanan tidak muncul | Berhasil |
| U-34 | Batal mengubah role | Pilih role lain di tabel, lalu Batal pada konfirmasi | Role tidak berubah | Berhasil |
| U-35 | Ganti sandi dengan sandi lama yang salah | Isi sandi lama yang salah di Profil | "Kata sandi lama salah."; sandi tidak berubah | Berhasil |
| U-36 | Admin mereset sandi pengguna | Pengguna → Reset Sandi, isi sandi baru, lalu login sebagai pengguna tersebut | Sandi lama ditolak, sandi baru diterima | Berhasil |
| U-37 | Batal menonaktifkan, menyetujui, atau menolak | Klik badge Aktif di Pengguna, atau Nonaktifkan, Setujui, atau Tolak di Mitra, lalu Batal pada konfirmasi | Tidak ada data yang dikirim ke server; status tidak berubah | Berhasil |
| U-38 | Hubungkan akun partner ke mitra nonaktif | Mitra → Ubah pada mitra Nonaktif, pilih akun pada Akun login, Simpan, lalu klik Nonaktifkan | Setelah disimpan status menjadi Aktif; Nonaktifkan berhasil dan role akun menjadi Pelanggan | Berhasil |
| U-39 | Daftar dengan sandi lemah | Isi sandi tanpa huruf besar, misalnya `sandilemah1` | "Kata sandi minimal 8 karakter dan harus memuat huruf besar, huruf kecil, dan angka."; akun tidak dibuat | Berhasil |

U-25 s.d. U-38 dijalankan otomatis di Google Chrome dengan server Supabase tiruan di komputer lokal, agar data uji tidak masuk ke database tim. Aturan di sisi database diuji terpisah pada 7.1.

## 8. Hasil dan Evaluasi Pengembangan

### 8.1 Hasil
Fitur dalam ruang lingkup PDF SIP bagian 4.2 telah diimplementasikan:

| Ruang lingkup | Status |
|---|---|
| Authentication dan Login | Selesai (daftar, masuk, keluar, cek akun nonaktif) |
| User Management | Selesai (lihat, cari, buat akun, ubah role, aktif/nonaktif, reset sandi) |
| Partner Management | Selesai (CRUD mitra, alur pengajuan & persetujuan) |
| User Profile | Selesai (ubah data diri, ganti kata sandi) |
| Role-Based Access Control | Selesai (antarmuka + RLS database) |
| Dashboard berdasarkan hak akses | Selesai (menu, statistik admin, pintasan per role) |

### 8.2 Evaluasi dan Pengembangan Lanjutan
1. **Lupa kata sandi lewat email** — dapat ditambahkan dengan `supabase.auth.resetPasswordForEmail`; butuh SMTP sendiri, karena email bawaan Supabase hanya terkirim ke anggota tim project. Sementara ini sandi direset oleh admin.
2. **Foto profil** — kolom `avatar_url` sudah tersedia; perlu Supabase Storage.
3. **Log aktivitas** — mencatat siapa mengubah role/status kapan, termasuk akun yang dibuat dan sandi yang direset admin.
4. **Integrasi modul lain** — modul Operations sudah merujuk `public.profiles(id)` (uuid) dan memakai `roles` pada menunya; modul Corporate menyusul dengan pola yang sama.
