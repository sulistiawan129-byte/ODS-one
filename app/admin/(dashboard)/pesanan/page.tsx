import OrdersClient from "./OrdersClient";

export default function AdminPesananPage() {
  return (
    <div>
      <h1 className="mb-1 font-display text-2xl font-semibold">Pesanan Masuk</h1>
      <p className="mb-8 text-sm text-text-dim">
        Semua pesanan dari form /pemesanan. Ubah status sesuai progres pengerjaan.
      </p>
      <OrdersClient />
    </div>
  );
}
