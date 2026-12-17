"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Eye,
  Gift,
  Heart,
  Image as ImageIcon,
  ImageOff,
  MapPin,
  Menu,
  MessageCircle,
  Music,
  Palette,
  Send,
  Share2,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Users,
  Wand2,
  X,
} from "lucide-react";
import { BRAND, buildAdminWaLink } from "@/lib/brand";
import HeroPhoneMockup from "@/components/landing/HeroPhoneMockup";
import PhoneFrame from "@/components/landing/PhoneFrame";
import {
  IslamiMonogramCrest,
  KlasikGununganEmblem,
} from "@/components/ThemeOrnaments";

type PhotoStyleFilter = "semua" | "dengan-foto" | "tanpa-foto";

interface CatalogThemeItem {
  id: string;
  title: string;
  subtitle: string;
  styleTag: string;
  withPhoto: boolean;
  supportsNoPhoto?: boolean;
  visualTheme:
    | "minimalis"
    | "klasik"
    | "islami"
    | "royal-3d-motion"
    | "editorial-typo";
  previewTitle: string;
  previewDate: string;
  previewHeader: string;
  previewImage?: string;
  monogramPair?: [string, string];
  swatches: string[];
  demoHref: string;
  editorHref: string;
  badge?: string;
  isTrendingNew?: boolean;
}

const CATALOG_THEMES: CatalogThemeItem[] = [
  {
    id: "royal-3d-motion",
    title: "Royal 3D Motion",
    subtitle:
      "Gerbang ganda 3D perspektif dengan segel emas bulat, efek parallax berlapis, tilt kartu 3D, & partikel cahaya emas.",
    styleTag: "3D Interactive Motion",
    withPhoto: true,
    visualTheme: "royal-3d-motion",
    previewTitle: "Raka & Nadia",
    previewDate: "19 . 06 . 2027",
    previewHeader: "THE ROYAL WEDDING",
    previewImage:
      "https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=600&q=80",
    monogramPair: ["R", "N"],
    swatches: ["#171614", "#C29542", "#E8CB88", "#FAF7F0"],
    demoHref: "/u/raka-nadia",
    editorHref: "/editor?theme=royal-3d-motion",
    badge: "BARU • TREN",
    isTrendingNew: true,
  },
  {
    id: "editorial-typo",
    title: "Editorial Typography",
    subtitle:
      "Majalah modern berkonsep tipografi kinetik masked slide-up, grid arsitektural 1px, & marquee berjalan (mewah dengan/tanpa foto).",
    styleTag: "Kinetic Magazine",
    withPhoto: true,
    supportsNoPhoto: true,
    visualTheme: "editorial-typo",
    previewTitle: "Dimas & Clara",
    previewDate: "21 . 08 . 2027",
    previewHeader: "EDITION 01 • JOURNAL",
    previewImage:
      "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=600&q=80",
    monogramPair: ["D", "C"],
    swatches: ["#FAF7F0", "#FFFFFF", "#C29542", "#1F1F1D"],
    demoHref: "/u/dimas-clara",
    editorHref: "/editor?theme=editorial-typo",
    badge: "BARU • TREN",
    isTrendingNew: true,
  },
  {
    id: "minimalis-editorial",
    title: "Minimalis Luxury Editorial",
    subtitle:
      "Gaya majalah Kinfolk/Vogue dengan tekstur kertas Warm Ivory, garis hairline tipis, & animasi Ken Burns.",
    styleTag: "Luxury Editorial",
    withPhoto: true,
    visualTheme: "minimalis",
    previewTitle: "Andi & Siti",
    previewDate: "14 . 02 . 2027",
    previewHeader: "THE WEDDING OF",
    previewImage:
      "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=600&q=80",
    swatches: ["#F7F4EF", "#D6CFC4", "#787066", "#1E1C1A"],
    demoHref: "/u/andi-siti",
    editorHref: "/editor?theme=minimalis",
    badge: "Favorit",
  },
  {
    id: "klasik-keraton",
    title: "Klasik Adat / Keraton Jawa",
    subtitle:
      "Nuansa cokelat keraton, krem hangat, serta ornamen gunungan & bingkai ukir emas yang sakral.",
    styleTag: "Royal Heritage",
    withPhoto: true,
    visualTheme: "klasik",
    previewTitle: "Bima & Ayu",
    previewDate: "20 . 03 . 2027",
    previewHeader: "PAWIWAHAN AGUNG",
    previewImage:
      "https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=600&q=80",
    swatches: ["#24160E", "#3A2316", "#C9A24D", "#F6EDD9"],
    demoHref: "/u/bima-ayu",
    editorHref: "/editor?theme=klasik",
  },
  {
    id: "islami-syari",
    title: "Islami Modern Syar'i",
    subtitle:
      "Palet hijau zamrud teduh & putih bersih dengan kaligrafi Bismillah serta monogram elegan tanpa foto wajah.",
    styleTag: "Syar'i Tanpa Foto",
    withPhoto: false,
    visualTheme: "islami",
    previewTitle: "Fajar & Zahra",
    previewDate: "10 . 04 . 2027",
    previewHeader: "WALIMATUL 'URSY",
    monogramPair: ["F", "Z"],
    swatches: ["#0E4D34", "#186A49", "#EAD092", "#FFFFFF"],
    demoHref: "/u/fajar-zahra",
    editorHref: "/editor?theme=islami",
    badge: "Syar'i",
  },
];

