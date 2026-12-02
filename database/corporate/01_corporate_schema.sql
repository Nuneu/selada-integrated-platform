-- =====================================================================
-- SIP - Selada Integrated Platform
-- Modul Corporate & Content (Devina) — versi Supabase (PostgreSQL 15+)
--
-- Isi: articles (berita/artikel CMS), contact_inquiries (pesan dari
--      halaman Kontak) + RLS, dan policy portofolio publik di projects.
--
-- Prasyarat: database/identity/01_identity_schema.sql dan
-- database/operations/01_operations_schema.sql sudah dijalankan
-- (public.profiles, get_my_role(), is_staff(), set_updated_at(), projects).
-- =====================================================================

create type public.article_status as enum ('draft', 'published');
create type public.inquiry_status as enum ('new', 'in_progress', 'closed');

-- ---------- berita / artikel ----------------------------------------
create table public.articles (
  id           bigint generated always as identity primary key,
  slug         varchar(160) not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title        varchar(200) not null,
  excerpt      varchar(300),
  content      text not null,
  cover_url    text,
  status       public.article_status not null default 'draft',
  published_at timestamptz,
  author_id    uuid not null default auth.uid() references public.profiles(id),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  deleted_at   timestamptz
);
create index idx_articles_published on public.articles(published_at desc)
  where status = 'published' and deleted_at is null;

-- ---------- pesan kontak (diisi pengunjung tanpa login) -------------
create table public.contact_inquiries (
  id          bigint generated always as identity primary key,
  name        varchar(120) not null check (length(trim(name)) > 0),
  email       varchar(160) not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  phone       varchar(30),
  company     varchar(160),
  subject     varchar(200),
  message     text not null check (length(message) between 5 and 5000),
  status      public.inquiry_status not null default 'new',
  handled_by  uuid references public.profiles(id),
  staff_note  text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index idx_inquiries_status on public.contact_inquiries(status, created_at desc);

-- ---------- trigger ---------------------------------------------------
create trigger trg_articles_updated_at before update on public.articles
  for each row execute function public.set_updated_at();
create trigger trg_contact_inquiries_updated_at before update on public.contact_inquiries
  for each row execute function public.set_updated_at();

-- Saat artikel pertama kali dipublikasikan, isi published_at otomatis.
create or replace function public.set_article_published_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.status = 'published' and new.published_at is null then
    new.published_at := now();
  end if;
  return new;
end $$;
create trigger trg_articles_published_at before insert or update on public.articles
  for each row execute function public.set_article_published_at();
revoke execute on function public.set_article_published_at() from public, anon, authenticated;

-- =====================================================================
-- RLS
-- =====================================================================
alter table public.articles          enable row level security;
alter table public.contact_inquiries enable row level security;

-- Artikel: publik baca yang terbit; staf (admin/karyawan) kelola semua.
create policy articles_public_select on public.articles for select to anon, authenticated
  using (status = 'published' and deleted_at is null and published_at <= now());
create policy articles_staff_all on public.articles for all to authenticated
  using (public.is_staff()) with check (public.is_staff());

-- Pesan kontak: siapa pun boleh kirim (hanya status awal); staf baca & proses;
-- hapus = admin.
create policy inquiries_public_insert on public.contact_inquiries for insert to anon, authenticated
  with check (status = 'new' and handled_by is null and staff_note is null);
create policy inquiries_staff_select on public.contact_inquiries for select to authenticated
  using (public.is_staff());
create policy inquiries_staff_update on public.contact_inquiries for update to authenticated
  using (public.is_staff()) with check (public.is_staff());
create policy inquiries_admin_delete on public.contact_inquiries for delete to authenticated
  using (public.get_my_role() = 'admin');

-- Portofolio: proyek selesai yang ditandai is_published terlihat publik.
create policy projects_public_portfolio on public.projects for select to anon, authenticated
  using (is_published and deleted_at is null and status = 'completed');
