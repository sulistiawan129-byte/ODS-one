"use client";

import { useState } from "react";

export default function ContactForm() {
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
      email: data.get("email"),
      subject: data.get("subject"),
      message: data.get("message"),
    };

    try {
      const res = await fetch("/api/kontak", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.message || "Gagal mengirim pesan.");
      setStatus("success");
      form.reset();
    } catch (err: any) {
      setStatus("error");
      setErrorMsg(err.message || "Terjadi kesalahan. Coba lagi beberapa saat.");
    }
  }

  if (status === "success") {
    return (
      <div className="rounded-[20px] border border-border-hi bg-surface p-8 text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-400/15 text-xl text-emerald-400">
          ✓
        </div>
        <h3 className="mb-2 font-display text-lg font-semibold">Pesan Terkirim</h3>
        <p className="text-text-dim">Terima kasih sudah menghubungi kami. Kami akan segera membalas.</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-[20px] border border-border bg-surface p-6 sm:p-8">
      <div className="grid grid-cols-1 gap-5">
        <label className="block text-sm">
          <span className="mb-2 block font-medium text-text-dim">Nama</span>
          <input name="name" required placeholder="Nama Anda" className="input" />
        </label>
        <label className="block text-sm">
          <span className="mb-2 block font-medium text-text-dim">Email</span>
          <input type="email" name="email" required placeholder="nama@email.com" className="input" />
        </label>
        <label className="block text-sm">
          <span className="mb-2 block font-medium text-text-dim">Subjek</span>
          <input name="subject" placeholder="Topik pesan Anda" className="input" />
        </label>
        <label className="block text-sm">
          <span className="mb-2 block font-medium text-text-dim">Pesan</span>
          <textarea name="message" required rows={5} placeholder="Tulis pesan Anda di sini..." className="input resize-none" />
        </label>
      </div>

      {status === "error" && (
        <p className="mt-4 rounded-lg bg-red-500/10 px-4 py-3 text-sm text-red-300">{errorMsg}</p>
      )}

      <button
        type="submit"
        disabled={status === "loading"}
        className="mt-6 w-full rounded-full bg-gradient-to-br from-indigo to-[#5c4de0] py-3.5 text-[14.5px] font-semibold text-white transition-transform hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto sm:px-8"
      >
        {status === "loading" ? "Mengirim..." : "Kirim Pesan"}
      </button>
    </form>
  );
}