const FEATURE_CARDS = [
  {
    icon: Users,
    title: "Nama Tamu Otomatis",
    desc: "Sapa setiap tamu secara personal di sampul undangan melalui parameter link otomatis tanpa batas kuota.",
  },
  {
    icon: Gift,
    title: "Amplop Digital & Kado",
    desc: "Dukung transfer rekening Bank/E-Wallet sekali salin serta alamat lengkap pengiriman kado fisik.",
  },
  {
    icon: BarChart3,
    title: "RSVP & Statistik Kehadiran",
    desc: "Pantau ringkasan jumlah tamu hadir, ragu-ragu, tidak hadir, serta kelola ucapan doa secara real-time.",
  },
  {
    icon: MapPin,
    title: "Navigasi Google Maps",
    desc: "Tamu langsung diarahkan ke titik lokasi akurat lengkap dengan pengingat sekali klik ke Google Calendar.",
  },
  {
    icon: Music,
    title: "Musik Latar Autoplay",
    desc: "Alunan musik romantis, gending klasik, atau instrumen teduh otomatis berputar saat undangan dibuka.",
  },
  {
    icon: Share2,
    title: "Generator Share WA",
    desc: "Input ratusan nama tamu sekaligus, pilih 3 gaya bahasa pengantar, dan kirim langsung ke WhatsApp.",
  },
  {
    icon: Heart,
    title: "Galeri & Love Story",
    desc: "Ceritakan perjalanan cinta dalam timeline vertikal elegan (bisa On/Off) serta galeri foto dengan lightbox.",
  },
  {
    icon: Smartphone,
    title: "Responsif Semua Perangkat",
    desc: "Tampil memukau dengan layout Split-Screen mewah di layar laptop/PC dan 1 kolom presisi di layar HP.",
  },
];

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Pilih Tema",
    desc: "Pilih desain undangan pernikahan sesuai konsep impian Anda, baik gaya dengan foto maupun syar'i tanpa foto.",
    icon: Palette,
  },
  {
    step: "02",
    title: "Isi Data & Foto di Editor",
    desc: "Lengkapi profil kedua mempelai, jadwal Akad & Resepsi, musik, Love Story, hingga amplop digital tanpa kode.",
    icon: Wand2,
  },
  {
    step: "03",
    title: "Preview & Aktivasi",
    desc: "Cek hasil secara langsung lewat Live Preview HP real-time dan simpan tautan unik pasangan Anda.",
    icon: Eye,
  },
  {
    step: "04",
    title: "Sebar ke WhatsApp",
    desc: "Generate daftar link khusus untuk tiap tamu dan kirim undangan via WhatsApp dalam hitungan detik.",
    icon: Send,
  },
];

const ALL_IN_FEATURES = [
  "Akses semua 5 tema pernikahan (termasuk Royal 3D & Editorial Typo)",
  "Custom nama tamu tanpa batas (Unlimited) + Generator Link WA",
  "Amplop digital (Rekening Bank / E-Wallet) & tombol salin nomor",
  "RSVP konfirmasi kehadiran & buku ucapan/doa tamu",
  "Musik latar otomatis & hitung mundur (countdown) acara",
  "Galeri foto, kutipan doa/ayat, & navigasi Google Maps",
  "Opsi tanpa foto (khusus tema Islami/syar'i)",
  "Gratis revisi & bantuan pengisian via WhatsApp",
];

const FAQ_ITEMS = [
  {
    q: "Berapa harga pembuatan undangan di Hatura?",
    a: "Cukup Rp 50.000 All-In per undangan. Semua tema dan seluruh fitur (custom nama tamu unlimited, amplop digital, RSVP, galeri, musik, hingga Google Maps) sudah langsung terbuka tanpa biaya tambahan.",
  },
  {
    q: "Berapa lama masa aktif undangannya?",
    a: "Undangan aktif hingga acara selesai dan tetap bisa diakses sebagai kenangan digital (minimal 6 bulan setelah tanggal acara).",
  },
  {
    q: "Apakah bisa revisi data setelah undangan aktif?",
    a: "Bisa dan gratis. Jika ada perubahan jadwal, lokasi, atau foto, cukup hubungi admin via WhatsApp untuk dibantu perbarui.",
  },
  {
    q: "Kalau saya sibuk dan tidak sempat mengisi form sendiri, apakah bisa terima beres?",
    a: "Tentu bisa. Kirim saja data acara dan foto melalui WhatsApp admin, nanti tim Hatura yang bantu inputkan sampai siap sebar.",
  },
  {
    q: "Bagaimana cara pembayarannya?",
    a: "Anda bisa mencoba membuat undangan dan melihat hasilnya terlebih dahulu dalam Mode Preview. Jika sudah cocok, lakukan pembayaran Rp 50.000 via QRIS atau transfer bank/e-wallet, lalu kirim bukti bayar ke WhatsApp agar undangan langsung diaktifkan.",
  },
];

