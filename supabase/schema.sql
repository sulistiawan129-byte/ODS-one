-- ============================================================
-- ONE DIGITAL SOLUTION — Skema Database Supabase
-- Jalankan file ini di Supabase Dashboard > SQL Editor > New query
-- Aman dijalankan berkali-kali (semua perintah bersifat idempotent).
-- ============================================================

create extension if not exists "pgcrypto";

-- ---------- PRODUCTS ----------
create table if not exists public.products (
  id text primary key,
  category text not null check (category in ('undangan','sistem','tugas')),
  name text not null,
  description text not null,
  price_from bigint not null default 0,
  price_label text not null,
  image_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
alter table public.products add column if not exists image_url text;

alter table public.products enable row level security;

drop policy if exists "Public can read active products" on public.products;
create policy "Public can read active products"
  on public.products for select
  using (is_active = true);

drop policy if exists "Authenticated can manage products" on public.products;
create policy "Authenticated can manage products"
  on public.products for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- ---------- ORDERS (Pemesanan) ----------
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  whatsapp text not null,
  email text not null,
  service_type text not null,
  event_type text,
  event_date date,
  budget_range text,
  details text not null,
  status text not null default 'baru' check (status in ('baru','diproses','selesai','batal')),
  created_at timestamptz not null default now()
);

alter table public.orders enable row level security;

drop policy if exists "Public can insert orders" on public.orders;
create policy "Public can insert orders"
  on public.orders for insert
  with check (true);

drop policy if exists "Authenticated can read orders" on public.orders;
create policy "Authenticated can read orders"
  on public.orders for select
  using (auth.role() = 'authenticated');

drop policy if exists "Authenticated can update orders" on public.orders;
create policy "Authenticated can update orders"
  on public.orders for update
  using (auth.role() = 'authenticated');

-- ---------- MESSAGES (Kontak) ----------
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  subject text,
  message text not null,
  created_at timestamptz not null default now()
);

alter table public.messages enable row level security;

drop policy if exists "Public can insert messages" on public.messages;
create policy "Public can insert messages"
  on public.messages for insert
  with check (true);

drop policy if exists "Authenticated can read messages" on public.messages;
create policy "Authenticated can read messages"
  on public.messages for select
  using (auth.role() = 'authenticated');

-- ---------- SETTINGS (Kontak & alamat situs, satu baris) ----------
create table if not exists public.settings (
  id text primary key default 'main',
  site_name text not null default 'ONE DIGITAL SOLUTION',
  whatsapp text not null default '6281234567890',
  email text not null default 'hello@onedigitalsolution.id',
  address text not null default 'Jakarta, Indonesia',
  instagram text,
  updated_at timestamptz not null default now()
);
insert into public.settings (id) values ('main') on conflict (id) do nothing;

alter table public.settings enable row level security;

drop policy if exists "Public can read settings" on public.settings;
create policy "Public can read settings"
  on public.settings for select
  using (true);

drop policy if exists "Authenticated can manage settings" on public.settings;
create policy "Authenticated can manage settings"
  on public.settings for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- ---------- SERVICES (Konten halaman Layanan) ----------
create table if not exists public.services (
  id text primary key,
  tag text not null,
  title text not null,
  description text not null,
  features jsonb not null default '[]'::jsonb,
  testimonial_quote text,
  testimonial_author text,
  sort_order int not null default 0,
  updated_at timestamptz not null default now()
);

alter table public.services enable row level security;

drop policy if exists "Public can read services" on public.services;
create policy "Public can read services"
  on public.services for select
  using (true);

drop policy if exists "Authenticated can manage services" on public.services;
create policy "Authenticated can manage services"
  on public.services for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- ---------- GALLERY (Foto halaman Galeri) ----------
