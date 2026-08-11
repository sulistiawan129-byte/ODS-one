"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabaseBrowser";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const supabase = supabaseBrowser();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) {
      setError("Email atau password salah. Coba lagi.");
      return;
    }
    router.push("/admin");
    router.refresh();
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-bg px-6">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-indigo to-[#4f3fe0] font-display text-lg font-bold text-white">
            1
          </div>
          <h1 className="font-display text-xl font-semibold text-text">Admin Dashboard</h1>
          <p className="mt-1 text-sm text-text-dim">ONE DIGITAL SOLUTION</p>
        </div>

        <form onSubmit={handleSubmit} className="rounded-[20px] border border-border bg-surface p-6">
          <label className="mb-4 block text-sm">
            <span className="mb-2 block font-medium text-text-dim">Email</span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input"
              placeholder="admin@onedigitalsolution.id"
            />
          </label>
          <label className="mb-2 block text-sm">
            <span className="mb-2 block font-medium text-text-dim">Password</span>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input"
              placeholder="••••••••"
            />
          </label>

          {error && (
            <p className="mt-3 rounded-lg bg-red-500/10 px-4 py-2.5 text-sm text-red-300">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-5 w-full rounded-full bg-gradient-to-br from-indigo to-[#5c4de0] py-3 text-[14.5px] font-semibold text-white transition-transform hover:-translate-y-0.5 disabled:opacity-60"
          >
            {loading ? "Masuk..." : "Masuk"}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-text-dimmer">
          Akun admin dibuat lewat Supabase Dashboard → Authentication → Users.
        </p>
      </div>
    </div>
  );
}
