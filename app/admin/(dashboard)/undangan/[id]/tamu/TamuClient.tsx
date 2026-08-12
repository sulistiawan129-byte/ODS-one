"use client";

import { useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabaseBrowser";
import type { Invitation, InvitationGuest, InvitationRsvp } from "@/lib/invitations";
import { eventTypeLabelID } from "@/lib/invitations";

export default function TamuClient({ invitationId }: { invitationId: string }) {
  const [invitation, setInvitation] = useState<Invitation | null>(null);
  const [guests, setGuests] = useState<InvitationGuest[]>([]);
  const [rsvps, setRsvps] = useState<InvitationRsvp[]>([]);
  const [loading, setLoading] = useState(true);
  const [newGuest, setNewGuest] = useState({ name: "", phone: "" });
  const [bulkText, setBulkText] = useState("");
  const [tab, setTab] = useState<"tamu" | "rsvp">("tamu");
  const siteUrl = typeof window !== "undefined" ? window.location.origin : "";

  async function load() {
    setLoading(true);
    const supabase = supabaseBrowser();
    const [{ data: inv }, { data: g }, { data: r }] = await Promise.all([
      supabase.from("invitations").select("*").eq("id", invitationId).single(),
      supabase.from("invitation_guests").select("*").eq("invitation_id", invitationId).order("created_at"),
      supabase.from("invitation_rsvps").select("*").eq("invitation_id", invitationId).order("created_at", { ascending: false }),
    ]);
    setInvitation(inv as Invitation);
    setGuests((g as InvitationGuest[]) || []);
    setRsvps((r as InvitationRsvp[]) || []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, [invitationId]);

  async function addGuest(e: React.FormEvent) {
    e.preventDefault();
    if (!newGuest.name.trim()) return;
    const supabase = supabaseBrowser();
    const { error } = await supabase.from("invitation_guests").insert({
      invitation_id: invitationId,
      name: newGuest.name,
      phone: newGuest.phone || null,
    });
    if (error) {
      alert("Gagal menambah tamu: " + error.message);
      return;
    }
    setNewGuest({ name: "", phone: "" });
    load();
  }

  async function addBulk() {
    // Format: satu baris per tamu -> "Nama, 08xxxxxxxxxx" (nomor opsional)
    const lines = bulkText.split("\n").map((l) => l.trim()).filter(Boolean);
    if (lines.length === 0) return;
    const supabase = supabaseBrowser();
    const rows = lines.map((line) => {
      const [name, phone] = line.split(",").map((s) => s.trim());
      return { invitation_id: invitationId, name, phone: phone || null };
    });
    const { error } = await supabase.from("invitation_guests").insert(rows);
    if (error) {
      alert("Gagal menambah tamu: " + error.message);
      return;
    }
    setBulkText("");
    load();
  }

  async function removeGuest(id: string) {
    const supabase = supabaseBrowser();
    const { error } = await supabase.from("invitation_guests").delete().eq("id", id);
    if (error) {
      alert("Gagal menghapus tamu: " + error.message);
      return;
    }
    load();
  }

  function guestLink(name: string) {
    return `${siteUrl}/u/${invitation?.slug}?to=${encodeURIComponent(name)}`;
  }

  function waMessage(guest: InvitationGuest) {
    if (!invitation) return "";
    const jenis = eventTypeLabelID[invitation.event_type] || "acara";
    const text = `Assalamu'alaikum Bapak/Ibu/Saudara/i ${guest.name},\n\nDengan hormat kami mengundang untuk hadir di acara ${jenis} kami:\n${invitation.groom_name} & ${invitation.bride_name}\n\nBerikut undangan digital kami, mohon kehadiran & doa restunya 🙏\n${guestLink(guest.name)}`;
    return encodeURIComponent(text);
  }

  function waLink(guest: InvitationGuest) {
    let clean = guest.phone ? guest.phone.replace(/[^0-9]/g, "") : "";
    if (clean) {
      if (clean.startsWith("0")) clean = "62" + clean.slice(1);
      else if (!clean.startsWith("62")) clean = "62" + clean;
    }
    return clean ? `https://wa.me/${clean}?text=${waMessage(guest)}` : `https://wa.me/?text=${waMessage(guest)}`;
  }

  async function markNotified(id: string, notified: boolean) {
    const supabase = supabaseBrowser();
    const { error } = await supabase.from("invitation_guests").update({ notified }).eq("id", id);
    if (error) {
      alert("Gagal menyimpan status kirim: " + error.message);
      return;
    }
    setGuests((prev) => prev.map((g) => (g.id === id ? { ...g, notified } : g)));
  }

  async function toggleCheckedIn(id: string, checked: boolean) {
    const supabase = supabaseBrowser();
    const { error } = await supabase
      .from("invitation_rsvps")
      .update({ checked_in: checked, checked_in_at: checked ? new Date().toISOString() : null })
      .eq("id", id);
    if (error) {
      alert("Gagal menyimpan status check-in: " + error.message);
      return;
    }
    setRsvps((prev) => prev.map((r) => (r.id === id ? { ...r, checked_in: checked } : r)));
  }

  if (loading) return <p className="text-sm text-text-dim">Memuat...</p>;
  if (!invitation) return <p className="text-sm text-text-dim">Undangan tidak ditemukan.</p>;

  return (
    <div>
      <div className="mb-6 flex gap-2">
        <button
          onClick={() => setTab("tamu")}
          className={`rounded-full border px-4 py-2 text-xs font-semibold ${tab === "tamu" ? "border-gold text-gold" : "border-border-hi text-text-dim"}`}
        >
          Daftar Tamu ({guests.length})
        </button>
        <button
          onClick={() => setTab("rsvp")}
          className={`rounded-full border px-4 py-2 text-xs font-semibold ${tab === "rsvp" ? "border-gold text-gold" : "border-border-hi text-text-dim"}`}
        >
          RSVP Masuk ({rsvps.length})
        </button>
      </div>

      {tab === "tamu" && (
        <div>
          <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-border bg-surface p-5">
              <h3 className="mb-3 text-sm font-semibold">Tambah Tamu Satu-satu</h3>
              <form onSubmit={addGuest} className="space-y-3">
                <input
                  placeholder="Nama tamu"
                  value={newGuest.name}
                  onChange={(e) => setNewGuest({ ...newGuest, name: e.target.value })}
                  className="input"
                />
                <input
                  placeholder="No. WhatsApp (opsional, 08xx)"
                  value={newGuest.phone}
                  onChange={(e) => setNewGuest({ ...newGuest, phone: e.target.value })}
                  className="input"
                />
                <button type="submit" className="w-full rounded-full bg-surface-hi py-2.5 text-xs font-semibold hover:border hover:border-gold">
                  Tambah Tamu
                </button>
              </form>
            </div>

            <div className="rounded-2xl border border-border bg-surface p-5">
              <h3 className="mb-3 text-sm font-semibold">Tambah Banyak Sekaligus</h3>
              <p className="mb-2 text-[11px] text-text-dimmer">
                Satu baris per tamu, format: <code>Nama, 08xxxxxxxxxx</code> (nomor opsional)
              </p>
              <textarea
                rows={4}
                placeholder={"Budi Santoso, 081234567890\nIbu Ani"}
                value={bulkText}
                onChange={(e) => setBulkText(e.target.value)}
                className="input resize-none"
              />
              <button onClick={addBulk} className="mt-3 w-full rounded-full bg-surface-hi py-2.5 text-xs font-semibold hover:border hover:border-gold">
                Tambah Semua
              </button>
            </div>
          </div>

          {!invitation.is_published && (
            <p className="mb-4 rounded-lg bg-amber-400/10 px-4 py-2.5 text-xs text-amber-300">
              Undangan ini masih draf. Publikasikan dulu di menu Edit sebelum mengirim link ke tamu.
            </p>
          )}

          <div className="space-y-2">
            {guests.map((g) => (
              <div key={g.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface px-4 py-3">
                <div>
                  <p className="text-sm font-medium">{g.name}</p>
                  <p className="text-xs text-text-dimmer">{g.phone || "Tanpa nomor WA"}</p>
                </div>
                <div className="flex items-center gap-2">
                  <label className="flex items-center gap-1.5 text-[11px] text-text-dim">
                    <input type="checkbox" checked={g.notified} onChange={(e) => markNotified(g.id, e.target.checked)} />
                    Sudah dikirim
                  </label>
                  <a
                    href={waLink(g)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-full bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-400"
                  >
                    Kirim WA
                  </a>
                  <button onClick={() => removeGuest(g.id)} className="rounded-full border border-border-hi px-3 py-1.5 text-xs hover:border-red-400 hover:text-red-300">
                    Hapus
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "rsvp" && (
        <div className="space-y-2">
          {rsvps.length === 0 ? (
            <p className="text-sm text-text-dim">Belum ada RSVP masuk.</p>
          ) : (
            rsvps.map((r) => (
              <div key={r.id} className="rounded-xl border border-border bg-surface px-4 py-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-medium">
                    {r.name} <span className="text-text-dimmer">· {r.guest_count} orang</span>
                    {r.guest_code && <span className="ml-2 font-mono text-xs text-gold">{r.guest_code}</span>}
                  </p>
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${
                        r.attendance === "hadir" ? "bg-emerald-400/15 text-emerald-400" : r.attendance === "ragu" ? "bg-gold/15 text-gold" : "bg-red-400/15 text-red-300"
                      }`}
                    >
                      {r.attendance === "hadir" ? "Hadir" : r.attendance === "ragu" ? "Ragu" : "Tidak Hadir"}
                    </span>
                    {r.attendance === "hadir" && r.guest_code && (
                      <label className="flex items-center gap-1.5 text-[11px] text-text-dim">
                        <input type="checkbox" checked={r.checked_in} onChange={(e) => toggleCheckedIn(r.id, e.target.checked)} />
                        Check-in
                      </label>
                    )}
                  </div>
                </div>
                {r.message && <p className="mt-1.5 text-xs text-text-dim">{r.message}</p>}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
