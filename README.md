# SIP — Selada Integrated Platform

Platform terintegrasi PT Selada Indonesia Produktif: Company Profile, User Portal,
Project Management, dan E-Commerce.

Stack: **React (Vite)** · **Supabase** (Auth + PostgreSQL + RLS)
Tema: gelap futuristik, biru `#3b82f6` + kuning `#facc15` (`frontend/src/app/styles/theme.css`)

## Pembagian modul

| Modul | Pemilik | Folder frontend | Branch |
|---|---|---|---|
| Corporate & Content | Devina | `frontend/src/modules/corporate/` | `feature/corporate-content` |
| User & Partner | Nuneu | `frontend/src/modules/identity/` | `feature/user-management` |
| Business Operations | Gisel | `frontend/src/modules/operations/` | `feature/business-operations` |

Halaman yang sekarang ada masih **DUMMY** (ditandai kotak kuning bertulisan
"Halaman dummy"). Ganti dengan versi asli, lalu hapus `<DummyNotice />`-nya.

## Struktur

```
frontend/src/
├── app/                  KERANGKA BERSAMA (ubah lewat Pull Request saja)
│   ├── App.jsx           menggabungkan route semua modul
│   ├── components/       PublicLayout, DashboardLayout, ui.jsx
│   ├── styles/theme.css  warna & komponen dasar
│   ├── api/http.js       pembantu fetch + format response standar
│   ├── hooks/ lib/
└── modules/
    ├── corporate/        routes.jsx + pages/
    ├── identity/         routes.jsx + pages/
    └── operations/       routes.jsx + pages/ + api/
backend/                  (Laravel, menyusul)
database/operations/      SQL modul Operations
database/corporate/       SQL modul Corporate & Content
docs/
```

Cara kerja tiap modul: **edit `routes.jsx` dan `pages/` milik modulmu saja**.
Menu sidebar/navbar otomatis ikut dari `routes.jsx` modul masing-masing.

## Menjalankan frontend

```bash
cd frontend
npm install
npm run dev          # http://localhost:5173
```

Alamat yang bisa dicoba: `/` (website), `/login`, `/app` (dashboard).
Isi `frontend/.env` dengan `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` (lihat `.env.example`).

## Database (Supabase)

Jalankan di SQL Editor Supabase secara berurutan:

1. `database/identity/01_identity_schema.sql` — profil, mitra, RBAC (Nuneu)
2. `database/operations/01_operations_schema.sql` — proyek, dokumen, katalog, pesanan, laporan (Gisel)
3. `database/operations/02_seed.sql` — contoh kategori & produk

## Aturan kerja Git

1. Jangan push langsung ke `main` / `develop`. Selalu lewat Pull Request + review.
2. Sebelum mulai kerja: `git pull origin develop`.
3. Edit file modul sendiri. File di `app/` diubah lewat PR dan kabari tim.
4. Jangan commit `.env`, password, atau `node_modules`.
5. Format commit: `feat: ...`, `fix: ...`, `chore: ...`.
