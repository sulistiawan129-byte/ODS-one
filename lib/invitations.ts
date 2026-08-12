export type LoveStoryItem = {
  date: string;
  title: string;
  description: string;
};

export type InvitationSession = {
  label: string; // "Akad Nikah", "Resepsi Sesi 1", dst.
  date: string; // ISO date, e.g. 2026-12-20
  time_start: string; // "08:00"
  time_end: string; // "10:00"
  location: string;
  address: string;
  maps_url: string;
};

export type GiftInfo = {
  type: "bank" | "ewallet";
  label: string; // "BCA", "GoPay", dst.
  number: string;
  holder: string;
};

export type Invitation = {
  id: string;
  slug: string;
  theme: string;
  event_type: "pernikahan" | "khitan" | "ulang_tahun" | "lainnya";

  groom_name: string;
  groom_full_name: string | null;
  groom_parents: string | null;
  groom_photo_url: string | null;
  bride_name: string;
  bride_full_name: string | null;
  bride_parents: string | null;
  bride_photo_url: string | null;

  accent_color: string;
  cover_photo_url: string | null;
  background_photo_url: string | null;
  ornament_url: string | null;
  gallery: string[];
  love_story: LoveStoryItem[];
  sessions: InvitationSession[];
  music_url: string | null;
  gift_info: GiftInfo[];

  is_published: boolean;
  created_at: string;
  updated_at: string;
};

export type InvitationRsvp = {
  id: string;
  invitation_id: string;
  name: string;
  attendance: "hadir" | "tidak_hadir" | "ragu";
  guest_count: number;
  message: string | null;
  guest_code: string | null;
  checked_in: boolean;
  checked_in_at: string | null;
  created_at: string;
};

export type InvitationGuest = {
  id: string;
  invitation_id: string;
  name: string;
  phone: string | null;
  notified: boolean;
  created_at: string;
};

export const emptyInvitation: Omit<Invitation, "id" | "created_at" | "updated_at"> = {
  slug: "",
  theme: "javanese-elegant",
  event_type: "pernikahan",
  groom_name: "",
  groom_full_name: "",
  groom_parents: "",
  groom_photo_url: null,
  bride_name: "",
  bride_full_name: "",
  bride_parents: "",
  bride_photo_url: null,
  accent_color: "#B8860B",
  cover_photo_url: null,
  background_photo_url: null,
  ornament_url: null,
  gallery: [],
  love_story: [],
  sessions: [],
  music_url: null,
  gift_info: [],
  is_published: false,
};

export function slugify(text: string) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function formatTanggalIndonesia(dateStr: string) {
  if (!dateStr) return "";
  const bulan = [
    "Januari","Februari","Maret","April","Mei","Juni",
    "Juli","Agustus","September","Oktober","November","Desember",
  ];
  const [y, m, d] = dateStr.split("-").map(Number);
  if (!y || !m || !d) return dateStr;
  return `${d} ${bulan[m - 1]} ${y}`;
}

// Label jenis acara dalam Bahasa Indonesia — dipakai di pesan WA broadcast
// dan teks halaman undangan publik supaya konsisten mengikuti event_type,
// bukan hardcode "pernikahan" di mana-mana.
export const eventTypeLabelID: Record<Invitation["event_type"], string> = {
  pernikahan: "pernikahan",
  khitan: "khitanan",
  ulang_tahun: "ulang tahun",
  lainnya: "acara",
};

// Versi bahasa Inggris untuk teks bertema formal di halaman undangan
// (mis. kicker "The Wedding Of").
export const eventTypeLabelEN: Record<Invitation["event_type"], string> = {
  pernikahan: "The Wedding",
  khitan: "The Circumcision",
  ulang_tahun: "The Birthday",
  lainnya: "The Celebration",
};
