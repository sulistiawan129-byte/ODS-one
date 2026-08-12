"use client";

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-bg px-6">
      <div className="max-w-md rounded-2xl border border-border bg-surface p-8 text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-500/15 text-xl text-red-300">
          !
        </div>
        <h1 className="mb-2 font-display text-lg font-semibold text-text">Admin Dashboard Bermasalah</h1>
        <p className="mb-5 text-sm text-text-dim">{error.message || "Terjadi kesalahan tak terduga."}</p>
        <button
          onClick={reset}
          className="rounded-full border border-border-hi px-5 py-2.5 text-sm font-semibold text-text hover:border-gold hover:text-gold"
        >
          Coba Lagi
        </button>
      </div>
    </div>
  );
}
