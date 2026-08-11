"use client";

import { useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabaseBrowser";

type ContactMessage = {
  id: string;
  name: string;
  email: string;
  subject: string | null;
  message: string;
  created_at: string;
};

export default function PesanClient() {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const supabase = supabaseBrowser();
      const { data } = await supabase.from("messages").select("*").order("created_at", { ascending: false });
      setMessages((data as ContactMessage[]) || []);
      setLoading(false);
    })();
  }, []);

  if (loading) return <p className="text-sm text-text-dim">Memuat...</p>;
  if (messages.length === 0) return <p className="text-sm text-text-dim">Belum ada pesan masuk.</p>;

  return (
    <div className="space-y-3">
      {messages.map((m) => (
        <div key={m.id} className="rounded-2xl border border-border bg-surface p-5">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <p className="font-semibold">{m.name} <span className="font-normal text-text-dim">— {m.email}</span></p>
            <span className="text-xs text-text-dimmer">{new Date(m.created_at).toLocaleString("id-ID")}</span>
          </div>
          {m.subject && <p className="mb-1 text-xs font-medium text-gold">{m.subject}</p>}
          <p className="text-sm text-text-dim">{m.message}</p>
          <a
            href={`mailto:${m.email}`}
            className="mt-3 inline-block rounded-full border border-border-hi px-4 py-1.5 text-xs font-semibold hover:border-gold hover:text-gold"
          >
            Balas via Email
          </a>
        </div>
      ))}
    </div>
  );
}
