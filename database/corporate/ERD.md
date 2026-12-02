# ERD — Modul Corporate & Content (Devina)

Tabel bertanda **(Nuneu)** / **(Gisel)** dimiliki modul lain; di sini hanya sebagai referensi.

```mermaid
erDiagram
    profiles ||--o{ articles : "menulis"
    profiles ||--o{ contact_inquiries : "menangani"

    articles {
        bigint id PK
        varchar slug UK "huruf kecil, angka, tanda -"
        varchar title
        varchar excerpt
        text content
        text cover_url
        article_status status "draft | published"
        timestamptz published_at "terisi otomatis saat terbit"
        uuid author_id FK
        timestamptz created_at
        timestamptz updated_at
        timestamptz deleted_at "soft delete"
    }

    contact_inquiries {
        bigint id PK
        varchar name
        varchar email
        varchar phone
        varchar company
        varchar subject
        text message
        inquiry_status status "new | in_progress | closed"
        uuid handled_by FK
        text staff_note
        timestamptz created_at
        timestamptz updated_at
    }

    profiles {
        uuid id PK "(Nuneu)"
    }

    projects {
        bigint id PK "(Gisel) — sumber portofolio"
        boolean is_published
        project_status status
    }
```

## Catatan keputusan
| Keputusan | Alasan |
|---|---|
| Portofolio diambil dari `projects` (bukan tabel baru) | Satu sumber data; admin cukup menandai `is_published` di Detail Proyek. |
| Halaman Layanan tetap statis | Isi jarang berubah; CMS layanan tidak dibutuhkan saat ini. |
| `slug` unik + CHECK format | URL `/berita/:slug` rapi dan tidak bentrok. |
| Trigger `set_article_published_at` | Tanggal terbit pasti terisi saat status `published`. |
| `articles.deleted_at` (soft delete) | Artikel terhapus dapat dipulihkan dari database. |
| Insert `contact_inquiries` hanya dengan `status = 'new'`, `handled_by`/`staff_note` kosong | Pengunjung tidak bisa memalsukan status/catatan staf. |
| Pengunjung tidak dapat membaca `contact_inquiries` | Data kontak pengirim lain tidak bocor. |
