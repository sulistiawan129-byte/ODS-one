import { createClient } from "@supabase/supabase-js";

// Client publik (anon key) — aman dipakai di server component untuk baca data
// (mis. daftar produk) karena hanya punya akses sesuai Row Level Security (RLS).
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const supabase =
  supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey)
    : null;
