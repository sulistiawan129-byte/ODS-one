-- ============================================================
-- ONE DIGITAL SOLUTION — Skema Database Supabase
-- Jalankan file ini di Supabase Dashboard > SQL Editor > New query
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
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.products enable row level security;

-- Publik boleh membaca produk yang aktif saja
create policy "Public can read active products"
  on public.products for select
  using (is_active = true);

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

-- Publik (anon) boleh membuat pesanan, tapi TIDAK boleh membaca data pesanan.
-- Pembacaan hanya dilakukan lewat service role key di server (API route).
create policy "Public can insert orders"
  on public.orders for insert
  with check (true);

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

create policy "Public can insert messages"
  on public.messages for insert
  with check (true);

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
