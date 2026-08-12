import UndanganForm from "./UndanganForm";

export default function AdminUndanganEditPage({ params }: { params: { id: string } }) {
  return (
    <div>
      <h1 className="mb-1 font-display text-2xl font-semibold">
        {params.id === "new" ? "Buat Undangan Baru" : "Edit Undangan"}
      </h1>
      <p className="mb-8 text-sm text-text-dim">
        Isi data acara — halaman undangan otomatis dibuat dari data ini.
      </p>
      <UndanganForm invitationId={params.id} />
    </div>
  );
}
