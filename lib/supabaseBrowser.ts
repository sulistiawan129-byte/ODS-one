"use client";

import { createBrowserClient } from "@supabase/ssr";

// Client Supabase untuk dipakai di komponen client (mis. halaman Admin
// Dashboard). Session login tersimpan lewat cookie (bukan localStorage)
// supaya konsisten dengan middleware.ts yang membaca sesi di server.
export function supabaseBrowser() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
