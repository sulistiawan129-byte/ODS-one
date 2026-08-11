import { createClient } from "@supabase/supabase-js";

// PENTING: file ini HANYA boleh diimpor dari kode server (API routes / route.ts).
// Jangan pernah diimpor dari komponen dengan "use client", karena service role key
// punya akses penuh dan melewati Row Level Security.
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

export const supabaseAdmin =
  supabaseUrl && serviceRoleKey
    ? createClient(supabaseUrl, serviceRoleKey, {
        auth: { persistSession: false },
      })
    : null;
