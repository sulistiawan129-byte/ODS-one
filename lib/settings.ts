import { supabase } from "@/lib/supabaseClient";

export type SiteSettings = {
  site_name: string;
  whatsapp: string;
  email: string;
  address: string;
  instagram: string | null;
};

export const fallbackSettings: SiteSettings = {
  site_name: "ONE DIGITAL SOLUTION",
  whatsapp: "6281234567890",
  email: "hello@onedigitalsolution.id",
  address: "Jakarta, Indonesia",
  instagram: null,
};

// Dipanggil dari server component (layout / halaman) untuk mengambil data
// kontak & alamat yang bisa diubah dari Admin Dashboard. Fallback dipakai
// kalau Supabase belum dikonfigurasi atau baris "settings" belum ada.
export async function getSettings(): Promise<SiteSettings> {
  if (!supabase) return fallbackSettings;
  try {
    const { data, error } = await supabase
      .from("settings")
      .select("site_name, whatsapp, email, address, instagram")
      .eq("id", "main")
      .single();
    if (error || !data) return fallbackSettings;
    return data as SiteSettings;
  } catch {
    return fallbackSettings;
  }
}

export function waLink(whatsapp: string, text?: string) {
  const clean = whatsapp.replace(/[^0-9]/g, "");
  const msg = text ? `?text=${encodeURIComponent(text)}` : "";
  return `https://wa.me/${clean}${msg}`;
}
