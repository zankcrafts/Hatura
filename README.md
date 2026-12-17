# Hatura — Santun Menyapa, Mewah Dipandang

Platform Undangan Pernikahan Digital menggunakan **Next.js (App Router)**, **Tailwind CSS**, dan **Lucide React**.

- **Domain Resmi**: https://hatura.web.id
- **Konfigurasi Brand & WhatsApp Admin**: `src/lib/brand.ts`

## Menjalankan Proyek

```bash
npm install
npm run dev
```

## Halaman Utama
- **Landing Page & Katalog Tema**: `/`
- **Demo Tema Minimalis Luxury Editorial**: `/u/andi-siti`
- **Demo Tema Klasik Adat / Jawa**: `/u/bima-ayu`
- **Demo Tema Islami Modern Syar'i (Tanpa Foto)**: `/u/fajar-zahra`
- **Dashboard Live Editor & Generator Kirim WA**: `/editor`

## Arsitektur Siap Database (Migrasi Fase 2 ke Supabase)
Seluruh operasi pembacaan dan penyimpanan undangan maupun ucapan RSVP dipusatkan secara `async` di dalam `src/lib/invitationService.ts`. Pada Fase 2, cukup ganti fungsi internalnya dengan query Supabase tanpa perlu mengubah komponen tampilan UI.
