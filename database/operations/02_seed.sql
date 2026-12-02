-- Data contoh katalog untuk development. Jalankan setelah 01_operations_schema.sql.
-- Proyek, dokumen, dan pesanan TIDAK di-seed karena butuh akun nyata (auth.users):
-- buat lewat aplikasi (admin: Proyek/Dokumen, pelanggan: Katalog -> Keranjang -> Checkout).

insert into public.product_categories (name, slug) values
  ('Layanan Digital', 'layanan-digital'),
  ('Perangkat IT',    'perangkat-it')
on conflict (slug) do nothing;

insert into public.products (category_id, sku, name, slug, description, price, stock)
select c.id, v.sku, v.name, v.slug, v.description, v.price, v.stock
  from (values
    ('layanan-digital', 'SVC-WEB-001', 'Paket Website Basic',       'paket-website-basic',       'Website company profile sampai 5 halaman.',   3500000::numeric, null::int),
    ('layanan-digital', 'SVC-APP-001', 'Pembuatan Aplikasi Custom', 'pembuatan-aplikasi-custom', 'Aplikasi web/mobile sesuai kebutuhan.',       15000000, null),
    ('perangkat-it',    'HW-RTR-001',  'Router Dual Band',          'router-dual-band',          'Router Wi-Fi dual band untuk kantor kecil.',  450000,   25),
    ('perangkat-it',    'HW-IOT-001',  'Paket Sensor IoT Starter',  'paket-sensor-iot-starter',  'Mikrokontroler dan sensor dasar.',            750000,   12)
  ) as v(cat, sku, name, slug, description, price, stock)
  join public.product_categories c on c.slug = v.cat
on conflict (sku) do nothing;
