-- =====================================================================
-- SIP - Selada Integrated Platform
-- Modul Business Operations (Gisel) — versi Supabase (PostgreSQL 15+)
--
-- Isi: projects, project_members, project_clients, project_updates,
--      documents, document_access, product_categories, products,
--      carts, cart_items, orders, order_items, order_status_logs,
--      transactions, reports + RLS + fungsi RPC + bucket Storage.
--
-- Prasyarat: database/identity/01_identity_schema.sql sudah dijalankan
-- (tabel public.profiles, enum public.user_role, fungsi public.get_my_role()).
--
-- Catatan desain
--  * Semua relasi user -> public.profiles(id) (uuid = auth.users.id).
--  * Pemetaan role: admin, karyawan (staf), partner (klien proyek), customer.
--  * Harga & nama produk DISALIN ke order_items saat checkout (snapshot).
--  * Pesanan hanya dibuat/diubah lewat RPC checkout() & set_order_status()
--    supaya atomik (stok, total, log status) — tidak ada INSERT langsung.
--  * Pembayaran online belum diputuskan -> transactions dibuat generik.
-- =====================================================================

-- ---------- ENUM ----------------------------------------------------
create type public.project_status      as enum ('draft', 'active', 'on_hold', 'completed', 'cancelled');
create type public.project_priority    as enum ('low', 'medium', 'high');
create type public.document_visibility as enum ('internal', 'shared', 'private');
create type public.order_status        as enum ('pending', 'confirmed', 'processing', 'completed', 'cancelled');
create type public.transaction_type    as enum ('payment', 'refund', 'adjustment');
create type public.transaction_status  as enum ('pending', 'paid', 'failed', 'refunded');
create type public.cart_status         as enum ('active', 'checked_out', 'abandoned');

-- ---------- Helper ---------------------------------------------------
create or replace function public.set_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end $$;

-- admin atau karyawan
create or replace function public.is_staff() returns boolean
language sql stable set search_path = '' as $$
  select coalesce(public.get_my_role() in ('admin', 'karyawan'), false);
$$;

-- =====================================================================
-- PROJECT MANAGEMENT
-- =====================================================================
create table public.projects (
  id           bigint generated always as identity primary key,
  code         varchar(30)  not null unique,                -- contoh: PRJ-2026-001
  name         varchar(200) not null,
  description  text,
  status       public.project_status   not null default 'draft',
  priority     public.project_priority not null default 'medium',
  progress     smallint not null default 0 check (progress between 0 and 100),
  start_date   date,
  due_date     date,
  finished_at  timestamptz,
  is_published boolean not null default false,              -- tampil di portofolio (Devina)
  created_by   uuid not null default auth.uid() references public.profiles(id),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  deleted_at   timestamptz,
  check (due_date is null or start_date is null or due_date >= start_date)
);
create index idx_projects_status on public.projects(status) where deleted_at is null;

-- Staf yang ditugaskan
create table public.project_members (
  id          bigint generated always as identity primary key,
  project_id  bigint not null references public.projects(id) on delete cascade,
  user_id     uuid   not null references public.profiles(id) on delete cascade,
  role_label  varchar(60) not null default 'member',        -- PM, developer, QA, dst
  assigned_at timestamptz not null default now(),
  unique (project_id, user_id)
);
create index idx_project_members_user on public.project_members(user_id);

-- Klien / mitra yang terkait proyek (role partner)
create table public.project_clients (
  id          bigint generated always as identity primary key,
  project_id  bigint not null references public.projects(id) on delete cascade,
  client_id   uuid   not null references public.profiles(id) on delete cascade,
  created_at  timestamptz not null default now(),
  unique (project_id, client_id)
);
create index idx_project_clients_client on public.project_clients(client_id);

-- Riwayat progres (append-only). Trigger menyalin progres/status ke projects.
create table public.project_updates (
  id                bigint generated always as identity primary key,
  project_id        bigint not null references public.projects(id) on delete cascade,
  updated_by        uuid   not null default auth.uid() references public.profiles(id),
  progress          smallint not null check (progress between 0 and 100),
  status            public.project_status,                  -- isi bila status ikut berubah
  note              text,
  visible_to_client boolean not null default false,         -- klien hanya lihat yang true
  created_at        timestamptz not null default now()
);
create index idx_project_updates_project on public.project_updates(project_id, created_at desc);

