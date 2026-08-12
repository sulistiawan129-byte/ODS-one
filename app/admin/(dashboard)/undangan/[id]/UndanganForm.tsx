"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabaseBrowser } from "@/lib/supabaseBrowser";
import ImageUploader from "@/components/admin/ImageUploader";
import AudioUploader from "@/components/admin/AudioUploader";
import { deleteMediaFile } from "@/lib/storage";
import { themeCatalog } from "@/components/themes/registry";
import {
  emptyInvitation,
  slugify,
  type Invitation,
  type LoveStoryItem,
  type InvitationSession,
  type GiftInfo,
} from "@/lib/invitations";

export default function UndanganForm({ invitationId }: { invitationId: string }) {
  const router = useRouter();
  const isNew = invitationId === "new";
  const [form, setForm] = useState<typeof emptyInvitation>(emptyInvitation);
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [slugTouched, setSlugTouched] = useState(false);
  const [originalCover, setOriginalCover] = useState<string | null>(null);
  const [originalBackground, setOriginalBackground] = useState<string | null>(null);
  const [originalOrnament, setOriginalOrnament] = useState<string | null>(null);
  const [pendingRemovedGallery, setPendingRemovedGallery] = useState<string[]>([]);
  const [isDirty, setIsDirty] = useState(false);
  const [originalGroomPhoto, setOriginalGroomPhoto] = useState<string | null>(null);
  const [originalBridePhoto, setOriginalBridePhoto] = useState<string | null>(null);
  const [originalMusic, setOriginalMusic] = useState<string | null>(null);

  useEffect(() => {
    if (isNew) return;
    (async () => {
      const supabase = supabaseBrowser();
      const { data } = await supabase.from("invitations").select("*").eq("id", invitationId).single();
      if (data) {
        setForm(data as Invitation);
        setOriginalCover((data as Invitation).cover_photo_url);
        setOriginalBackground((data as Invitation).background_photo_url);
        setOriginalOrnament((data as Invitation).ornament_url);
        setOriginalGroomPhoto((data as Invitation).groom_photo_url);
        setOriginalBridePhoto((data as Invitation).bride_photo_url);
        setOriginalMusic((data as Invitation).music_url);
        setSlugTouched(true);
      }
      setLoading(false);
    })();
  }, [invitationId, isNew]);

  useEffect(() => {
    if (isNew && !slugTouched) {
      setForm((f) => ({ ...f, slug: slugify(`${f.groom_name}-${f.bride_name}`) }));
    }
  }, [form.groom_name, form.bride_name, isNew, slugTouched]);

  // Cegah kehilangan perubahan yang belum disimpan (termasuk foto yang sudah
  // terupload) kalau admin tidak sengaja menutup tab atau navigasi keluar.
  useEffect(() => {
    function handleBeforeUnload(e: BeforeUnloadEvent) {
      if (!isDirty) return;
      e.preventDefault();
      e.returnValue = "";
    }
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty]);

  function update<K extends keyof typeof emptyInvitation>(key: K, value: (typeof emptyInvitation)[K]) {
    setForm((f) => ({ ...f, [key]: value }));
    setIsDirty(true);
  }

  // ---- Sessions ----
  function addSession() {
    const s: InvitationSession = { label: "", date: "", time_start: "", time_end: "", location: "", address: "", maps_url: "" };
    update("sessions", [...form.sessions, s]);
  }
  function updateSession(i: number, field: keyof InvitationSession, value: string) {
    const next = [...form.sessions];
    next[i] = { ...next[i], [field]: value };
    update("sessions", next);
  }
  function removeSession(i: number) {
    update("sessions", form.sessions.filter((_, idx) => idx !== i));
  }

  // ---- Love story ----
  function addStory() {
    const s: LoveStoryItem = { date: "", title: "", description: "" };
    update("love_story", [...form.love_story, s]);
  }
  function updateStory(i: number, field: keyof LoveStoryItem, value: string) {
    const next = [...form.love_story];
    next[i] = { ...next[i], [field]: value };
    update("love_story", next);
  }
  function removeStory(i: number) {
    update("love_story", form.love_story.filter((_, idx) => idx !== i));
  }

  // ---- Gift info ----
  function addGift() {
    const g: GiftInfo = { type: "bank", label: "", number: "", holder: "" };
    update("gift_info", [...form.gift_info, g]);
  }
  function updateGift(i: number, field: keyof GiftInfo, value: string) {
    const next = [...form.gift_info];
    next[i] = { ...next[i], [field]: value } as GiftInfo;
    update("gift_info", next);
  }
  function removeGift(i: number) {
    update("gift_info", form.gift_info.filter((_, idx) => idx !== i));
  }

  // ---- Gallery ----
  function addGalleryImage(url: string) {
    if (form.gallery.length >= 5) return;
    update("gallery", [...form.gallery, url]);
  }
  function removeGalleryImage(i: number) {
    const url = form.gallery[i];
    update("gallery", form.gallery.filter((_, idx) => idx !== i));
    setPendingRemovedGallery((prev) => [...prev, url]);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSaved(false);
    const supabase = supabaseBrowser();

    const payload = { ...form, slug: slugify(form.slug) };

    if (isNew) {
      const { data, error } = await supabase.from("invitations").insert(payload).select().single();
      setSaving(false);
      if (error) {
        if (error.code === "23505" || error.message.includes("duplicate key")) {
          setError(`Link "/u/${payload.slug}" sudah dipakai undangan lain. Ubah dulu link-nya, lalu simpan lagi.`);
        } else {
          setError(error.message);
        }
        return;
      }
      if (pendingRemovedGallery.length > 0) {
        pendingRemovedGallery.forEach((url) => deleteMediaFile(url));
      }
      setIsDirty(false);
      router.push(`/admin/undangan/${data.id}`);
      return;
    }

    const { error } = await supabase.from("invitations").update(payload).eq("id", invitationId);
    setSaving(false);
    if (error) {
      if (error.code === "23505" || error.message.includes("duplicate key")) {
        setError(`Link "/u/${payload.slug}" sudah dipakai undangan lain. Ubah dulu link-nya, lalu simpan lagi.`);
      } else {
        setError(error.message);
      }
      return;
    }
    if (originalCover && originalCover !== form.cover_photo_url) {
      deleteMediaFile(originalCover);
    }
    if (originalGroomPhoto && originalGroomPhoto !== form.groom_photo_url) {
      deleteMediaFile(originalGroomPhoto);
    }
    if (originalBridePhoto && originalBridePhoto !== form.bride_photo_url) {
      deleteMediaFile(originalBridePhoto);
    }
    if (originalMusic && originalMusic !== form.music_url) {
      deleteMediaFile(originalMusic);
    }
    if (originalBackground && originalBackground !== form.background_photo_url) {
      deleteMediaFile(originalBackground);
    }
    if (originalOrnament && originalOrnament !== form.ornament_url) {
      deleteMediaFile(originalOrnament);
    }
    if (pendingRemovedGallery.length > 0) {
      pendingRemovedGallery.forEach((url) => deleteMediaFile(url));
      setPendingRemovedGallery([]);
    }
    setOriginalCover(form.cover_photo_url);
    setOriginalGroomPhoto(form.groom_photo_url);
    setOriginalBridePhoto(form.bride_photo_url);
    setOriginalMusic(form.music_url);
    setOriginalBackground(form.background_photo_url);
    setOriginalOrnament(form.ornament_url);
    setIsDirty(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  if (loading) return <p className="text-sm text-text-dim">Memuat...</p>;

  return (
    <form onSubmit={handleSave} className="max-w-3xl space-y-8">
      {/* INFO DASAR */}
      <Section title="Info Dasar">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Tema">
            <select value={form.theme} onChange={(e) => update("theme", e.target.value)} className="input">
              {themeCatalog.map((t) => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </select>
          </Field>
          <Field label="Jenis Acara">
            <select value={form.event_type} onChange={(e) => update("event_type", e.target.value as any)} className="input">
              <option value="pernikahan">Pernikahan</option>
              <option value="khitan">Khitanan</option>
              <option value="ulang_tahun">Ulang Tahun</option>
              <option value="lainnya">Lainnya</option>
            </select>
          </Field>
          <Field label="Link Undangan (slug)" className="sm:col-span-2">
            <div className="flex items-center gap-2">
              <span className="whitespace-nowrap text-xs text-text-dimmer">/u/</span>
              <input
                value={form.slug}
                onChange={(e) => { setSlugTouched(true); update("slug", slugify(e.target.value)); }}
                className="input"
              />
            </div>
          </Field>
          <Field label="Warna Aksen">
            <input
              type="color"
              value={form.accent_color}
              onChange={(e) => update("accent_color", e.target.value)}
              className="h-11 w-full rounded-lg border border-border-hi bg-surface-hi"
            />
          </Field>
          <Field label="Status">
            <label className="mt-2 flex items-center gap-2 text-sm text-text-dim">
              <input
                type="checkbox"
                checked={form.is_published}
                onChange={(e) => update("is_published", e.target.checked)}
              />
              Publikasikan (tampil di link publik)
            </label>
          </Field>
        </div>
      </Section>

      {/* MEMPELAI */}
      <Section title="Mempelai">
        <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <span className="mb-1.5 block text-sm text-text-dim">Foto Mempelai Pria</span>
            <ImageUploader
              currentUrl={form.groom_photo_url}
              folder="invitations/groom"
              onUploaded={(url) => update("groom_photo_url", url)}
            />
          </div>
          <div>
            <span className="mb-1.5 block text-sm text-text-dim">Foto Mempelai Wanita</span>
            <ImageUploader
              currentUrl={form.bride_photo_url}
              folder="invitations/bride"
              onUploaded={(url) => update("bride_photo_url", url)}
            />
          </div>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Nama Panggilan Mempelai Pria">
            <input required value={form.groom_name} onChange={(e) => update("groom_name", e.target.value)} className="input" />
          </Field>
          <Field label="Nama Panggilan Mempelai Wanita">
            <input required value={form.bride_name} onChange={(e) => update("bride_name", e.target.value)} className="input" />
          </Field>
          <Field label="Nama Lengkap Mempelai Pria">
            <input value={form.groom_full_name || ""} onChange={(e) => update("groom_full_name", e.target.value)} className="input" />
          </Field>
          <Field label="Nama Lengkap Mempelai Wanita">
            <input value={form.bride_full_name || ""} onChange={(e) => update("bride_full_name", e.target.value)} className="input" />
          </Field>
          <Field label="Putra dari (Orang Tua Pria)">
            <input value={form.groom_parents || ""} onChange={(e) => update("groom_parents", e.target.value)} className="input" />
          </Field>
          <Field label="Putri dari (Orang Tua Wanita)">
            <input value={form.bride_parents || ""} onChange={(e) => update("bride_parents", e.target.value)} className="input" />
          </Field>
        </div>
      </Section>

      {/* MUSIK */}
      <Section title="Musik Latar (opsional)">
        <p className="mb-3 text-xs text-text-dim">
          Kalau tidak diupload, undangan otomatis pakai nada ambient bawaan (aman hak cipta).
          Upload di sini untuk pakai lagu pilihan sendiri.
        </p>
        <AudioUploader
          currentUrl={form.music_url}
          onUploaded={(url) => update("music_url", url)}
          onRemoved={() => update("music_url", null)}
        />
      </Section>

      {/* COVER & GALERI */}
      <Section title="Foto Sampul & Galeri">
        <div className="mb-5">
          <span className="mb-1.5 block text-sm text-text-dim">Foto Sampul</span>
          <ImageUploader currentUrl={form.cover_photo_url} folder="invitations/cover" onUploaded={(url) => update("cover_photo_url", url)} />
        </div>
        <div>
          <span className="mb-1.5 block text-sm text-text-dim">
            Galeri Foto <span className="text-text-dimmer">({form.gallery.length}/5)</span>
          </span>
          <div className="mb-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
            {form.gallery.map((url, i) => (
              <div key={i} className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={url} alt="" className="h-20 w-full rounded-lg object-cover" />
                <button
                  type="button"
                  onClick={() => removeGalleryImage(i)}
                  className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/70 text-xs text-white"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
          {form.gallery.length < 5 ? (
            <ImageUploader folder="invitations/gallery" onUploaded={addGalleryImage} />
          ) : (
            <p className="rounded-lg border border-dashed border-border-hi px-4 py-3 text-center text-xs text-text-dimmer">
              Sudah mencapai maksimal 5 foto. Hapus salah satu untuk mengganti.
            </p>
          )}
        </div>
      </Section>

      {/* TAMPILAN & ORNAMEN */}
      <Section title="Tampilan & Ornamen">
        <div className="mb-5">
          <span className="mb-1.5 block text-sm text-text-dim">Foto Latar Halaman</span>
          <p className="mb-2 text-xs text-text-dimmer">
            Tampil samar di belakang semua bagian undangan (selain halaman sampul) supaya tidak polos.
            Gunakan foto yang berbeda dari foto sampul biar ada variasi.
          </p>
          <ImageUploader
            currentUrl={form.background_photo_url}
            folder="invitations/background"
            onUploaded={(url) => update("background_photo_url", url)}
          />
        </div>
        <div>
          <span className="mb-1.5 block text-sm text-text-dim">Ornamen Sudut Halaman</span>
          <p className="mb-2 text-xs text-text-dimmer">
            Gambar dekorasi kecil (idealnya PNG transparan) yang tampil di sudut kiri &amp; kanan atas
            tiap bagian. Kosongkan untuk tidak pakai ornamen.
          </p>
          <ImageUploader
            currentUrl={form.ornament_url}
            folder="invitations/ornament"
            onUploaded={(url) => update("ornament_url", url)}
          />
        </div>
      </Section>

      {/* SESI ACARA */}
      <Section title="Waktu & Tempat Acara">
        <div className="space-y-4">
          {form.sessions.map((s, i) => (
            <div key={i} className="rounded-xl border border-border p-4">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-semibold text-text-dimmer">Sesi {i + 1}</span>
                <button type="button" onClick={() => removeSession(i)} className="text-xs text-red-300 hover:underline">Hapus</button>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input placeholder="Label (mis. Akad Nikah)" value={s.label} onChange={(e) => updateSession(i, "label", e.target.value)} className="input" />
                <input type="date" value={s.date} onChange={(e) => updateSession(i, "date", e.target.value)} className="input" />
                <input type="time" placeholder="Jam mulai" value={s.time_start} onChange={(e) => updateSession(i, "time_start", e.target.value)} className="input" />
                <input type="time" placeholder="Jam selesai" value={s.time_end} onChange={(e) => updateSession(i, "time_end", e.target.value)} className="input" />
                <input placeholder="Nama lokasi" value={s.location} onChange={(e) => updateSession(i, "location", e.target.value)} className="input sm:col-span-2" />
                <input placeholder="Alamat lengkap" value={s.address} onChange={(e) => updateSession(i, "address", e.target.value)} className="input sm:col-span-2" />
                <input placeholder="Link Google Maps" value={s.maps_url} onChange={(e) => updateSession(i, "maps_url", e.target.value)} className="input sm:col-span-2" />
              </div>
            </div>
          ))}
          <button type="button" onClick={addSession} className="text-xs font-semibold text-gold hover:underline">+ Tambah Sesi Acara</button>
        </div>
      </Section>

      {/* LOVE STORY */}
      <Section title="Kisah Cinta (opsional)">
        <div className="space-y-4">
          {form.love_story.map((s, i) => (
            <div key={i} className="rounded-xl border border-border p-4">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-semibold text-text-dimmer">Momen {i + 1}</span>
                <button type="button" onClick={() => removeStory(i)} className="text-xs text-red-300 hover:underline">Hapus</button>
              </div>
              <div className="grid grid-cols-1 gap-3">
                <input placeholder="Tanggal/Tahun (mis. 2021)" value={s.date} onChange={(e) => updateStory(i, "date", e.target.value)} className="input" />
                <input placeholder="Judul (mis. Pertama Bertemu)" value={s.title} onChange={(e) => updateStory(i, "title", e.target.value)} className="input" />
                <textarea placeholder="Cerita singkat" rows={2} value={s.description} onChange={(e) => updateStory(i, "description", e.target.value)} className="input resize-none" />
              </div>
            </div>
          ))}
          <button type="button" onClick={addStory} className="text-xs font-semibold text-gold hover:underline">+ Tambah Momen</button>
        </div>
      </Section>

      {/* DIGITAL GIFT */}
      <Section title="Tanda Kasih / Amplop Digital (opsional)">
        <div className="space-y-4">
          {form.gift_info.map((g, i) => (
            <div key={i} className="rounded-xl border border-border p-4">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-semibold text-text-dimmer">Rekening {i + 1}</span>
                <button type="button" onClick={() => removeGift(i)} className="text-xs text-red-300 hover:underline">Hapus</button>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <select value={g.type} onChange={(e) => updateGift(i, "type", e.target.value)} className="input">
                  <option value="bank">Rekening Bank</option>
                  <option value="ewallet">E-Wallet</option>
                </select>
                <input placeholder="Nama Bank/E-Wallet" value={g.label} onChange={(e) => updateGift(i, "label", e.target.value)} className="input" />
                <input placeholder="Nomor Rekening/HP" value={g.number} onChange={(e) => updateGift(i, "number", e.target.value)} className="input" />
                <input placeholder="Atas Nama" value={g.holder} onChange={(e) => updateGift(i, "holder", e.target.value)} className="input" />
              </div>
            </div>
          ))}
          <button type="button" onClick={addGift} className="text-xs font-semibold text-gold hover:underline">+ Tambah Rekening</button>
        </div>
      </Section>

      {error && <p className="rounded-lg bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</p>}

      <div className="flex items-center gap-4">
        <button
          type="submit"
          disabled={saving}
          className="rounded-full bg-gradient-to-br from-indigo to-[#5c4de0] px-7 py-3 text-sm font-semibold text-white disabled:opacity-60"
        >
          {saving ? "Menyimpan..." : isNew ? "Buat Undangan" : "Simpan Perubahan"}
        </button>
        {saved && <span className="text-xs text-emerald-400">Tersimpan ✓</span>}
        {!saved && isDirty && !saving && (
          <span className="text-xs text-amber-400">● Ada perubahan belum disimpan</span>
        )}
        {!isNew && (
          <Link href={`/u/${form.slug}`} target="_blank" className="text-xs text-gold hover:underline">
            Lihat Pratinjau ↗
          </Link>
        )}
      </div>
    </form>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-6">
      <h2 className="mb-5 font-display text-lg font-semibold">{title}</h2>
      {children}
    </div>
  );
}

function Field({ label, children, className = "" }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={`block text-sm ${className}`}>
      <span className="mb-1.5 block text-text-dim">{label}</span>
      {children}
    </label>
  );
}
