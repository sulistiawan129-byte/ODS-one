import type { MetadataRoute } from "next";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://onedigitalsolution.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = ["", "/produk", "/layanan", "/galeri", "/pemesanan", "/kontak"];
  return routes.map((route) => ({
    url: `${siteUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: route === "" ? 1 : 0.7,
  }));
}