-- =====================================================================
-- DOCUMENT MANAGEMENT (berkas di Supabase Storage, bucket "documents")
-- =====================================================================
create table public.documents (
  id           bigint generated always as identity primary key,
  project_id   bigint references public.projects(id) on delete set null,
  title        varchar(200) not null,
  description  text,
  file_path    varchar(500) not null unique,                -- path objek di bucket documents
  file_name    varchar(255) not null,
  mime_type    varchar(120),
  file_size    bigint check (file_size >= 0),               -- byte
  visibility   public.document_visibility not null default 'internal',
  uploaded_by  uuid not null default auth.uid() references public.profiles(id),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  deleted_at   timestamptz
);
create index idx_documents_project on public.documents(project_id) where deleted_at is null;

-- Aturan akses tambahan per dokumen (per user ATAU per role)
create table public.document_access (
  id           bigint generated always as identity primary key,
  document_id  bigint not null references public.documents(id) on delete cascade,
  user_id      uuid references public.profiles(id) on delete cascade,
  role         public.user_role,
  can_view     boolean not null default true,
  can_download boolean not null default false,
  can_edit     boolean not null default false,
  created_at   timestamptz not null default now(),
  check ((user_id is not null)::int + (role is not null)::int = 1)  -- salah satu saja
);
create index idx_document_access_doc on public.document_access(document_id);

