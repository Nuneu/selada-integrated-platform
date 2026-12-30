-- =====================================================================
-- SIP - Selada Integrated Platform
-- Modul User & Partner Management (Nuneu) — Supabase (PostgreSQL)
--
-- Salinan skema yang berjalan di project Supabase, untuk dokumentasi &
-- membuat ulang database. Login memakai Supabase Auth (tabel auth.users);
-- data tambahan pengguna disimpan di public.profiles (1:1 dengan auth.users).
-- =====================================================================

-- ---------- Tipe ----------
create type public.user_role as enum ('admin', 'customer', 'partner', 'karyawan');
create type public.application_status as enum ('pending', 'approved', 'rejected');

-- ---------- Tabel ----------
create table public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  full_name   text not null default '',
  email       text not null,
  phone       text,
  avatar_url  text,
  role        public.user_role not null default 'customer',
  is_active   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table public.partners (
  id              uuid primary key default gen_random_uuid(),
  profile_id      uuid unique references public.profiles(id) on delete set null, -- NULL = mitra tanpa akun login
  company_name    text not null,
  contact_person  text not null,
  contact_phone   text,
  contact_email   text,
  address         text,
  is_active       boolean not null default true,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create table public.partner_applications (
  id              uuid primary key default gen_random_uuid(),
  applicant_id    uuid not null references public.profiles(id) on delete cascade,
  company_name    text not null,
  contact_person  text not null,
  contact_phone   text not null,
  contact_email   text,
  message         text,
  status          public.application_status not null default 'pending',
  reviewed_by     uuid references public.profiles(id) on delete set null,
  reviewed_at     timestamptz,
  created_at      timestamptz not null default now()
);

-- satu pengajuan pending per user
create unique index partner_applications_one_pending
  on public.partner_applications (applicant_id) where status = 'pending';
create index partner_applications_applicant_id_idx on public.partner_applications (applicant_id);
create index partner_applications_status_idx on public.partner_applications (status);

-- ---------- Fungsi & trigger ----------
-- Role user yang sedang login (NULL bila nonaktif) — dipakai semua policy RLS.
create or replace function public.get_my_role()
returns public.user_role language sql stable security definer set search_path = public as $$
  select role from public.profiles where id = auth.uid() and is_active;
$$;

-- Setiap akun baru di auth.users otomatis dibuatkan profil (role awal: customer).
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, email)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', ''), new.email);
  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users for each row execute function public.handle_new_user();

-- Non-admin tidak boleh mengubah role, status aktif, dan email miliknya sendiri.
create or replace function public.protect_profile_columns()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and public.get_my_role() is distinct from 'admin' then
    new.role := old.role;
    new.is_active := old.is_active;
    new.email := old.email;
  end if;
  new.updated_at := now();
  return new;
end $$;

create trigger profiles_protect_columns
  before update on public.profiles for each row execute function public.protect_profile_columns();

-- Admin menyetujui/menolak pengajuan mitra dalam satu transaksi:
-- status pengajuan + data mitra + role user berubah bersamaan.
create or replace function public.review_partner_application(p_id uuid, p_approve boolean)
returns void language plpgsql security definer set search_path = public as $$
declare a public.partner_applications;
begin
  if public.get_my_role() is distinct from 'admin' then
    raise exception 'Hanya admin yang boleh meninjau pengajuan';
  end if;

  select * into a from public.partner_applications
   where id = p_id and status = 'pending' for update;
  if not found then
    raise exception 'Pengajuan tidak ditemukan atau sudah diproses';
  end if;

  -- Pengajuan lama tidak boleh menimpa role karyawan/admin.
  if p_approve and not exists (
    select 1 from public.profiles where id = a.applicant_id and role in ('customer', 'partner')
  ) then
    raise exception 'Role pemohon sudah bukan pelanggan. Tolak pengajuan ini.';
  end if;

  update public.partner_applications
     set status = (case when p_approve then 'approved' else 'rejected' end)::application_status,
         reviewed_by = auth.uid(), reviewed_at = now()
   where id = p_id;

  if p_approve then
    insert into public.partners (profile_id, company_name, contact_person, contact_phone, contact_email)
    values (a.applicant_id, a.company_name, a.contact_person, a.contact_phone, a.contact_email)
    on conflict (profile_id) do update
      set company_name = excluded.company_name, contact_person = excluded.contact_person,
          contact_phone = excluded.contact_phone, contact_email = excluded.contact_email,
          is_active = true, updated_at = now();
    update public.profiles set role = 'partner' where id = a.applicant_id;
  end if;
end $$;

-- Status data mitra mengikuti role akunnya saat role berubah dari/ke partner.
create or replace function public.sync_partner_status()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  update public.partners set is_active = (new.role = 'partner'), updated_at = now() where profile_id = new.id;
  return null;
end $$;

create trigger profiles_sync_partner
  after update of role on public.profiles for each row
  when (old.role is distinct from new.role and 'partner' in (old.role, new.role))
  execute function public.sync_partner_status();

-- Hak eksekusi: fungsi trigger tidak boleh dipanggil lewat API.
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.protect_profile_columns() from public, anon, authenticated;
revoke execute on function public.sync_partner_status() from public, anon, authenticated;
revoke execute on function public.get_my_role() from public, anon;
grant  execute on function public.get_my_role() to authenticated;
revoke execute on function public.review_partner_application(uuid, boolean) from public, anon;
grant  execute on function public.review_partner_application(uuid, boolean) to authenticated;

-- ---------- Row Level Security (RBAC di level database) ----------
alter table public.profiles enable row level security;
alter table public.partners enable row level security;
alter table public.partner_applications enable row level security;

-- get_my_role() = NULL untuk akun nonaktif. Hanya profiles_select yang tetap terbuka untuk
-- akun itu, karena frontend membaca is_active untuk menampilkan pesan "Akun dinonaktifkan".
create policy profiles_select on public.profiles for select
  using (id = auth.uid() or public.get_my_role() = 'admin');
create policy profiles_update on public.profiles for update
  using ((id = auth.uid() and public.get_my_role() is not null) or public.get_my_role() = 'admin');
create policy profiles_delete on public.profiles for delete
  using (public.get_my_role() = 'admin');

create policy partners_select on public.partners for select
  using ((profile_id = auth.uid() and public.get_my_role() is not null) or public.get_my_role() = 'admin');
create policy partners_admin_all on public.partners for all
  using (public.get_my_role() = 'admin') with check (public.get_my_role() = 'admin');

create policy applications_select on public.partner_applications for select
  using ((applicant_id = auth.uid() and public.get_my_role() is not null) or public.get_my_role() = 'admin');
create policy applications_insert on public.partner_applications for insert
  with check (applicant_id = auth.uid() and public.get_my_role() = 'customer'
              and status = 'pending' and reviewed_by is null and reviewed_at is null);
create policy applications_admin_update on public.partner_applications for update
  using (public.get_my_role() = 'admin');

-- ---------- Admin pertama ----------
-- Daftar lewat halaman /register, lalu jalankan (ganti email):
--   update public.profiles set role = 'admin' where email = 'admin@contoh.com';
