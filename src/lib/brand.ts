/**
 * Konfigurasi brand resmi Hatura — terpusat di satu file untuk seluruh aplikasi.
 */
export const BRAND = {
  name: "Hatura",
  shortTagline: "Santun Menyapa, Mewah Dipandang",
  tagline:
    "Santun Menyapa, Mewah Dipandang — Platform undangan pernikahan digital yang elegan & praktis untuk hari bahagiamu.",
  domain: "https://hatura.web.id",
  domainHost: "hatura.web.id",
  whatsappAdmin: "62882006744363",
} as const;

export function buildAdminWaLink(message: string): string {
  return `https://wa.me/${BRAND.whatsappAdmin}?text=${encodeURIComponent(
    message
  )}`;
}