-- =====================================================================
-- PRODUCT CATALOG
-- =====================================================================
create table public.product_categories (
  id          bigint generated always as identity primary key,
  name        varchar(120) not null,
  slug        varchar(140) not null unique,
  description text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table public.products (
  id           bigint generated always as identity primary key,
  category_id  bigint references public.product_categories(id) on delete set null,
  sku          varchar(50)  not null unique,
  name         varchar(200) not null,
  slug         varchar(220) not null unique,
  description  text,
  price        numeric(14,2) not null check (price >= 0),
  stock        integer check (stock >= 0),                  -- NULL = stok tidak dikelola (layanan)
  image_url    varchar(500),
  is_active    boolean not null default true,
  created_by   uuid default auth.uid() references public.profiles(id) on delete set null,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  deleted_at   timestamptz
);
create index idx_products_category on public.products(category_id) where deleted_at is null;

-- =====================================================================
-- CART & ORDER
-- =====================================================================
create table public.carts (
  id          bigint generated always as identity primary key,
  user_id     uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  status      public.cart_status not null default 'active',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
-- satu user hanya punya satu keranjang aktif
create unique index uq_carts_one_active on public.carts(user_id) where status = 'active';

create table public.cart_items (
  id          bigint generated always as identity primary key,
  cart_id     bigint not null references public.carts(id) on delete cascade,
  product_id  bigint not null references public.products(id),
  quantity    integer not null check (quantity > 0),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  unique (cart_id, product_id)
);

create table public.orders (
  id               bigint generated always as identity primary key,
  order_number     varchar(30) not null unique,             -- contoh: ORD-20261201-A1B2C3
  customer_id      uuid not null references public.profiles(id),
  status           public.order_status not null default 'pending',
  total_amount     numeric(14,2) not null default 0 check (total_amount >= 0),
  customer_name    varchar(150) not null,                   -- snapshot data pemesan
  customer_phone   varchar(30),
  shipping_address text,
  note             text,
  handled_by       uuid references public.profiles(id),     -- admin/staf yang memproses
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  deleted_at       timestamptz
);
create index idx_orders_customer on public.orders(customer_id, created_at desc);
create index idx_orders_status   on public.orders(status) where deleted_at is null;

create table public.order_items (
  id            bigint generated always as identity primary key,
  order_id      bigint not null references public.orders(id) on delete cascade,
  product_id    bigint references public.products(id) on delete set null,
  product_name  varchar(200) not null,                      -- snapshot
  unit_price    numeric(14,2) not null check (unit_price >= 0),  -- snapshot harga
  quantity      integer not null check (quantity > 0),
  subtotal      numeric(14,2) generated always as (unit_price * quantity) stored
);
create index idx_order_items_order on public.order_items(order_id);

-- Riwayat perubahan status pesanan
create table public.order_status_logs (
  id          bigint generated always as identity primary key,
  order_id    bigint not null references public.orders(id) on delete cascade,
  status      public.order_status not null,
  changed_by  uuid references public.profiles(id),
  note        text,
  created_at  timestamptz not null default now()
);
create index idx_order_status_logs_order on public.order_status_logs(order_id, created_at);

-- Catatan transaksi (generik; metode bayar belum diputuskan perusahaan)
create table public.transactions (
  id          bigint generated always as identity primary key,
  order_id    bigint not null references public.orders(id),
  type        public.transaction_type   not null default 'payment',
  status      public.transaction_status not null default 'pending',
  amount      numeric(14,2) not null check (amount >= 0),
  method      varchar(60),                                  -- transfer, tunai, dst
  reference   varchar(120),
  paid_at     timestamptz,
  recorded_by uuid default auth.uid() references public.profiles(id),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index idx_transactions_order on public.transactions(order_id);

-- =====================================================================
-- REPORTS (riwayat laporan yang pernah dibuat/diekspor)
-- =====================================================================
create table public.reports (
  id            bigint generated always as identity primary key,
  title         varchar(200) not null,
  report_type   varchar(50)  not null,                      -- summary, sales, dst
  period_start  date,
  period_end    date,
  parameters    jsonb not null default '{}'::jsonb,
  result        jsonb,                                      -- ringkasan hasil
  file_path     varchar(500),
  generated_by  uuid not null default auth.uid() references public.profiles(id),
  created_at    timestamptz not null default now()
);

-- ---------- trigger updated_at --------------------------------------
do $$
declare t text;
begin
  foreach t in array array['projects','documents','product_categories','products',
                           'carts','cart_items','orders','transactions'] loop
    execute format('create trigger trg_%I_updated_at before update on public.%I
                    for each row execute function public.set_updated_at()', t, t);
  end loop;
end $$;

-- ---------- trigger: progres terbaru disalin ke projects -------------
create or replace function public.apply_project_update() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  update public.projects p
     set progress    = new.progress,
         status      = coalesce(new.status, p.status),
         finished_at = case when coalesce(new.status, p.status) = 'completed'
                            then coalesce(p.finished_at, now()) end
   where p.id = new.project_id;
  return new;
end $$;
create trigger trg_project_updates_apply after insert on public.project_updates
  for each row execute function public.apply_project_update();

-- =====================================================================
-- ROW LEVEL SECURITY
-- =====================================================================
alter table public.projects           enable row level security;
alter table public.project_members    enable row level security;
alter table public.project_clients    enable row level security;
alter table public.project_updates    enable row level security;
alter table public.documents          enable row level security;
alter table public.document_access    enable row level security;
alter table public.product_categories enable row level security;
alter table public.products           enable row level security;
alter table public.carts              enable row level security;
alter table public.cart_items         enable row level security;
alter table public.orders             enable row level security;
alter table public.order_items        enable row level security;
alter table public.order_status_logs  enable row level security;
alter table public.transactions       enable row level security;
alter table public.reports            enable row level security;

-- get_my_role() = NULL untuk akun nonaktif; setiap cabang "milik sendiri" wajib memeriksanya.
-- Proyek: staf lihat semua; klien hanya proyek miliknya; tulis = admin.
-- Syarat klien (masih partner aktif) ada di project_clients_select; subquery di bawah ikut tersaring.
create policy projects_select on public.projects for select to authenticated
  using (public.is_staff() or (deleted_at is null and exists (
    select 1 from public.project_clients c where c.project_id = projects.id and c.client_id = auth.uid())));
create policy projects_admin_all on public.projects for all to authenticated
  using (public.get_my_role() = 'admin') with check (public.get_my_role() = 'admin');

create policy project_members_select on public.project_members for select to authenticated
  using (public.is_staff() or (user_id = auth.uid() and public.get_my_role() is not null));
create policy project_members_admin_all on public.project_members for all to authenticated
  using (public.get_my_role() = 'admin') with check (public.get_my_role() = 'admin');

create policy project_clients_select on public.project_clients for select to authenticated
  using (public.is_staff() or (client_id = auth.uid() and public.get_my_role() = 'partner'));
create policy project_clients_admin_all on public.project_clients for all to authenticated
  using (public.get_my_role() = 'admin') with check (public.get_my_role() = 'admin');

-- Progres: klien hanya yang visible_to_client; tambah = admin atau karyawan anggota proyek.
create policy project_updates_select on public.project_updates for select to authenticated
  using (public.is_staff() or (visible_to_client and exists (
    select 1 from public.project_clients c where c.project_id = project_updates.project_id and c.client_id = auth.uid())));
create policy project_updates_insert on public.project_updates for insert to authenticated
  with check (updated_by = auth.uid() and (public.get_my_role() = 'admin' or (
    public.get_my_role() = 'karyawan' and exists (
      select 1 from public.project_members m where m.project_id = project_updates.project_id and m.user_id = auth.uid()))));

-- Dokumen: internal = staf; shared = staf + klien proyek; private = admin + pengunggah;
-- ditambah aturan document_access per user/role.
create policy documents_select on public.documents for select to authenticated
  using (deleted_at is null and (
    public.get_my_role() = 'admin'
    or ((visibility <> 'private' or uploaded_by = auth.uid()) and public.is_staff())
    or (visibility = 'shared' and exists (
      select 1 from public.project_clients c where c.project_id = documents.project_id and c.client_id = auth.uid()))
    or exists (select 1 from public.document_access a where a.document_id = documents.id and a.can_view
               and (a.user_id = auth.uid() or a.role = public.get_my_role()))));
create policy documents_insert on public.documents for insert to authenticated
  with check (public.is_staff() and uploaded_by = auth.uid());
create policy documents_update on public.documents for update to authenticated
  using (public.get_my_role() = 'admin' or (uploaded_by = auth.uid() and public.is_staff()));
create policy documents_delete on public.documents for delete to authenticated
  using (public.get_my_role() = 'admin' or (uploaded_by = auth.uid() and public.is_staff()));

create policy document_access_select on public.document_access for select to authenticated
  using (public.get_my_role() = 'admin' or (user_id = auth.uid() and public.get_my_role() is not null)
         or role = public.get_my_role());
create policy document_access_admin_all on public.document_access for all to authenticated
  using (public.get_my_role() = 'admin') with check (public.get_my_role() = 'admin');

-- Katalog: publik (juga pengunjung tanpa login) lihat produk aktif; kelola = admin.
create policy product_categories_select on public.product_categories for select to anon, authenticated
  using (true);
create policy product_categories_admin_all on public.product_categories for all to authenticated
  using (public.get_my_role() = 'admin') with check (public.get_my_role() = 'admin');
-- Pelanggan & pengunjung tidak boleh melihat katalog (Dokumentasi Alur 7.1).
create policy products_select on public.products for select to authenticated
  using (is_active and deleted_at is null and public.get_my_role() in ('admin', 'karyawan', 'partner'));
create policy products_admin_all on public.products for all to authenticated
  using (public.get_my_role() = 'admin') with check (public.get_my_role() = 'admin');

-- Keranjang: hanya milik sendiri (cart_items ikut tersaring lewat carts).
create policy carts_own on public.carts for all to authenticated
  using (user_id = auth.uid() and public.get_my_role() is not null)
  with check (user_id = auth.uid() and public.get_my_role() is not null);
create policy cart_items_own on public.cart_items for all to authenticated
  using (exists (select 1 from public.carts c where c.id = cart_id and c.user_id = auth.uid() and c.status = 'active'))
  with check (exists (select 1 from public.carts c where c.id = cart_id and c.user_id = auth.uid() and c.status = 'active'));

-- Pesanan: pelanggan lihat miliknya, staf lihat semua. Tulis hanya lewat RPC.
create policy orders_select on public.orders for select to authenticated
  using (public.is_staff() or (customer_id = auth.uid() and public.get_my_role() is not null));
create policy order_items_select on public.order_items for select to authenticated
  using (exists (select 1 from public.orders o where o.id = order_id));
create policy order_status_logs_select on public.order_status_logs for select to authenticated
  using (exists (select 1 from public.orders o where o.id = order_id));

create policy transactions_staff_all on public.transactions for all to authenticated
  using (public.is_staff()) with check (public.is_staff());

create policy reports_staff_select on public.reports for select to authenticated
  using (public.is_staff());
create policy reports_staff_insert on public.reports for insert to authenticated
  with check (public.is_staff() and generated_by = auth.uid());

-- =====================================================================
-- RPC
-- =====================================================================

-- Nama orang untuk tampilan proyek (anggota, klien, penulis progres).
-- profiles hanya terbaca pemilik/admin, jadi staf & mitra memakai fungsi ini
-- (hanya id, nama, role — tanpa email/telepon).
-- Mitra hanya butuh nama staf (anggota & penulis progres) dan dirinya sendiri,
-- jadi mitra tidak melihat pelanggan maupun mitra lain.
create or replace function public.list_people()
returns table (id uuid, full_name text, role public.user_role)
language sql stable security definer set search_path = '' as $$
  select p.id, p.full_name, p.role from public.profiles p
   where public.get_my_role() in ('admin', 'karyawan', 'partner') and p.is_active
     and (public.is_staff() or p.role in ('admin', 'karyawan') or p.id = auth.uid())
   order by p.full_name;
$$;

-- Checkout keranjang aktif -> pesanan (atomik: cek stok, snapshot harga, kurangi stok, log).
create or replace function public.checkout(p_name text, p_phone text, p_address text, p_note text default null)
returns text language plpgsql security definer set search_path = '' as $$
declare
  v_cart  bigint;
  v_order bigint;
  v_no    text;
  r       record;
begin
  if public.get_my_role() is null then raise exception 'Harus login dengan akun aktif.'; end if;
  if public.get_my_role() = 'customer' then raise exception 'Pelanggan tidak dapat memesan produk.'; end if;
  if coalesce(trim(p_name), '') = '' then raise exception 'Nama pemesan wajib diisi.'; end if;

  select id into v_cart from public.carts
   where user_id = auth.uid() and status = 'active' for update;
  if v_cart is null or not exists (select 1 from public.cart_items where cart_id = v_cart) then
    raise exception 'Keranjang kosong.';
  end if;

  for r in select p.name, p.stock, p.is_active, p.deleted_at, ci.quantity
             from public.cart_items ci join public.products p on p.id = ci.product_id
            where ci.cart_id = v_cart for update of p loop
    if not r.is_active or r.deleted_at is not null then
      raise exception 'Produk "%" sudah tidak tersedia.', r.name;
    end if;
    if r.stock is not null and r.stock < r.quantity then
      raise exception 'Stok "%" tidak cukup (sisa %).', r.name, r.stock;
    end if;
  end loop;

  v_no := 'ORD-' || to_char(now() at time zone 'Asia/Jakarta', 'YYYYMMDD') || '-'
          || upper(substr(md5(gen_random_uuid()::text), 1, 6));

  insert into public.orders (order_number, customer_id, customer_name, customer_phone, shipping_address, note)
  values (v_no, auth.uid(), trim(p_name), nullif(trim(p_phone), ''), nullif(trim(p_address), ''), nullif(trim(p_note), ''))
  returning id into v_order;

  insert into public.order_items (order_id, product_id, product_name, unit_price, quantity)
  select v_order, p.id, p.name, p.price, ci.quantity
    from public.cart_items ci join public.products p on p.id = ci.product_id
   where ci.cart_id = v_cart;

  update public.products p set stock = p.stock - ci.quantity
    from public.cart_items ci
   where ci.cart_id = v_cart and ci.product_id = p.id and p.stock is not null;

  update public.orders set total_amount = (select sum(subtotal) from public.order_items where order_id = v_order)
   where id = v_order;
  insert into public.order_status_logs (order_id, status, changed_by, note)
  values (v_order, 'pending', auth.uid(), 'Pesanan dibuat');
  update public.carts set status = 'checked_out' where id = v_cart;
  return v_no;
end $$;

-- Ubah status pesanan. Staf: bebas selama belum final. Pelanggan: hanya membatalkan
-- pesanan sendiri yang masih pending. Batal -> stok dikembalikan.
create or replace function public.set_order_status(p_id bigint, p_status public.order_status, p_note text default null)
returns void language plpgsql security definer set search_path = '' as $$
declare
  o     public.orders;
  staff boolean := public.is_staff();
begin
  select * into o from public.orders where id = p_id for update;
  if not found then raise exception 'Pesanan tidak ditemukan.'; end if;
  if not (staff or (public.get_my_role() is not null and o.customer_id = auth.uid()
                    and o.status = 'pending' and p_status = 'cancelled')) then
    raise exception 'Tidak diizinkan mengubah pesanan ini.';
  end if;
  if o.status in ('completed', 'cancelled') then raise exception 'Pesanan sudah final.'; end if;
  if p_status = o.status then return; end if;

  update public.orders
     set status = p_status, handled_by = case when staff then auth.uid() else handled_by end
   where id = p_id;
  if p_status = 'cancelled' then
    update public.products p set stock = p.stock + oi.quantity
      from public.order_items oi
     where oi.order_id = p_id and oi.product_id = p.id and p.stock is not null;
  end if;
  insert into public.order_status_logs (order_id, status, changed_by, note)
  values (p_id, p_status, auth.uid(), nullif(trim(p_note), ''));
end $$;

-- Ringkasan laporan untuk periode (tanggal pesanan). Hanya staf.
create or replace function public.report_summary(
  p_start date default null, p_end date default null, p_tz text default 'Asia/Jakarta')
returns jsonb language plpgsql stable set search_path = '' as $$
declare
  o_from timestamptz;
  o_to   timestamptz;
begin
  if not public.is_staff() then raise exception 'Hanya admin/karyawan.'; end if;
  if p_tz not in ('Asia/Jakarta', 'Asia/Riyadh', 'Europe/London') then
    raise exception 'Zona waktu tidak didukung.';
  end if;
  o_from := case when p_start is null then '-infinity'::timestamptz
                 else (p_start::timestamp at time zone p_tz) end;
  o_to   := case when p_end is null then 'infinity'::timestamptz
                 else ((p_end + 1)::timestamp at time zone p_tz) end;
  return jsonb_build_object(
    'projects_total',     (select count(*) from public.projects where deleted_at is null),
    'projects_active',    (select count(*) from public.projects where deleted_at is null and status = 'active'),
    'projects_completed', (select count(*) from public.projects where deleted_at is null and status = 'completed'),
    'orders_total',       (select count(*) from public.orders where created_at >= o_from and created_at < o_to),
    'orders_pending',     (select count(*) from public.orders where created_at >= o_from and created_at < o_to and status = 'pending'),
    'revenue',            (select coalesce(sum(total_amount), 0) from public.orders
                            where created_at >= o_from and created_at < o_to and status = 'completed'),
    'top_products',       coalesce((select jsonb_agg(t) from (
                             select oi.product_name as name, sum(oi.quantity) as qty, sum(oi.subtotal) as total
                               from public.order_items oi join public.orders o on o.id = oi.order_id
                              where o.created_at >= o_from and o.created_at < o_to and o.status <> 'cancelled'
                              group by oi.product_name order by sum(oi.subtotal) desc limit 5) t), '[]'::jsonb)
  );
end $$;

-- Hak eksekusi
revoke execute on function public.set_updated_at() from public, anon, authenticated;
revoke execute on function public.apply_project_update() from public, anon, authenticated;
revoke execute on function public.is_staff() from public, anon;
grant  execute on function public.is_staff() to authenticated;
revoke execute on function public.list_people() from public, anon;
grant  execute on function public.list_people() to authenticated;
revoke execute on function public.checkout(text, text, text, text) from public, anon;
grant  execute on function public.checkout(text, text, text, text) to authenticated;
revoke execute on function public.set_order_status(bigint, public.order_status, text) from public, anon;
grant  execute on function public.set_order_status(bigint, public.order_status, text) to authenticated;
revoke execute on function public.report_summary(date, date, text) from public, anon;
grant  execute on function public.report_summary(date, date, text) to authenticated;

-- =====================================================================
-- STORAGE: bucket privat "documents"
-- Path objek: <project_id|umum>/<uuid>-<nama file>. Akses baca mengikuti
-- RLS tabel documents (objek hanya terbaca bila baris documents-nya terbaca).
-- =====================================================================
insert into storage.buckets (id, name, public, file_size_limit)
values ('documents', 'documents', false, 10485760)   -- maks 10 MB
on conflict (id) do nothing;

create policy documents_obj_select on storage.objects for select to authenticated
  using (bucket_id = 'documents' and exists (select 1 from public.documents d where d.file_path = objects.name));
create policy documents_obj_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'documents' and public.is_staff());
create policy documents_obj_delete on storage.objects for delete to authenticated
  using (bucket_id = 'documents' and (public.get_my_role() = 'admin'
         or (owner_id = auth.uid()::text and public.is_staff())));
