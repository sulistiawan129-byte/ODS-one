import TamuClient from "./TamuClient";

export default function AdminTamuPage({ params }: { params: { id: string } }) {
  return (
    <div>
      <h1 className="mb-1 font-display text-2xl font-semibold">Tamu &amp; Broadcast WhatsApp</h1>
      <p className="mb-8 text-sm text-text-dim">
        Kelola daftar tamu dan kirim link undangan personal lewat WhatsApp.
      </p>
      <TamuClient invitationId={params.id} />
    </div>
  );
}