export default function HighConversionLandingPage() {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [selectedPhotoStyle, setSelectedPhotoStyle] =
    useState<PhotoStyleFilter>("semua");
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const filteredThemes = useMemo(() => {
    return CATALOG_THEMES.filter((item) => {
      return (
        selectedPhotoStyle === "semua" ||
        (selectedPhotoStyle === "dengan-foto" && item.withPhoto) ||
        (selectedPhotoStyle === "tanpa-foto" &&
          (!item.withPhoto || item.supportsNoPhoto))
      );
    });
  }, [selectedPhotoStyle]);

  return (
    <div className="min-h-screen bg-[#FAF7F0] text-[#1F1F1D]">
      {/* =====================================================================
          1. STICKY NAVBAR RAPI (BRAND: HATURA)
      ===================================================================== */}
      <header className="sticky top-0 z-40 backdrop-blur-md bg-[#FAF7F0]/92 border-b border-[#E5DEC9]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          <Link href="/" className="flex items-center shrink-0">
            <img
              src="/brand/logo-horizontal.png"
              alt="Hatura — Undangan Digital"
              className="h-9 sm:h-11 w-auto object-contain"
            />
          </Link>

          {/* Menu Desktop */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-stone-700">
            <a href="#fitur" className="hover:text-[#1F1F1D] transition">
              Fitur
            </a>
            <a href="#katalog" className="hover:text-[#1F1F1D] transition">
              Katalog Tema
            </a>
            <a href="#filosofi" className="hover:text-[#1F1F1D] transition">
              Filosofi
            </a>
            <a href="#harga" className="hover:text-[#1F1F1D] transition">
              Harga
            </a>
            <a href="#faq" className="hover:text-[#1F1F1D] transition">
              FAQ
            </a>
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <Link
              href="/editor"
              className="inline-flex items-center gap-1.5 sm:gap-2 px-3.5 sm:px-5 py-2 sm:py-2.5 rounded-full text-xs sm:text-sm font-semibold bg-[#1F1F1D] text-white hover:bg-[#343430] shadow-sm transition whitespace-nowrap"
            >
              <Wand2 className="w-3.5 h-3.5 text-[#C29542]" />
              <span>Buat Undangan</span>
            </Link>

            <button
              type="button"
              onClick={() => setMobileNavOpen((v) => !v)}
              aria-label="Toggle Menu"
              className="md:hidden p-2 rounded-xl border border-stone-200 bg-white text-stone-700"
            >
              {mobileNavOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>

        {/* Menu Mobile Drawer */}
        {mobileNavOpen && (
          <div className="md:hidden bg-white border-b border-stone-200 px-4 py-4 space-y-2 text-sm font-medium text-stone-700">
            {[
              { href: "#fitur", label: "Fitur Unggulan" },
              { href: "#katalog", label: "Katalog Tema" },
              { href: "#filosofi", label: "Filosofi Hatura" },
              { href: "#harga", label: "Harga" },
              { href: "#faq", label: "FAQ" },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileNavOpen(false)}
                className="block py-2 px-3 rounded-xl hover:bg-stone-50"
              >
                {item.label}
              </a>
            ))}
          </div>
        )}
      </header>

      {/* =====================================================================
          2. HERO SECTION (KIRI HEADLINE + BADGE, KANAN MOCKUP HP INTERAKTIF)
      ===================================================================== */}
      <section className="relative overflow-hidden pt-10 pb-20 lg:pt-16 lg:pb-24">
        <div className="pointer-events-none absolute -top-28 -right-28 w-96 h-96 rounded-full bg-emerald-800/10 blur-3xl" />
        <div className="pointer-events-none absolute top-36 -left-28 w-80 h-80 rounded-full bg-amber-600/10 blur-3xl" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Kiri: Headline, CTA, & Badge Kepercayaan */}
          <div className="lg:col-span-7 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#C29542]/40 shadow-sm text-xs font-semibold text-[#1F1F1D] mb-6">
              <Sparkles className="w-3.5 h-3.5 text-[#C29542]" />
              <span>{BRAND.shortTagline} • Undangan Pernikahan Digital</span>
            </div>

            <h1 className="font-serif text-[34px] sm:text-5xl lg:text-[50px] xl:text-[56px] font-semibold text-[#1F1F1D] leading-[1.15] tracking-tight max-w-2xl mx-auto lg:mx-0">
              Bikin Tamu Merasa Istimewa,{" "}
              <span className="italic text-[#C29542]">
                Bahkan Sebelum Hari Bahagiamu Tiba.
              </span>
            </h1>

            <p className="mt-5 text-sm sm:text-base lg:text-lg text-stone-600 leading-relaxed max-w-2xl mx-auto lg:mx-0">
              Lebih dari sekadar link. Bagikan kabar bahagia pernikahanmu lewat
              undangan digital yang santun menyapa, mewah dipandang, dan praktis
              dibagikan ke seluruh tamu.
            </p>

            {/* 2 Tombol CTA Utama */}
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5">
              <a
                href="#katalog"
                className="w-full sm:w-auto px-7 py-4 rounded-full bg-[#C29542] hover:bg-[#A87E32] text-white font-semibold text-sm shadow-lg shadow-[#C29542]/20 flex items-center justify-center gap-2 transition"
              >
                <Palette className="w-4 h-4 text-white" />
                <span>Lihat Katalog Tema</span>
              </a>

              <Link
                href="/editor"
                className="w-full sm:w-auto px-7 py-4 rounded-full bg-[#1F1F1D] text-white hover:bg-[#343430] font-semibold text-sm shadow-sm flex items-center justify-center gap-2 transition"
              >
                <span>Coba Buat Undangan</span>
                <ArrowRight className="w-4 h-4 text-[#C29542]" />
              </Link>
            </div>

            {/* Badge Kepercayaan */}
            <div className="mt-8 flex flex-wrap items-center justify-center lg:justify-start gap-3 text-xs font-medium text-stone-700">
              {[
                { icon: Clock, text: "Aktif dalam 5 Menit" },
                { icon: CheckCircle2, text: "Bebas Tambah Nama Tamu" },
                { icon: ShieldCheck, text: "Opsi Dengan / Tanpa Foto" },
              ].map((badge) => {
                const Icon = badge.icon;
                return (
                  <div
                    key={badge.text}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/90 border border-stone-200/90 shadow-sm"
                  >
                    <Icon className="w-3.5 h-3.5 text-emerald-700" />
                    <span>{badge.text}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Kanan: Mockup Bingkai HP Interaktif Nyata */}
          <div className="lg:col-span-5 flex justify-center">
            <HeroPhoneMockup />
          </div>
        </div>
      </section>

      {/* =====================================================================
          3. SECTION FITUR UNGGULAN (GRID 8 KARTU DENGAN IKON LUCIDE)
      ===================================================================== */}
      <section
        id="fitur"
        className="py-20 bg-white border-y border-stone-200/80"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="inline-block px-3.5 py-1 rounded-full bg-emerald-900/10 text-emerald-900 text-xs font-semibold uppercase tracking-[0.2em] mb-3">
              Fitur Standar Profesional
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold text-stone-900">
              Lengkap untuk Tamu, Mudah untuk Tuan Rumah
            </h2>
            <p className="mt-3 text-sm sm:text-base text-stone-600">
              Seluruh fitur esensial platform undangan premium sudah terintegrasi
              rapi dalam satu dashboard tanpa perlu keahlian teknis.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {FEATURE_CARDS.map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className="group rounded-3xl p-6 bg-[#FAF9F6] border border-stone-200/80 hover:bg-white hover:shadow-lg transition-all duration-300"
                >
                  <div className="w-11 h-11 rounded-2xl bg-[#E9EFEA] text-[#243B31] group-hover:bg-[#243B31] group-hover:text-[#EAD092] flex items-center justify-center mb-4 transition-colors">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-serif text-xl font-bold text-stone-900">
                    {feat.title}
                  </h3>
                  <p className="mt-2 text-xs sm:text-sm text-stone-600 leading-relaxed">
                    {feat.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* =====================================================================
          4. SECTION KATALOG TEMA (FILTER KATEGORI + FILTER GAYA FOTO + MINI HP)
      ===================================================================== */}
      <section id="katalog" className="py-20 bg-[#FAF8F5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="inline-block px-3.5 py-1 rounded-full bg-amber-900/10 text-amber-900 text-xs font-semibold uppercase tracking-[0.2em] mb-3">
              Katalog Tema Pernikahan
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold text-stone-900">
              Pilih Tema Sesuai Konsep Pernikahanmu
            </h2>
            <p className="mt-3 text-sm sm:text-base text-stone-600">
              Tersedia pilihan tema editorial modern, klasik adat keraton, hingga
              Islami syar&apos;i tanpa foto wajah.
            </p>
          </div>

          {/* FILTER GAYA FOTO (SEMUA GAYA / DENGAN FOTO / TANPA FOTO) */}
          <div className="mb-12 flex justify-center">
            <div className="inline-flex flex-wrap items-center justify-center rounded-full bg-white p-1.5 border border-stone-200/90 shadow-sm gap-1">
              {(
                [
                  { id: "semua", label: "Semua Gaya", icon: Palette },
                  { id: "dengan-foto", label: "Dengan Foto", icon: ImageIcon },
                  { id: "tanpa-foto", label: "Tanpa Foto", icon: ImageOff },
                ] as const
              ).map((styleItem) => {
                const Icon = styleItem.icon;
                const active = selectedPhotoStyle === styleItem.id;
                return (
                  <button
                    key={styleItem.id}
                    type="button"
                    onClick={() => setSelectedPhotoStyle(styleItem.id)}
                    className={`px-4 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 transition ${
                      active
                        ? "bg-[#243B31] text-white shadow-sm"
                        : "text-stone-600 hover:bg-stone-100 hover:text-stone-900"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{styleItem.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* GRID KARTU TEMA DENGAN MOCKUP HP MINI DI DALAM KARTU */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredThemes.map((item) => (
              <div
                key={item.id}
                className="group rounded-3xl bg-white border border-stone-200/90 overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col"
              >
                {/* Stage Mockup HP Mini */}
                <Link
                  href={item.demoHref}
                  className={`relative pt-7 pb-5 px-4 flex items-center justify-center overflow-hidden ${
                    item.visualTheme === "royal-3d-motion"
                      ? "bg-gradient-to-b from-[#23201B] via-[#181613] to-[#100F0D]"
                      : item.visualTheme === "editorial-typo"
                      ? "bg-gradient-to-b from-[#F5F1E6] to-[#E8E0CE]"
                      : item.visualTheme === "klasik"
                      ? "bg-gradient-to-b from-[#342015] to-[#1F120B]"
                      : item.visualTheme === "islami"
                      ? "bg-gradient-to-b from-[#E5F2EB] to-[#CFE6DA]"
                      : "bg-gradient-to-b from-[#EFECE6] to-[#E2DDD3]"
                  }`}
                >
                  {item.badge && (
                    <span
                      className={`absolute top-3.5 right-3.5 z-20 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider shadow ${
                        item.isTrendingNew
                          ? "bg-gradient-to-r from-[#C29542] via-[#E0B866] to-[#B68631] text-[#181715] ring-1 ring-white/50"
                          : "bg-amber-400 text-stone-950"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}

                  <span
                    className={`absolute top-3.5 left-3.5 z-20 px-2.5 py-1 rounded-full text-[10px] font-semibold backdrop-blur-md ${
                      item.supportsNoPhoto
                        ? "bg-[#1F1F1D]/90 text-[#FAF7F0]"
                        : item.withPhoto
                        ? "bg-white/90 text-stone-800"
                        : "bg-emerald-900/90 text-emerald-50"
                    }`}
                  >
                    {item.supportsNoPhoto
                      ? "Dengan / Tanpa Foto"
                      : item.withPhoto
                      ? "Dengan Foto"
                      : "Tanpa Foto"}
                  </span>

                  <div className="group-hover:-translate-y-1.5 transition-transform duration-500">
                    <PhoneFrame size="sm">
                      {/* Isi Layar Mini HP */}
                      {item.visualTheme === "royal-3d-motion" && (
                        <div className="relative w-full h-full bg-[#171614] text-[#FAF7F0] flex flex-col items-center justify-between p-3.5 text-center overflow-hidden">
                          {/* Belahan Gerbang Ganda */}
                          <div className="absolute inset-y-0 left-0 w-1/2 border-r border-[#C29542]/55 bg-gradient-to-br from-[#23211C] to-[#151412]" />
                          <div className="absolute inset-y-0 right-0 w-1/2 border-l border-[#C29542]/55 bg-gradient-to-bl from-[#23211C] to-[#151412]" />
                          <div className="absolute inset-2 border border-[#C29542]/40 pointer-events-none" />

                          <div className="relative z-10 pt-3">
                            <p className="text-[6.5px] uppercase tracking-[0.25em] text-[#E8CB88]">
                              {item.previewHeader}
                            </p>
                            <p className="font-serif text-base text-white mt-0.5 leading-tight">
                              {item.previewTitle}
                            </p>
                          </div>

                          {/* Segel Bulat 3D */}
                          <div className="relative z-10 w-14 h-14 rounded-full p-0.5 bg-gradient-to-b from-[#E8CB88] via-[#C29542] to-[#8C6723] shadow-[0_6px_18px_rgba(0,0,0,0.7)] flex items-center justify-center">
                            <div className="w-full h-full rounded-full bg-[#181715] border border-[#E8CB88]/40 flex items-center justify-center font-serif italic text-sm text-[#E8CB88]">
                              {item.monogramPair?.[0]}&amp;{item.monogramPair?.[1]}
                            </div>
                          </div>

                          <div className="relative z-10 w-full">
                            <p className="text-[6.5px] tracking-[0.22em] text-[#E8CB88]/85 mb-1.5">
                              {item.previewDate}
                            </p>
                            <span className="block w-full py-1 rounded-full bg-gradient-to-r from-[#C29542] to-[#DFB765] text-[#181715] text-[7px] font-bold uppercase tracking-wider">
                              Buka Gerbang 3D
                            </span>
                          </div>
                        </div>
                      )}

                      {item.visualTheme === "editorial-typo" && (
                        <div className="relative w-full h-full bg-[#FAF7F0] text-[#1F1F1D] flex flex-col justify-between text-left overflow-hidden">
                          <div className="px-3 pt-4 pb-1.5 border-b border-[#1F1F1D]/15 flex items-center justify-between text-[6px] uppercase tracking-[0.22em] text-[#6C675E]">
                            <span>01 / EDITION</span>
                            <span>{item.previewDate}</span>
                          </div>

                          <div className="px-3.5 py-2 flex-1 flex flex-col justify-center">
                            <p className="text-[6px] uppercase tracking-[0.26em] text-[#C29542] font-bold mb-1">
                              WEDDING JOURNAL
                            </p>
                            <p className="font-serif text-2xl leading-[0.92] text-[#1F1F1D]">
                              Dimas
                            </p>
                            <p className="font-serif italic text-2xl leading-[0.95] text-[#1F1F1D]">
                              <span className="text-[#C29542] text-base mr-1">
                                &amp;
                              </span>
                              Clara
                            </p>
                            <div className="mt-2.5 grid grid-cols-2 border border-[#1F1F1D]/20 bg-white text-[6.5px]">
                              <div className="p-1.5 border-r border-[#1F1F1D]/20 font-serif text-xs font-semibold">
                                21 AUG
                              </div>
                              <div className="p-1.5 uppercase tracking-wider text-[#6C675E] flex items-center">
                                KEMANG
                              </div>
                            </div>
                          </div>

                          <div>
                            <div className="bg-[#1F1F1D] text-[#FAF7F0] py-0.5 px-2 text-[5.5px] uppercase tracking-[0.24em] whitespace-nowrap overflow-hidden">
                              DIMAS &amp; CLARA • 21.08.2027 • WEDDING
                            </div>
                            <div className="p-2.5 bg-white border-t border-[#1F1F1D]/15">
                              <span className="block w-full py-1 bg-[#1F1F1D] text-[#FAF7F0] text-center text-[6.5px] uppercase tracking-[0.22em]">
                                Buka Undangan
                              </span>
                            </div>
                          </div>
                        </div>
                      )}
                      {item.visualTheme === "minimalis" && (
                        <div className="relative w-full h-full bg-[#171513] text-white flex flex-col justify-between p-4 text-center">
                          {item.previewImage && (
                            <img
                              src={item.previewImage}
                              alt={item.title}
                              className="absolute inset-0 w-full h-full object-cover opacity-85 group-hover:scale-105 transition-transform duration-700"
                            />
                          )}
                          <div className="absolute inset-0 bg-gradient-to-t from-[#11100E]/95 via-[#171513]/40 to-black/25" />
                          <div className="absolute inset-2 border border-white/25 pointer-events-none" />

                          <p className="relative z-10 pt-3 text-[7px] uppercase tracking-[0.26em] text-white/80">
                            {item.previewHeader}
                          </p>
                          <div className="relative z-10 pb-1">
                            <p className="font-serif text-xl font-light leading-tight">
                              {item.previewTitle}
                            </p>
                            <p className="mt-1.5 pt-1.5 border-t border-white/25 text-[7px] tracking-[0.22em] text-white/80">
                              {item.previewDate}
                            </p>
                            <span className="mt-2.5 inline-block w-full py-1 border border-white/60 bg-white/10 text-[7px] uppercase tracking-[0.2em]">
                              Buka Undangan
                            </span>
                          </div>
                        </div>
                      )}

                      {item.visualTheme === "klasik" && (
                        <div className="relative w-full h-full bg-[#24160E] text-[#F6EDD9] flex flex-col items-center justify-between p-4 text-center">
                          {item.previewImage && (
                            <img
                              src={item.previewImage}
                              alt={item.title}
                              className="absolute inset-0 w-full h-full object-cover opacity-25 mix-blend-luminosity"
                            />
                          )}
                          <div className="absolute inset-0 bg-gradient-to-b from-[#20130B]/85 to-[#180E08]/95" />
                          <div className="absolute inset-2 border border-[#C9A24D]/50 pointer-events-none" />

                          <p className="relative z-10 pt-3 text-[7px] uppercase tracking-[0.22em] text-[#E2C178]">
                            {item.previewHeader}
                          </p>

                          <div className="relative z-10 flex flex-col items-center">
                            {item.previewImage ? (
                              <div className="w-16 h-20 rounded-t-full overflow-hidden border border-[#C9A24D] mb-2">
                                <img
                                  src={item.previewImage}
                                  alt={item.previewTitle}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                            ) : (
                              <KlasikGununganEmblem className="w-10 h-12 text-[#D9B45B] mb-1" />
                            )}
                            <p className="font-display text-lg font-semibold text-[#FAF0DA] leading-tight">
                              {item.previewTitle}
                            </p>
                            <p className="mt-0.5 text-[7px] tracking-[0.2em] text-[#EAD08E]">
                              {item.previewDate}
                            </p>
                          </div>

                          <span className="relative z-10 w-full py-1 rounded-full bg-[#C9A24D] text-[#23140B] text-[7px] font-bold uppercase tracking-wider">
                            Buka Undangan
                          </span>
                        </div>
                      )}

                      {item.visualTheme === "islami" && (
                        <div className="relative w-full h-full bg-gradient-to-b from-[#0E4D34] via-[#135D40] to-[#0B3A27] text-white flex flex-col items-center justify-between p-4 text-center">
                          <div className="absolute inset-2 rounded-t-[75px] rounded-b-xl border border-[#D4B46A]/45 pointer-events-none" />
                          <div className="relative z-10 pt-3">
                            <p className="font-serif text-[10px] text-[#EAD092]">
                              بِسْمِ اللَّهِ
                            </p>
                            <p className="text-[6.5px] uppercase tracking-[0.22em] text-emerald-200 mt-0.5">
                              {item.previewHeader}
                            </p>
                          </div>

                          <div className="relative z-10 flex flex-col items-center scale-75 -my-3">
                            <IslamiMonogramCrest
                              groomInitial={item.monogramPair?.[0] || "M"}
                              brideInitial={item.monogramPair?.[1] || "K"}
                              size="sm"
                            />
                          </div>

                          <div className="relative z-10 w-full">
                            <p className="font-serif text-lg font-semibold leading-tight">
                              {item.previewTitle}
                            </p>
                            <p className="text-[7px] tracking-[0.2em] text-emerald-200 mb-2">
                              {item.previewDate}
                            </p>
                            <span className="block w-full py-1 rounded-full bg-[#EAD092] text-[#0B3B28] text-[7px] font-bold uppercase tracking-wider">
                              Buka Undangan
                            </span>
                          </div>
                        </div>
                      )}
                    </PhoneFrame>
                  </div>
                </Link>

                {/* Detail Kartu Tema */}
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-[11px] font-semibold text-emerald-900 bg-emerald-900/10 px-2.5 py-0.5 rounded-full">
                        {item.styleTag}
                      </span>
                      <span className="text-[11px] font-bold text-amber-900 bg-amber-100 px-2.5 py-0.5 rounded-full">
                        Rp 50.000 — All-In
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2 mt-2">
                      <h3 className="font-serif text-2xl font-bold text-stone-900">
                        {item.title}
                      </h3>
                      <div className="flex items-center gap-1 shrink-0">
                        {item.swatches.map((hex) => (
                          <span
                            key={hex}
                            className="w-3 h-3 rounded-full border border-stone-300"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>
                    </div>
                    <p className="mt-1.5 text-xs text-stone-600 leading-relaxed">
                      {item.subtitle}
                    </p>
                    <p className="mt-2.5 text-[11px] font-semibold text-emerald-800 inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Semua Fitur Terbuka</span>
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-stone-100 grid grid-cols-2 gap-2.5">
                    <Link
                      href={item.demoHref}
                      className="py-2.5 px-3 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 text-stone-800 text-xs font-semibold flex items-center justify-center gap-1.5 transition"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Lihat Demo</span>
                    </Link>
                    <Link
                      href={item.editorHref}
                      className="py-2.5 px-3 rounded-xl bg-[#243B31] hover:bg-[#1A2C24] text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition"
                    >
                      <Wand2 className="w-3.5 h-3.5 text-[#EAD092]" />
                      <span>Pakai Tema</span>
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          5. SECTION CARA KERJA (4 LANGKAH SIMPEL)
      ===================================================================== */}
      <section className="py-20 bg-white border-t border-stone-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="inline-block px-3.5 py-1 rounded-full bg-emerald-900/10 text-emerald-900 text-xs font-semibold uppercase tracking-[0.2em] mb-3">
              Cara Kerja Mudah
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold text-stone-900">
              Undangan Siap Sebar dalam 4 Langkah
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {HOW_IT_WORKS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="relative rounded-3xl p-6 bg-[#FAF8F5] border border-stone-200/90 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-5">
                      <span className="font-serif text-3xl font-bold text-[#243B31]/30">
                        {item.step}
                      </span>
                      <div className="w-10 h-10 rounded-2xl bg-[#243B31] text-[#EAD092] flex items-center justify-center shadow-sm">
                        <Icon className="w-4 h-4" />
                      </div>
                    </div>
                    <h3 className="font-serif text-xl font-bold text-stone-900">
                      {idx + 1}. {item.title}
                    </h3>
                    <p className="mt-2 text-xs sm:text-sm text-stone-600 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* =====================================================================
          6. SECTION HARGA TUNGGAL (PAKET ALL-IN RP 50.000)
      ===================================================================== */}
      <section
        id="harga"
        className="py-20 bg-gradient-to-b from-[#FAF7F0] to-[#F3EDE0] border-t border-[#E5DEC9]"
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="inline-block px-3.5 py-1 rounded-full bg-[#C29542]/15 text-[#8F6B27] text-xs font-semibold uppercase tracking-[0.2em] mb-3">
              Satu Harga Transparan
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#1F1F1D]">
              Semua Fitur Terbuka Tanpa Biaya Tambahan
            </h2>
            <p className="mt-3 text-sm sm:text-base text-stone-600">
              Tidak perlu bingung memilih paket bertingkat. Cukup satu harga
              hemat untuk menikmati seluruh tema dan fitur terbaik {BRAND.name}.
            </p>
          </div>

          <div className="max-w-2xl mx-auto">
            <div className="relative rounded-3xl p-7 sm:p-10 bg-[#1F1F1D] text-[#FAF7F0] shadow-2xl ring-2 ring-[#C29542]">
              {/* Badge Promo */}
              <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-[#C29542] text-white text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 shadow whitespace-nowrap">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Promo Peluncuran • Semua Fitur Terbuka</span>
              </div>

              <div className="text-center pt-2 pb-6 border-b border-white/15">
                <h3 className="font-serif text-2xl sm:text-3xl font-bold text-white">
                  Paket All-In — Satu Harga, Semua Fitur
                </h3>
                <p className="mt-1.5 text-xs sm:text-sm text-stone-300">
                  Bebas pilih semua tema &amp; kustomisasi sepuasnya tanpa fitur
                  terkunci.
                </p>

                <div className="mt-6 flex flex-col items-center">
                  <span className="text-xs sm:text-sm line-through text-stone-400">
                    Rp 100.000
                  </span>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="font-serif text-5xl sm:text-6xl font-bold text-[#E6C580]">
                      Rp 50.000
                    </span>
                    <span className="text-xs sm:text-sm text-stone-300">
                      / undangan
                    </span>
                  </div>
                </div>
              </div>

              <ul className="mt-7 grid sm:grid-cols-2 gap-x-6 gap-y-3.5 text-xs sm:text-sm">
                {ALL_IN_FEATURES.map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5">
                    <span className="mt-0.5 w-4 h-4 rounded-full bg-[#C29542] text-white flex items-center justify-center shrink-0">
                      <Check className="w-2.5 h-2.5 stroke-[3]" />
                    </span>
                    <span className="text-stone-200 leading-relaxed">
                      {feat}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-8 pt-6 border-t border-white/15 grid sm:grid-cols-2 gap-3">
                <Link
                  href="/editor"
                  className="w-full py-3.5 px-5 rounded-xl border border-white/25 bg-white/10 hover:bg-white/20 text-white font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition"
                >
                  <Wand2 className="w-4 h-4 text-[#E6C580]" />
                  <span>Coba Buat Sendiri</span>
                </Link>

                <a
                  href={buildAdminWaLink(
                    `Assalamu'alaikum / Halo Admin ${BRAND.name}, saya ingin memesan *Paket All-In (Rp 50.000)* untuk undangan digital kami. Mohon informasi proses aktivasinya, terima kasih.`
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full py-3.5 px-5 rounded-xl bg-[#C29542] hover:bg-[#A87E32] text-white font-bold text-xs sm:text-sm shadow-lg flex items-center justify-center gap-2 transition"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Pesan via WhatsApp</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          6b. SECTION FILOSOFI HATURA
      ===================================================================== */}
      <section
        id="filosofi"
        className="py-20 bg-[#FAF7F0] border-t border-[#E5DEC9]"
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-white border border-[#C29542]/35 shadow-sm p-7 sm:p-12 grid md:grid-cols-12 gap-8 items-center">
            <div className="md:col-span-4 flex justify-center">
              <div className="w-48 h-48 sm:w-56 sm:h-56 rounded-3xl bg-[#FAF7F0] border border-[#E5DEC9] p-5 flex items-center justify-center">
                <img
                  src="/brand/logo-utama.png"
                  alt="Logo Resmi Hatura"
                  className="w-full h-full object-contain"
                />
              </div>
            </div>

            <div className="md:col-span-8 text-center md:text-left">
              <span className="inline-block px-3.5 py-1 rounded-full bg-[#C29542]/15 text-[#8F6B27] text-xs font-semibold uppercase tracking-[0.2em] mb-3">
                Tentang &amp; Filosofi Hatura
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1F1F1D] leading-snug">
                Menyampaikan Kabar Bahagia dengan Penuh Hormat
              </h2>
              <p className="mt-4 text-sm sm:text-base text-stone-600 leading-relaxed">
                Berangkat dari kata &lsquo;hatur&rsquo; yang berarti
                menyampaikan dengan penuh hormat, Hatura lahir dari satu
                keyakinan sederhana: sebuah undangan bukan sekadar tautan berisi
                tanggal dan lokasi. Ia adalah sapaan pertama, wujud adab,
                sekaligus bentuk penghormatan tertinggi kepada setiap tamu yang
                kita harapkan doa dan kehadirannya. Baik untuk pernikahan,
                khitanan, aqiqah, maupun tasyakuran, kami menjaga kehangatan
                tradisi menyapa tetap hidup dalam balutan digital yang modern.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          7. SECTION FAQ (ACCORDION BUKA-TUTUP)
      ===================================================================== */}
      <section id="faq" className="py-20 bg-white border-t border-[#E5DEC9]">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <span className="inline-block px-3.5 py-1 rounded-full bg-[#C29542]/15 text-[#8F6B27] text-xs font-semibold uppercase tracking-[0.2em] mb-3">
              Tanya Jawab
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1F1F1D]">
              Pertanyaan yang Sering Diajukan
            </h2>
          </div>

          <div className="space-y-3">
            {FAQ_ITEMS.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div
                  key={faq.q}
                  className={`rounded-2xl border transition ${
                    isOpen
                      ? "border-[#C29542]/60 bg-[#FAF7F0] shadow-sm"
                      : "border-stone-200 bg-white"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-4"
                  >
                    <span className="text-sm sm:text-base font-semibold text-[#1F1F1D]">
                      {faq.q}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-stone-500 shrink-0 transition-transform duration-300 ${
                        isOpen ? "rotate-180 text-[#C29542]" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-xs sm:text-sm text-stone-600 leading-relaxed border-t border-[#E5DEC9]/80 pt-3">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-[#1F1F1D] text-stone-300 py-14 border-t border-[#C29542]/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left max-w-xl">
            <div className="w-24 h-24 rounded-2xl bg-[#FAF7F0] p-2.5 shrink-0 shadow-md">
              <img
                src="/brand/logo-utama.png"
                alt="Logo Hatura"
                className="w-full h-full object-contain"
              />
            </div>
            <p className="text-xs sm:text-sm text-stone-300 leading-relaxed">
              Hatura menghadirkan undangan digital yang tidak sekadar praktis
              dibagikan, tetapi juga menjaga adab dan kehangatan dalam setiap
              sapaan.{" "}
              <span className="text-[#E6C580] font-medium">
                Santun Menyapa, Mewah Dipandang.
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-medium">
            <Link href="/u/raka-nadia" className="hover:text-white transition">
              Demo Royal 3D Motion
            </Link>
            <Link href="/u/dimas-clara" className="hover:text-white transition">
              Demo Editorial Typography
            </Link>
            <Link href="/u/andi-siti" className="hover:text-white transition">
              Demo Minimalis Editorial
            </Link>
            <Link href="/u/bima-ayu" className="hover:text-white transition">
              Demo Klasik Jawa
            </Link>
            <Link href="/u/fajar-zahra" className="hover:text-white transition">
              Demo Islami Syar&apos;i
            </Link>
            <Link
              href="/editor"
              className="text-[#C29542] hover:text-[#E6C580] hover:underline transition"
            >
              Dashboard Live Editor
            </Link>
          </div>
        </div>
      </footer>

      {/* =====================================================================
          8. FLOATING TOMBOL WHATSAPP DI POJOK KANAN BAWAH
      ===================================================================== */}
      <a
        href={buildAdminWaLink(
          `Assalamu'alaikum / Halo Admin ${BRAND.name}, mohon izin berkonsultasi mengenai pembuatan undangan pernikahan digital di ${BRAND.domainHost}. Terima kasih.`
        )}
        target="_blank"
        rel="noreferrer"
        aria-label="Konsultasi WhatsApp"
        className="fixed bottom-6 right-6 z-50 group flex items-center gap-2.5 pl-4 pr-5 py-3.5 rounded-full bg-[#1FAF5B] hover:bg-[#19994E] text-white shadow-2xl shadow-emerald-950/25 transition-all hover:-translate-y-0.5"
      >
        <MessageCircle className="w-5 h-5 fill-white/20" />
        <span className="text-xs sm:text-sm font-semibold">Chat WhatsApp</span>
      </a>
    </div>
  );
}
