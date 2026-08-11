import ProductsClient from "./ProductsClient";

export default function AdminProdukPage() {
  return (
    <div>
      <h1 className="mb-1 font-display text-2xl font-semibold">Produk &amp; Harga</h1>
      <p className="mb-8 text-sm text-text-dim">
        Tambah, ubah, atau hapus produk yang tampil di halaman /produk.
      </p>
      <ProductsClient />
    </div>
  );
}
