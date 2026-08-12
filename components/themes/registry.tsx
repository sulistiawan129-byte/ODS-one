import JavaneseElegantTheme from "./javanese-elegant/JavaneseElegantTheme";
import { javaneseElegantConfig } from "./javanese-elegant/theme.config";

// Daftar semua tema yang tersedia. Tambah tema baru dengan menambah entri
// di sini setelah folder tema barunya dibuat.
export const themeRegistry: Record<string, React.ComponentType<any>> = {
  "javanese-elegant": JavaneseElegantTheme,
};

export const themeCatalog = [javaneseElegantConfig];
