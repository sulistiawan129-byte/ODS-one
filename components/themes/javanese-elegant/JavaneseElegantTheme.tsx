"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { supabase } from "@/lib/supabaseClient";
import type { Invitation, InvitationRsvp } from "@/lib/invitations";
import { formatTanggalIndonesia } from "@/lib/invitations";

const ORNAMENT = "/themes/javanese-elegant/ornaments";

function Divider({ color }: { color: string }) {
  return (
    <div className="mx-auto my-8 w-56" style={{ color }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`${ORNAMENT}/divider.svg`} alt="" className="w-full" style={{ filter: "none" }} />
    </div>
  );
}

function CornerFlourish({ color, className }: { color: string; className: string }) {
  return (
    <div className={className} style={{ color }} aria-hidden>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`${ORNAMENT}/corner-flourish.svg`} alt="" className="h-24 w-24 sm:h-32 sm:w-32" />
    </div>
  );
}

function useCountdown(targetDate: string) {
  const [left, setLeft] = useState({ d: 0, h: 0, m: 0, s: 0, done: false });
  useEffect(() => {
    if (!targetDate) return;
    const target = new Date(targetDate).getTime();
    const tick = () => {
      const diff = target - Date.now();
      if (diff <= 0) {
        setLeft({ d: 0, h: 0, m: 0, s: 0, done: true });
        return;
      }
      setLeft({
        d: Math.floor(diff / 86400000),
        h: Math.floor((diff / 3600000) % 24),
        m: Math.floor((diff / 60000) % 60),
        s: Math.floor((diff / 1000) % 60),
        done: false,
      });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [targetDate]);
  return left;
}

export default function JavaneseElegantTheme({
  invitation,
  initialRsvps,
  guestName,
}: {
  invitation: Invitation;
  initialRsvps: InvitationRsvp[];
  guestName?: string;
}) {
  const [opened, setOpened] = useState(false);
  const [rsvps, setRsvps] = useState(initialRsvps);
  const accent = invitation.accent_color || "#B8860B";
  const firstSessionDate = invitation.sessions[0]?.date
    ? `${invitation.sessions[0].date}T${invitation.sessions[0].time_start || "00:00"}:00`
    : "";
  const countdown = useCountdown(firstSessionDate);

  const [form, setForm] = useState({
    name: guestName || "",
    attendance: "hadir" as "hadir" | "tidak_hadir" | "ragu",
    guest_count: 1,
    message: "",
  });
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");

  async function submitRsvp(e: React.FormEvent) {
    e.preventDefault();
    if (!supabase) return;
    setStatus("loading");
    const { data, error } = await supabase
      .from("invitation_rsvps")
      .insert({
        invitation_id: invitation.id,
        name: form.name,
        attendance: form.attendance,
        guest_count: form.guest_count,
        message: form.message || null,
      })
      .select()
      .single();
    if (error) {
      setStatus("error");
      return;
    }
    setRsvps((prev) => [data as InvitationRsvp, ...prev]);
    setStatus("success");
    setForm({ name: "", attendance: "hadir", guest_count: 1, message: "" });
  }

  const hadirCount = useMemo(
    () => rsvps.filter((r) => r.attendance === "hadir").reduce((sum, r) => sum + r.guest_count, 0),
    [rsvps]
  );

  const cream = "#FBF6EC";
  const ink = "#3A2E1F";

  return (
    <div
      className="relative min-h-screen w-full overflow-x-hidden font-body"
      style={{ backgroundColor: cream, color: ink }}
    >
      {/* ---------- COVER GATE ---------- */}
      {!opened && (
        <div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center px-6 text-center"
          style={{ backgroundColor: cream }}
        >
          <CornerFlourish color={accent} className="absolute left-3 top-3 rotate-0" />
          <CornerFlourish color={accent} className="absolute right-3 top-3 -scale-x-100" />
          <CornerFlourish color={accent} className="absolute bottom-3 left-3 -scale-y-100" />
          <CornerFlourish color={accent} className="absolute bottom-3 right-3 -scale-x-100 -scale-y-100" />

          <p className="mb-3 font-mono text-xs tracking-[0.3em]" style={{ color: accent }}>
            THE WEDDING OF
          </p>
          <h1 className="font-display text-4xl leading-tight sm:text-5xl">
            {invitation.groom_name}
            <span className="mx-3 italic" style={{ color: accent }}>
              &amp;
            </span>
            {invitation.bride_name}
          </h1>
          {invitation.sessions[0]?.date && (
            <p className="mt-4 text-sm tracking-wide text-[#6b5c47]">
              {formatTanggalIndonesia(invitation.sessions[0].date)}
            </p>
          )}
          {guestName && (
            <p className="mt-8 text-sm text-[#6b5c47]">
              Kepada Yth. Bapak/Ibu/Saudara/i
              <br />
              <span className="font-display text-lg" style={{ color: ink }}>
                {guestName}
              </span>
            </p>
          )}
          <button
            onClick={() => setOpened(true)}
            className="mt-10 rounded-full px-8 py-3 text-sm font-semibold tracking-wide text-white transition-transform hover:-translate-y-0.5"
            style={{ backgroundColor: accent }}
          >
            Buka Undangan
          </button>
        </div>
      )}

      {/* ---------- MAIN CONTENT ---------- */}
      <div className={opened ? "opacity-100" : "pointer-events-none opacity-0"}>
        {/* HERO */}
        <section className="relative flex min-h-[80vh] flex-col items-center justify-center px-6 py-24 text-center">
          <CornerFlourish color={accent} className="absolute left-3 top-3" />
          <CornerFlourish color={accent} className="absolute right-3 top-3 -scale-x-100" />
          <p className="mb-3 font-mono text-xs tracking-[0.3em]" style={{ color: accent }}>
            {invitation.event_type === "pernikahan" ? "THE WEDDING OF" : "UNDANGAN"}
          </p>
          <h1 className="font-display text-5xl leading-tight sm:text-6xl">
            {invitation.groom_name}
            <span className="mx-3 italic" style={{ color: accent }}>
              &amp;
            </span>
            {invitation.bride_name}
          </h1>
          <Divider color={accent} />
          <p className="max-w-md text-sm leading-relaxed text-[#6b5c47]">
            Dengan penuh rasa syukur, kami mengundang Bapak/Ibu/Saudara/i untuk
            hadir dan memberikan restu pada pernikahan kami.
          </p>
        </section>

        {/* COUNTDOWN */}
        {firstSessionDate && !countdown.done && (
          <section className="px-6 pb-20 text-center">
            <p className="mb-6 font-display text-xl" style={{ color: accent }}>
              Menuju Hari Bahagia
            </p>
            <div className="mx-auto flex max-w-sm justify-center gap-3 sm:gap-5">
              {[
                { v: countdown.d, l: "Hari" },
                { v: countdown.h, l: "Jam" },
                { v: countdown.m, l: "Menit" },
                { v: countdown.s, l: "Detik" },
              ].map((c) => (
                <div
                  key={c.l}
                  className="flex w-16 flex-col items-center rounded-xl border py-3 sm:w-20"
                  style={{ borderColor: accent }}
                >
                  <span className="font-mono text-2xl font-semibold">{c.v}</span>
                  <span className="text-[10px] text-[#6b5c47]">{c.l}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* MEMPELAI */}
        <section className="px-6 pb-20">
          <div className="mx-auto grid max-w-2xl grid-cols-1 gap-10 text-center sm:grid-cols-2">
            <div>
              <p className="font-display text-3xl">{invitation.groom_full_name || invitation.groom_name}</p>
              {invitation.groom_parents && (
                <p className="mt-2 text-sm text-[#6b5c47]">Putra dari {invitation.groom_parents}</p>
              )}
            </div>
            <div>
              <p className="font-display text-3xl">{invitation.bride_full_name || invitation.bride_name}</p>
              {invitation.bride_parents && (
                <p className="mt-2 text-sm text-[#6b5c47]">Putri dari {invitation.bride_parents}</p>
              )}
            </div>
          </div>
        </section>

        {/* ACARA / SESSIONS */}
        {invitation.sessions.length > 0 && (
          <section className="px-6 pb-20 text-center">
            <p className="mb-2 font-mono text-xs tracking-[0.3em]" style={{ color: accent }}>
              WAKTU &amp; TEMPAT
            </p>
            <Divider color={accent} />
            <div className="mx-auto flex max-w-md flex-col gap-6">
              {invitation.sessions.map((s, i) => (
                <div key={i} className="rounded-2xl border p-6" style={{ borderColor: accent }}>
                  <p className="font-display text-xl" style={{ color: accent }}>
                    {s.label}
                  </p>
                  <p className="mt-2 text-sm">{formatTanggalIndonesia(s.date)}</p>
                  <p className="text-sm text-[#6b5c47]">
                    {s.time_start}
                    {s.time_end ? ` - ${s.time_end}` : ""} WIB
                  </p>
                  <p className="mt-2 text-sm font-medium">{s.location}</p>
                  {s.address && <p className="text-xs text-[#6b5c47]">{s.address}</p>}
                  {s.maps_url && (
                    <a
                      href={s.maps_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 inline-block rounded-full px-5 py-2 text-xs font-semibold text-white"
                      style={{ backgroundColor: accent }}
                    >
                      Buka Lokasi di Maps
                    </a>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* LOVE STORY */}
        {invitation.love_story.length > 0 && (
          <section className="px-6 pb-20 text-center">
            <p className="mb-2 font-mono text-xs tracking-[0.3em]" style={{ color: accent }}>
              KISAH KAMI
            </p>
            <Divider color={accent} />
            <div className="mx-auto flex max-w-md flex-col gap-8 text-left">
              {invitation.love_story.map((item, i) => (
                <div key={i}>
                  <p className="text-xs font-semibold" style={{ color: accent }}>
                    {item.date}
                  </p>
                  <p className="font-display text-lg">{item.title}</p>
                  <p className="mt-1 text-sm text-[#6b5c47]">{item.description}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* GALERI */}
        {invitation.gallery.length > 0 && (
          <section className="px-6 pb-20 text-center">
            <p className="mb-2 font-mono text-xs tracking-[0.3em]" style={{ color: accent }}>
              GALERI
            </p>
            <Divider color={accent} />
            <div className="mx-auto grid max-w-3xl grid-cols-2 gap-3 sm:grid-cols-3">
              {invitation.gallery.map((url, i) => (
                <div key={i} className="relative aspect-square overflow-hidden rounded-lg">
                  <Image src={url} alt={`Galeri ${i + 1}`} fill className="object-cover" sizes="33vw" />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* DIGITAL GIFT */}
        {invitation.gift_info.length > 0 && (
          <section className="px-6 pb-20 text-center">
            <p className="mb-2 font-mono text-xs tracking-[0.3em]" style={{ color: accent }}>
              TANDA KASIH
            </p>
            <Divider color={accent} />
            <div className="mx-auto flex max-w-sm flex-col gap-3">
              {invitation.gift_info.map((g, i) => (
                <div key={i} className="rounded-xl border p-4 text-left" style={{ borderColor: accent }}>
                  <p className="text-xs text-[#6b5c47]">{g.label}</p>
                  <p className="font-mono text-lg">{g.number}</p>
                  <p className="text-xs text-[#6b5c47]">a.n {g.holder}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* RSVP */}
        <section className="px-6 pb-20 text-center">
          <p className="mb-2 font-mono text-xs tracking-[0.3em]" style={{ color: accent }}>
            KONFIRMASI KEHADIRAN
          </p>
          <Divider color={accent} />
          {hadirCount > 0 && (
            <p className="mb-6 text-sm text-[#6b5c47]">{hadirCount} tamu telah konfirmasi hadir</p>
          )}

          {status === "success" ? (
            <p className="mx-auto max-w-sm rounded-xl border p-6 text-sm" style={{ borderColor: accent }}>
              Terima kasih atas konfirmasi &amp; doanya 🙏
            </p>
          ) : (
            <form onSubmit={submitRsvp} className="mx-auto flex max-w-sm flex-col gap-3 text-left">
              <input
                required
                placeholder="Nama Anda"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="rounded-lg border bg-white/60 px-4 py-2.5 text-sm outline-none"
                style={{ borderColor: accent }}
              />
              <select
                value={form.attendance}
                onChange={(e) => setForm({ ...form, attendance: e.target.value as any })}
                className="rounded-lg border bg-white/60 px-4 py-2.5 text-sm outline-none"
                style={{ borderColor: accent }}
              >
                <option value="hadir">Insya Allah Hadir</option>
                <option value="tidak_hadir">Tidak Bisa Hadir</option>
                <option value="ragu">Masih Ragu</option>
              </select>
              <input
                type="number"
                min={1}
                max={10}
                value={form.guest_count}
                onChange={(e) => setForm({ ...form, guest_count: Number(e.target.value) })}
                className="rounded-lg border bg-white/60 px-4 py-2.5 text-sm outline-none"
                style={{ borderColor: accent }}
              />
              <textarea
                rows={3}
                placeholder="Ucapan &amp; doa (opsional)"
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                className="resize-none rounded-lg border bg-white/60 px-4 py-2.5 text-sm outline-none"
                style={{ borderColor: accent }}
              />
              <button
                type="submit"
                disabled={status === "loading"}
                className="rounded-full py-3 text-sm font-semibold text-white disabled:opacity-60"
                style={{ backgroundColor: accent }}
              >
                {status === "loading" ? "Mengirim..." : "Kirim Konfirmasi"}
              </button>
              {status === "error" && (
                <p className="text-xs text-red-600">Gagal mengirim, coba lagi.</p>
              )}
            </form>
          )}
        </section>

        {/* BUKU TAMU */}
        {rsvps.length > 0 && (
          <section className="px-6 pb-20 text-center">
            <p className="mb-2 font-mono text-xs tracking-[0.3em]" style={{ color: accent }}>
              UCAPAN &amp; DOA
            </p>
            <Divider color={accent} />
            <div className="mx-auto flex max-w-md flex-col gap-4 text-left">
              {rsvps
                .filter((r) => r.message)
                .slice(0, 20)
                .map((r) => (
                  <div key={r.id} className="rounded-xl border p-4" style={{ borderColor: `${accent}55` }}>
                    <p className="text-sm font-semibold">{r.name}</p>
                    <p className="mt-1 text-sm text-[#6b5c47]">{r.message}</p>
                  </div>
                ))}
            </div>
          </section>
        )}

        {/* FOOTER CREDIT */}
        <footer className="px-6 pb-14 pt-6 text-center">
          <Divider color={accent} />
          <a
            href="https://onedigitalsolution.vercel.app"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-[#6b5c47] hover:underline"
          >
            Dibuat dengan ♥ oleh ONE DIGITAL SOLUTION
          </a>
        </footer>
      </div>
    </div>
  );
}
