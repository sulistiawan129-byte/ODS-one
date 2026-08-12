"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabaseBrowser } from "@/lib/supabaseBrowser";
import { deleteMediaFile } from "@/lib/storage";
import type { Invitation } from "@/lib/invitations";
import { themeCatalog } from "@/components/themes/registry";

const eventLabel: Record<string, string> = {
  pernikahan: "Pernikahan",
  khitan: "Khitanan",
  ulang_tahun: "Ulang Tahun",
  lainnya: "Lainnya",
};

export default function UndanganListClient() {
  const [items, setItems] = useState<Invitation[]>([]);
  const [loading, setLoading] = useState(true);
  const siteUrl = typeof window !== "undefined" ? window.location.origin : "";

  async function load() {
    setLoading(true);
    const supabase = supabaseBrowser();
    const { data } = await supabase.from("invitations").select("*").order("created_at", { ascending: false });
    setItems((data as Invitation[]) || []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function togglePublish(inv: Invitation) {
    const supabase = supabaseBrowser();
    const { error } = await supabase.from("invitations").update({ is_published: !inv.is_published }).eq("id", inv.id);
    if (error) {
      alert("Gagal mengubah status publikasi: " + error.message);
      return;
    }
    load();
  }

  async function handleDelete(id: string) {
    if (!confirm("Hapus undangan ini beserta data RSVP-nya? Tindakan ini tidak bisa dibatalkan.")) return;
    const supabase = supabaseBrowser();
    const target = items.find((inv) => inv.id === id);
    const { error } = await supabase.from("invitations").delete().eq("id", id);
    if (error) {
      alert("Gagal menghapus undangan: " + error.message);
      return;
    }
    // Bersihkan semua file media yang terkait supaya tidak menumpuk di storage.
    if (target) {
      [target.cover_photo_url, target.groom_photo_url, target.bride_photo_url, target.music_url, target.background_photo_url, target.ornament_url]
        .filter(Boolean)
        .forEach((url) => deleteMediaFile(url));
      target.gallery.forEach((url) => deleteMediaFile(url));
    }
    load();
  }

  return (
    <div>
      <div className="mb-6 flex justify-end">
        <Link
          href="/admin/undangan/new"
          className="rounded-full bg-gradient-to-br from-indigo to-[#5c4de0] px-5 py-2.5 text-sm font-semibold text-white"
        >
          + Buat Undangan Baru
        </Link>
      </div>

      {loading ? (
        <p className="text-sm text-text-dim">Memuat...</p>
      ) : items.length === 0 ? (
        <p className="text-sm text-text-dim">Belum ada undangan. Klik &quot;Buat Undangan Baru&quot; untuk mulai.</p>
      ) : (
        <div className="space-y-3">
          {items.map((inv) => (
            <div key={inv.id} className="rounded-2xl border border-border bg-surface p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-semibold">
                    {inv.groom_name} &amp; {inv.bride_name}
                  </p>
                  <p className="text-xs text-text-dim">
                    {eventLabel[inv.event_type]} · {themeCatalog.find((t) => t.id === inv.theme)?.name || inv.theme} ·{" "}
                    <span className={inv.is_published ? "text-emerald-400" : "text-text-dimmer"}>
                      {inv.is_published ? "Terpublikasi" : "Draf"}
                    </span>
                  </p>
                  {inv.is_published && (
                    <a
                      href={`/u/${inv.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 inline-block text-xs text-gold hover:underline"
                    >
                      {siteUrl}/u/{inv.slug} ↗
                    </a>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  <Link
                    href={`/u/${inv.slug}`}
                    target="_blank"
                    className="rounded-full border border-border-hi px-3 py-1.5 text-xs font-semibold"
                  >
                    Pratinjau
                  </Link>
                  <Link
                    href={`/admin/undangan/${inv.id}`}
                    className="rounded-full border border-border-hi px-3 py-1.5 text-xs font-semibold hover:border-gold hover:text-gold"
                  >
                    Edit
                  </Link>
                  <Link
                    href={`/admin/undangan/${inv.id}/tamu`}
                    className="rounded-full border border-border-hi px-3 py-1.5 text-xs font-semibold hover:border-gold hover:text-gold"
                  >
                    Tamu &amp; WA
                  </Link>
                  <button
                    onClick={() => togglePublish(inv)}
                    className="rounded-full border border-border-hi px-3 py-1.5 text-xs font-semibold hover:border-emerald-400 hover:text-emerald-400"
                  >
                    {inv.is_published ? "Jadikan Draf" : "Publikasikan"}
                  </button>
                  <button
                    onClick={() => handleDelete(inv.id)}
                    className="rounded-full border border-border-hi px-3 py-1.5 text-xs font-semibold hover:border-red-400 hover:text-red-300"
                  >
                    Hapus
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
