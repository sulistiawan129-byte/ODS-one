"use client";

import { useState } from "react";

const serviceTypes = [
  { value: "undangan", label: "Undangan Digital" },
  { value: "sistem", label: "Sistem Sederhana" },
  { value: "tugas", label: "Tugas Sekolah / Kuliah" },
];

const budgetRanges = [
  "Di bawah Rp100.000",
  "Rp100.000 – Rp500.000",
  "Rp500.000 – Rp1.500.000",
  "Di atas Rp1.500.000",
  "Belum tahu, mau konsultasi dulu",
];

export default function OrderForm({ defaultType, defaultEventType }: { defaultType?: string; defaultEventType?: string }) {
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("loading");
    setErrorMsg("");

    const form = e.currentTarget;
    const data = new FormData(form);
    const payload = {
      name: data.get("name"),
      whatsapp: data.get("whatsapp"),
      email: data.get("email"),
      serviceType: data.get("serviceType"),
      eventType: data.get("eventType"),
      eventDate: data.get("eventDate"),
      budgetRange: data.get("budgetRange"),
      details: data.get("details"),
    };

    try {
      const res = await fetch("/api/pemesanan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.message || "Gagal mengirim pesanan.");
      setStatus("success");
      form.reset();
    } catch (err: any) {
      setStatus("error");
      setErrorMsg(err.message || "Terjadi kesalahan. Coba lagi beberapa saat.");
    }
  }

  if (status === "success") {
    return (
      <div className="rounded-[20px] border border-border-hi bg-surface p-10 text-center">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-400/15 text-2xl text-emerald-400">
          ✓
        </div>
        <h3 className="mb-2 font-display text-xl font-semibold">Pesanan Terkirim</h3>
        <p className="mx-auto max-w-sm text-text-dim">
          Terima kasih! Tim kami akan menghubungi Anda melalui WhatsApp paling
          lambat 1×24 jam untuk konfirmasi detail dan penawaran.
        </p>
        <button
          onClick={() => setStatus("idle")}
          className="mt-6 rounded-full border border-border-hi px-5 py-2.5 text-sm font-semibold hover:border-gold hover:text-gold"
        >
          Buat Pesanan Lain
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-[20px] border border-border bg-surface p-6 sm:p-9">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Field label="Nama Lengkap" required>
          <input name="name" required placeholder="Nama Anda" className="input" />
        </Field>
        <Field label="Nomor WhatsApp" required>
          <input name="whatsapp" required placeholder="08xxxxxxxxxx" className="input" />
        </Field>
        <Field label="Email" required>
          <input type="email" name="email" required placeholder="nama@email.com" className="input" />
        </Field>
        <Field label="Jenis Layanan" required>
          <select name="serviceType" required defaultValue={defaultType || ""} className="input">
            <option value="" disabled>Pilih layanan</option>
            {serviceTypes.map((s) => (
              <option key={s.value} value={s.label}>{s.label}</option>
            ))}
          </select>
        </Field>
        <Field label="Jenis Acara / Kebutuhan Spesifik">
          <input name="eventType" defaultValue={defaultEventType} placeholder="Contoh: Pernikahan, Kasir Toko, Skripsi Bab 3" className="input" />
        </Field>
        <Field label="Tanggal Acara / Deadline">
          <input type="date" name="eventDate" className="input" />
        </Field>
        <Field label="Perkiraan Budget" className="sm:col-span-2">
          <select name="budgetRange" className="input">
            <option value="">Pilih kisaran budget (opsional)</option>
            {budgetRanges.map((b) => (
              <option key={b} value={b}>{b}</option>
            ))}
          </select>
        </Field>
        <Field label="Detail Kebutuhan" required className="sm:col-span-2">
          <textarea
            name="details"
            required
            rows={5}
            placeholder="Ceritakan kebutuhan Anda selengkap mungkin: tema, referensi, fitur yang diinginkan, dsb."
            className="input resize-none"
          />
        </Field>
      </div>

      {status === "error" && (
        <p className="mt-4 rounded-lg bg-red-500/10 px-4 py-3 text-sm text-red-300">{errorMsg}</p>
      )}

      <button
        type="submit"
        disabled={status === "loading"}
        className="mt-7 w-full rounded-full bg-gradient-to-br from-indigo to-[#5c4de0] py-3.5 text-[14.5px] font-semibold text-white transition-transform hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto sm:px-8"
      >
        {status === "loading" ? "Mengirim..." : "Kirim Pesanan"}
      </button>
    </form>
  );
}

function Field({
  label,
  required,
  children,
  className = "",
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={`block text-sm ${className}`}>
      <span className="mb-2 block font-medium text-text-dim">
        {label} {required && <span className="text-gold">*</span>}
      </span>
      {children}
    </label>
  );
}