create table if not exists public.gallery (
  id uuid primary key default gen_random_uuid(),
  category text not null,
  title text not null,
  image_url text not null,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

alter table public.gallery enable row level security;

drop policy if exists "Public can read gallery" on public.gallery;
create policy "Public can read gallery"
  on public.gallery for select
  using (true);

drop policy if exists "Authenticated can manage gallery" on public.gallery;
create policy "Authenticated can manage gallery"
  on public.gallery for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- ---------- STORAGE (bucket untuk foto produk & galeri) ----------
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do nothing;

drop policy if exists "Public read media" on storage.objects;
create policy "Public read media"
  on storage.objects for select
  using (bucket_id = 'media');

drop policy if exists "Authenticated upload media" on storage.objects;
create policy "Authenticated upload media"
  on storage.objects for insert
  with check (bucket_id = 'media' and auth.role() = 'authenticated');

drop policy if exists "Authenticated update media" on storage.objects;
create policy "Authenticated update media"
  on storage.objects for update
  using (bucket_id = 'media' and auth.role() = 'authenticated');

drop policy if exists "Authenticated delete media" on storage.objects;
create policy "Authenticated delete media"
  on storage.objects for delete
  using (bucket_id = 'media' and auth.role() = 'authenticated');

-- ---------- SEED DATA PRODUK ----------
insert into public.products (id, category, name, description, price_from, price_label) values
  ('undangan-pernikahan','undangan','Undangan Digital Pernikahan','Undangan pernikahan online dengan galeri foto, love story, RSVP, hitung mundur, peta lokasi, dan amplop digital.',75000,'Mulai Rp75.000'),
  ('undangan-khitan','undangan','Undangan Digital Khitanan','Undangan khitan dengan tema ceria, informasi acara lengkap, RSVP, dan galeri foto anak yang berulang tahun.',50000,'Mulai Rp50.000'),
  ('undangan-ulang-tahun','undangan','Undangan Digital Ulang Tahun','Undangan ulang tahun dari anak-anak hingga dewasa, tema dapat disesuaikan, lengkap dengan konfirmasi kehadiran.',40000,'Mulai Rp40.000'),
  ('undangan-lainnya','undangan','Undangan Acara Lainnya','Aqiqah, syukuran, wisuda, hingga acara kantor — desain disesuaikan dengan kebutuhan acara Anda.',45000,'Mulai Rp45.000'),
  ('sistem-umkm','sistem','Sistem Kasir / POS Sederhana','Sistem kasir untuk toko atau UMKM: input transaksi, manajemen stok dasar, dan laporan penjualan harian.',850000,'Mulai Rp850.000'),
  ('sistem-inventaris','sistem','Sistem Inventaris / Stok Barang','Pencatatan barang masuk-keluar, notifikasi stok menipis, dan riwayat pergerakan stok yang rapi.',950000,'Mulai Rp950.000'),
  ('sistem-pendaftaran','sistem','Sistem Pendaftaran Online','Formulir pendaftaran digital untuk sekolah, kursus, atau event — data otomatis tersimpan dan mudah direkap.',700000,'Mulai Rp700.000'),
  ('tugas-makalah','tugas','Bantuan Makalah & Laporan','Penyusunan makalah, laporan praktikum, dan tugas tertulis sesuai kaidah akademik dan format yang diminta.',35000,'Mulai Rp35.000'),
  ('tugas-presentasi','tugas','Presentasi & Slide Tugas','Slide presentasi tugas sekolah/kuliah yang rapi, mudah dipahami, dan enak dilihat saat presentasi.',30000,'Mulai Rp30.000'),
  ('tugas-akhir','tugas','Pendampingan Tugas Akhir/Skripsi','Bantuan pengetikan, format, dan penyusunan bab sesuai pedoman kampus untuk tugas akhir atau skripsi.',150000,'Mulai Rp150.000')
on conflict (id) do nothing;

-- ---------- SEED DATA LAYANAN ----------
insert into public.services (id, tag, title, description, features, testimonial_quote, testimonial_author, sort_order) values
  ('undangan','01 · UNDANGAN DIGITAL','Pernikahan, khitan, ulang tahun, dan acara lainnya.',
   'Undangan digital yang bisa dibagikan lewat WhatsApp atau media sosial, lengkap dengan RSVP, galeri foto, hitung mundur, dan peta lokasi acara.',
   '["Desain tema dapat disesuaikan dengan konsep acara","Fitur RSVP dan konfirmasi kehadiran otomatis","Bisa diakses tanpa install aplikasi tambahan","Revisi desain sebelum undangan final dikirim"]'::jsonb,
   'Tamu-tamu jadi lebih mudah konfirmasi kehadiran lewat undangan digitalnya.','Nama Klien — Pengantin, Jakarta',0),
  ('sistem','02 · SISTEM SEDERHANA','Sistem ringan untuk kebutuhan usaha sehari-hari.',
   'Kasir, inventaris, hingga formulir pendaftaran online — dibangun sederhana dan mudah dipakai tanpa perlu pelatihan panjang.',
   '["Antarmuka sederhana, mudah dipelajari tim Anda","Data tersimpan aman dan bisa diakses kapan saja","Laporan otomatis untuk membantu pengambilan keputusan","Pendampingan penggunaan setelah sistem selesai"]'::jsonb,
   'Pencatatan stok toko kami jadi jauh lebih rapi sejak pakai sistemnya.','Nama Klien — Pemilik Toko, Bandung',1),
  ('tugas','03 · TUGAS SEKOLAH & KULIAH','Makalah, laporan, slide, hingga tugas akhir.',
   'Dikerjakan sesuai instruksi dosen/guru dan format yang diminta, dengan target waktu yang jelas sejak awal.',
   '["Format mengikuti pedoman sekolah/kampus masing-masing","Konsultasi topik dan outline sebelum dikerjakan","Revisi jika ada bagian yang perlu disesuaikan","Kerahasiaan data dan tugas Anda terjaga"]'::jsonb,
   'Laporan praktikum selesai rapi dan tepat waktu, sangat membantu di tengah deadline.','Nama Klien — Mahasiswa, Yogyakarta',2)
on conflict (id) do nothing;

-- ============================================================
-- HAK AKSES DASAR (GRANT)
-- Row Level Security di atas menentukan BARIS mana yang boleh diakses,
-- tapi role tetap butuh izin dasar ke tabelnya dulu. Baris-baris di bawah
-- ini memastikan izin dasar tersebut selalu ada — aman dijalankan
-- berkali-kali, dan wajib ada supaya Admin Dashboard (role "authenticated")
-- tidak kena error "permission denied for table ...".
-- ============================================================

grant usage on schema public to anon, authenticated;

grant select on public.products, public.settings, public.services, public.gallery
  to anon;

grant insert on public.orders, public.messages
  to anon;

grant select, insert, update, delete
  on public.products, public.orders, public.messages, public.settings, public.services, public.gallery
  to authenticated;

grant usage on schema storage to anon, authenticated;
grant select on storage.objects to anon, authenticated;
grant insert, update, delete on storage.objects to authenticated;

-- ============================================================
-- SISTEM PRODUKSI UNDANGAN DIGITAL
-- Tabel untuk fitur pembuatan undangan digital di Admin Dashboard.
-- ============================================================

-- ---------- INVITATIONS (Undangan) ----------
create table if not exists public.invitations (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  theme text not null default 'javanese-elegant',
  event_type text not null default 'pernikahan' check (event_type in ('pernikahan','khitan','ulang_tahun','lainnya')),

  groom_name text not null,
  groom_full_name text,
  groom_parents text,
  bride_name text not null,
  bride_full_name text,
  bride_parents text,

  accent_color text not null default '#B8860B',
  cover_photo_url text,
  gallery jsonb not null default '[]'::jsonb,
  love_story jsonb not null default '[]'::jsonb,
  sessions jsonb not null default '[]'::jsonb,
  music_url text,
  gift_info jsonb not null default '[]'::jsonb,

  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.invitations enable row level security;

drop policy if exists "Public can read published invitations" on public.invitations;
create policy "Public can read published invitations"
  on public.invitations for select
  using (is_published = true);

drop policy if exists "Authenticated can manage invitations" on public.invitations;
create policy "Authenticated can manage invitations"
  on public.invitations for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- ---------- INVITATION GUESTS (daftar tamu privat utk broadcast WA) ----------
create table if not exists public.invitation_guests (
  id uuid primary key default gen_random_uuid(),
  invitation_id uuid not null references public.invitations(id) on delete cascade,
  name text not null,
  phone text,
  notified boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.invitation_guests enable row level security;

-- Sengaja TIDAK ada policy publik sama sekali di tabel ini — daftar tamu
-- (termasuk nomor HP) hanya boleh diakses tim admin yang login.
drop policy if exists "Authenticated can manage invitation guests" on public.invitation_guests;
create policy "Authenticated can manage invitation guests"
  on public.invitation_guests for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- ---------- INVITATION RSVPS (buku tamu publik) ----------
create table if not exists public.invitation_rsvps (
  id uuid primary key default gen_random_uuid(),
  invitation_id uuid not null references public.invitations(id) on delete cascade,
  name text not null,
  attendance text not null check (attendance in ('hadir','tidak_hadir','ragu')),
  guest_count int not null default 1,
  message text,
  created_at timestamptz not null default now()
);

alter table public.invitation_rsvps enable row level security;

drop policy if exists "Public can submit rsvp" on public.invitation_rsvps;
create policy "Public can submit rsvp"
  on public.invitation_rsvps for insert
  with check (true);

drop policy if exists "Public can read rsvp for guestbook" on public.invitation_rsvps;
create policy "Public can read rsvp for guestbook"
  on public.invitation_rsvps for select
  using (true);

drop policy if exists "Authenticated can manage rsvp" on public.invitation_rsvps;
create policy "Authenticated can manage rsvp"
  on public.invitation_rsvps for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

grant select, insert, update, delete
  on public.invitations, public.invitation_guests, public.invitation_rsvps
  to authenticated;

grant select on public.invitations to anon;
grant select, insert on public.invitation_rsvps to anon;

-- ---------- GUEST PASS / CHECK-IN (upgrade invitation_rsvps) ----------
alter table public.invitation_rsvps add column if not exists guest_code text;
alter table public.invitation_rsvps add column if not exists checked_in boolean not null default false;
alter table public.invitation_rsvps add column if not exists checked_in_at timestamptz;

-- ---------- FOTO MEMPELAI (upgrade invitations) ----------
alter table public.invitations add column if not exists groom_photo_url text;
alter table public.invitations add column if not exists bride_photo_url text;

-- ---------- ORNAMEN & BACKGROUND (upgrade invitations) ----------
alter table public.invitations add column if not exists ornament_url text;
alter table public.invitations add column if not exists background_photo_url text;
