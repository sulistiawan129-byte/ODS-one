import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

// Client Supabase untuk dipakai di server component (mis. layout admin)
// untuk membaca sesi login user yang sedang aktif.
export function supabaseServer() {
  const cookieStore = cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value;
        },
        set() {
          // No-op: penulisan cookie di server component ditangani middleware.
        },
        remove() {
          // No-op: penghapusan cookie di server component ditangani middleware.
        },
      },
    }
  );
}
