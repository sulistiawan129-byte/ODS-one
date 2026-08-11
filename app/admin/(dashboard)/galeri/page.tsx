import GalleryClient from "./GalleryClient";

export default function AdminGaleriPage() {
  return (
    <div>
      <h1 className="mb-1 font-display text-2xl font-semibold">Galeri</h1>
      <p className="mb-8 text-sm text-text-dim">
        Upload foto hasil kerja untuk ditampilkan di halaman /galeri.
      </p>
      <GalleryClient />
    </div>
  );
}
