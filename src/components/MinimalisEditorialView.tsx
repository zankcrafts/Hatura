"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  AttendanceStatus,
  InvitationData,
  RsvpMessage,
} from "@/lib/invitationService";
import {
  buildGoogleCalendarUrl,
  formatIndonesianDate,
  formatRelativeDate,
  getEditorialDateParts,
} from "@/lib/dateUtils";
import {
  ArrowUpRight,
  CalendarPlus,
  Check,
  Clock,
  Copy,
  Disc3,
  Gift,
  Image as ImageIcon,
  MailOpen,
  MapPin,
  MessageSquareHeart,
  Package,
  Play,
  Send,
  Users,
} from "lucide-react";

/**
 * Staggered Scroll Reveal Wrapper untuk efek kemunculan berurutan yang halus
 */
function EditorialReveal({
  children,
  delayMs = 0,
  className = "",
}: {
  children: React.ReactNode;
  delayMs?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delayMs}ms` }}
      className={`transition-all duration-1000 ease-out will-change-transform ${
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
      } ${className}`}
    >
      {children}
    </div>
  );
}

export interface MinimalisEditorialViewProps {
  invitation: InvitationData;
  displayGuest: string;
  forceMobileLayout: boolean;
  isOpened: boolean;
  onOpenInvitation: () => void;
  isPlaying: boolean;
  onToggleMusic: () => void;
  countdown: {
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
    isPast: boolean;
  };
  validGallery: string[];
  showGallery: boolean;
  onOpenLightbox: (index: number) => void;
  copiedAccountId: string | null;
  onCopyAccount: (id: string, accountNumber: string) => void;
  rsvps: RsvpMessage[];
  hadirCount: number;
  tidakHadirCount: number;
  rsvpName: string;
  setRsvpName: (val: string) => void;
  rsvpAttendance: AttendanceStatus;
  setRsvpAttendance: (val: AttendanceStatus) => void;
  rsvpPax: number;
  setRsvpPax: (val: number) => void;
  rsvpText: string;
  setRsvpText: (val: string) => void;
  submittingRsvp: boolean;
  onSubmitRsvp: (e: React.FormEvent) => void;
  onScrollToSection: (sectionId: string) => void;
  showLoveStory: boolean;
  showPhysicalGift: boolean;
  showGiftSection: boolean;
  addressCopied: boolean;
  onCopyAddress: () => void;
}

export default function MinimalisEditorialView({
  invitation,
  displayGuest,
  forceMobileLayout,
  isOpened,
  onOpenInvitation,
  isPlaying,
  onToggleMusic,
  countdown,
  validGallery,
  showGallery,
  onOpenLightbox,
  copiedAccountId,
  onCopyAccount,
  rsvps,
  hadirCount,
  tidakHadirCount,
  rsvpName,
  setRsvpName,
  rsvpAttendance,
  setRsvpAttendance,
  rsvpPax,
  setRsvpPax,
  rsvpText,
  setRsvpText,
  submittingRsvp,
  onSubmitRsvp,
  onScrollToSection,
  showLoveStory,
  showPhysicalGift,
  showGiftSection,
  addressCopied,
  onCopyAddress,
}: MinimalisEditorialViewProps) {
  const groomName = invitation.groom.nickname || "Mempelai Pria";
  const brideName = invitation.bride.nickname || "Mempelai Wanita";
  const coupleShortTitle = `${groomName} & ${brideName}`;
  const groomInitial = groomName.trim().charAt(0).toUpperCase() || "G";
  const brideInitial = brideName.trim().charAt(0).toUpperCase() || "B";

  const dateParts = getEditorialDateParts(invitation.akad.date);

  const formatInstagramUrl = (handle: string) => {
    const clean = handle.replace(/^@/, "").trim();
    return clean ? `https://instagram.com/${clean}` : "#";
  };

  const fallbackEditorialPhoto =
    "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=80";
  const heroPhoto = invitation.coverPhotoUrl || fallbackEditorialPhoto;

  return (
    <div
      className={`relative w-full bg-[#F7F4EF] text-[#1E1C1A] selection:bg-[#2C2925] selection:text-[#F7F4EF] ${
        !isOpened
          ? forceMobileLayout
            ? "h-[600px] overflow-hidden"
            : "h-screen overflow-hidden"
          : "min-h-screen"
      }`}
    >
      {/* Lapisan Tekstur Kertas Halus (Paper Grain Overlay) */}
      <div
        className={`pointer-events-none ${
          forceMobileLayout ? "absolute" : "fixed"
        } inset-0 z-30 editorial-paper-grain mix-blend-multiply opacity-75`}
      />

      {/* =====================================================================
          KOLOM KIRI DESKTOP (60% FIXED) — LUXURY MAGAZINE SPREAD
      ===================================================================== */}
      {!forceMobileLayout && (
        <aside className="hidden lg:flex lg:fixed lg:inset-y-0 lg:left-0 lg:w-[60%] overflow-hidden bg-[#181614] text-[#F7F4EF] select-none">
          {/* Foto Full-Bleed dengan Animasi Ken Burns Lambat */}
          <img
            src={heroPhoto}
            alt={coupleShortTitle}
            className="absolute inset-0 w-full h-full object-cover animate-ken-burns opacity-90"
          />

          {/* Multi-stop Smooth Dark Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#11100E]/95 via-[#181613]/40 to-black/25" />

          {/* Garis Hairline Tipis Editorial di Tepi Spread */}
          <div className="absolute inset-8 border border-white/20 pointer-events-none" />

          {/* Masthead Atas */}
          <div className="relative z-10 w-full flex flex-col justify-between p-14">
            <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.3em] text-white/80">
              <span>The Wedding Editorial</span>
              <span className="h-[1px] w-16 bg-white/30" />
              <span>
                {dateParts.dayNumber} . {dateParts.monthName.slice(0, 3)} .{" "}
                {dateParts.year}
              </span>
            </div>

            {/* Tipografi Utama Pengantin di Bawah */}
            <div className="max-w-xl">
              <p className="text-[11px] uppercase tracking-[0.32em] text-white/75 mb-4">
                The Celebration of Marriage
              </p>
              <h1 className="font-serif text-6xl xl:text-7xl font-light tracking-tight text-white leading-[1.02]">
                {groomName}{" "}
                <span className="italic font-normal text-[#E5DDD0]">&amp;</span>{" "}
                {brideName}
              </h1>

              <div className="mt-7 pt-5 border-t border-white/25 flex items-center justify-between text-[11px] uppercase tracking-[0.25em] text-white/85">
                <span>{invitation.akad.venue}</span>
                <span>
                  {dateParts.dayName}, {dateParts.dayNumber}{" "}
                  {dateParts.monthName} {dateParts.year}
                </span>
              </div>
            </div>
          </div>
        </aside>
      )}

      {/* =====================================================================
          TIRAI COVER PEMBUKA (CURTAIN TRANSITION 1000ms EASE-IN-OUT KE ATAS)
      ===================================================================== */}
      <section
        aria-hidden={isOpened}
        className={`${
          forceMobileLayout
            ? "absolute inset-0"
            : "fixed inset-y-0 right-0 left-0 lg:left-[60%]"
        } z-50 overflow-hidden bg-[#171513] text-white flex flex-col justify-between px-7 py-11 transition-transform duration-1000 ease-in-out will-change-transform ${
          isOpened
            ? "-translate-y-full pointer-events-none"
            : "translate-y-0"
        }`}
      >
        {/* Full-bleed Cover Image + Ken Burns */}
        {heroPhoto && (
          <img
            src={heroPhoto}
            alt={coupleShortTitle}
            className="absolute inset-0 w-full h-full object-cover animate-ken-burns opacity-85"
          />
        )}
        {/* Smooth Dark Bottom Gradient Overlay agar teks putih selalu tajam */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0F0E0C]/95 via-[#171513]/50 to-black/30" />

        {/* Hairline Frame */}
        <div className="absolute inset-4 border border-white/20 pointer-events-none" />

        {/* Masthead Cover Atas */}
        <div className="relative z-10 pt-2 text-center">
          <p className="text-[10px] uppercase tracking-[0.32em] text-white/80">
            The Wedding Of
          </p>
          <div className="w-8 h-[1px] bg-white/40 mx-auto mt-3" />
        </div>

        {/* Konten Utama Cover di Bagian Bawah (Editorial Poster Composition) */}
        <div className="relative z-10 w-full max-w-xs mx-auto text-center pb-2">
          <h1 className="font-serif text-5xl sm:text-6xl font-light tracking-tight text-white leading-[1.05]">
            {groomName}
            <span className="block font-serif italic text-3xl text-[#E3DACB] my-1">
              &amp;
            </span>
            {brideName}
          </h1>

          {/* Tanggal Majalah Mini di Cover */}
          <div className="my-6 flex items-center justify-center gap-3 text-white/85">
            <span className="text-[10px] uppercase tracking-[0.26em] border-y border-white/25 py-1 px-2">
              {dateParts.monthName.slice(0, 3)}
            </span>
            <span className="font-serif text-3xl font-light leading-none">
              {dateParts.dayNumber}
            </span>
            <span className="text-[10px] uppercase tracking-[0.26em] border-y border-white/25 py-1 px-2">
              {dateParts.year}
            </span>
          </div>

          {/* Blok Nama Tamu dengan Garis Hairline Halus */}
          <div className="border-t border-b border-white/20 py-4 mb-6">
            <p className="text-[10px] uppercase tracking-[0.26em] text-white/65 mb-1.5">
              Kepada Yth.
            </p>
            <p className="font-serif text-xl italic text-white break-words">
              {displayGuest}
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenInvitation}
            className="group w-full py-3.5 px-6 border border-white/60 bg-white/10 backdrop-blur-md text-white hover:bg-[#F7F4EF] hover:text-[#1A1816] hover:border-[#F7F4EF] transition-all duration-500 flex items-center justify-center gap-2.5"
          >
            <MailOpen className="w-3.5 h-3.5 transition-transform duration-500 group-hover:-translate-y-0.5" />
            <span className="text-[10px] uppercase tracking-[0.28em] font-medium">
              Buka Undangan
            </span>
          </button>
        </div>
      </section>

      {/* =====================================================================
          KOLOM KANAN DESKTOP (40% SCROLLABLE) / 1 KOLOM PENUH DI HP
      ===================================================================== */}
      <main
        className={`relative z-10 w-full ${
          forceMobileLayout ? "" : "lg:ml-[60%] lg:w-[40%]"
        } pb-28`}
      >
        {/* -------------------------------------------------------------------
            1. HERO EDITORIAL FULL-BLEED DENGAN KEN BURNS
        ------------------------------------------------------------------- */}
        <section
          data-section="home"
          className={`relative w-full ${
            forceMobileLayout ? "h-[480px]" : "h-[78vh] min-h-[520px]"
          } overflow-hidden bg-[#181614] text-white flex flex-col justify-between p-7`}
        >
          <img
            src={heroPhoto}
            alt={coupleShortTitle}
            className="absolute inset-0 w-full h-full object-cover animate-ken-burns opacity-90"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#12110F]/95 via-[#12110F]/35 to-black/25" />

          <div className="relative z-10 flex items-center justify-between text-[10px] uppercase tracking-[0.28em] text-white/80">
            <span>Kinfolk Edition</span>
            <span>{dateParts.year}</span>
          </div>

          <div className="relative z-10 text-center pb-3">
            <p className="text-[10px] uppercase tracking-[0.3em] text-white/75 mb-2">
              The Wedding Of
            </p>
            <h2 className="font-serif text-5xl font-light tracking-tight leading-none">
              {groomName}{" "}
              <span className="italic font-normal text-[#E5DDD0]">&amp;</span>{" "}
              {brideName}
            </h2>
            <div className="w-[1px] h-8 bg-white/45 mx-auto mt-5" />
          </div>
        </section>

        {/* -------------------------------------------------------------------
            2. KUTIPAN EDITORIAL & TIPOGRAFI TANGGAL MAJALAH + COUNTDOWN
        ------------------------------------------------------------------- */}
        <section className="px-7 pt-14 pb-12 border-b border-[#D6CFC4]">
          <EditorialReveal>
            <p className="text-[10px] uppercase tracking-[0.28em] text-[#787066] text-center mb-5">
              Prologue
            </p>
            <blockquote className="font-serif italic text-xl sm:text-2xl font-normal text-[#25221F] leading-[1.6] text-center">
              &ldquo;{invitation.quoteText}&rdquo;
            </blockquote>
            {invitation.quoteSource && (
              <p className="mt-5 text-[10px] uppercase tracking-[0.28em] text-[#6E675E] text-center">
                {invitation.quoteSource}
              </p>
            )}
          </EditorialReveal>

          {/* Pemisah Hairline Tipis */}
          <div className="w-12 h-[1px] bg-[#D6CFC4] mx-auto my-10" />

          {/* SAVE THE DATE — TIPOGRAFI MAJALAH */}
          <EditorialReveal delayMs={140} className="text-center">
            <p className="text-[10px] uppercase tracking-[0.3em] text-[#787066] mb-6">
              Save The Date
            </p>

            <div className="flex items-center justify-center gap-5 sm:gap-7 max-w-xs mx-auto">
              <div className="flex-1 border-y border-[#D6CFC4] py-2.5 text-center">
                <span className="block text-[9px] uppercase tracking-[0.25em] text-[#8A8176]">
                  {dateParts.dayName}
                </span>
                <span className="block text-[11px] uppercase tracking-[0.25em] text-[#25221F] font-medium mt-0.5">
                  {dateParts.monthName}
                </span>
              </div>

              <div className="px-1">
                <span className="font-serif text-6xl sm:text-7xl font-light text-[#1E1C1A] leading-none">
                  {dateParts.dayNumber}
                </span>
              </div>

              <div className="flex-1 border-y border-[#D6CFC4] py-2.5 text-center">
                <span className="block text-[9px] uppercase tracking-[0.25em] text-[#8A8176]">
                  Tahun
                </span>
                <span className="block text-[11px] uppercase tracking-[0.25em] text-[#25221F] font-medium mt-0.5">
                  {dateParts.year}
                </span>
              </div>
            </div>

            {/* Countdown Minimalis dengan Hairline Vertikal (Tanpa Kartu Kotak Kaku) */}
            <div className="mt-9 pt-6 border-t border-[#D6CFC4] grid grid-cols-4 divide-x divide-[#D6CFC4]">
              {[
                { label: "Hari", value: countdown.days },
                { label: "Jam", value: countdown.hours },
                { label: "Menit", value: countdown.minutes },
                { label: "Detik", value: countdown.seconds },
              ].map((item) => (
                <div key={item.label} className="px-2 text-center">
                  <span className="block font-serif text-3xl font-light text-[#1E1C1A] leading-none">
                    {String(item.value).padStart(2, "0")}
                  </span>
                  <span className="block mt-2 text-[9px] uppercase tracking-[0.24em] text-[#787066]">
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          </EditorialReveal>
        </section>

        {/* -------------------------------------------------------------------
            3. PROFIL MEMPELAI — BINGKAI ARCH / KUBAH GANDA TIPIS
        ------------------------------------------------------------------- */}
        <section
          data-section="mempelai"
          className="px-7 py-14 border-b border-[#D6CFC4]"
        >
          <EditorialReveal className="text-center mb-12">
            <p className="text-[10px] uppercase tracking-[0.3em] text-[#787066] mb-2">
              The Couple
            </p>
            <h3 className="font-serif text-4xl font-light text-[#1E1C1A]">
              Mempelai <span className="italic">Berbahagia</span>
            </h3>
            <p className="mt-3 text-xs text-[#6E675E] leading-relaxed max-w-xs mx-auto">
              Dengan memohon rahmat Tuhan Yang Maha Esa, kami mengundang Anda
              menyaksikan penyatuan janji suci putra-putri kami.
            </p>
          </EditorialReveal>

          {/* PROFIL MEMPELAI PRIA */}
          <EditorialReveal delayMs={100} className="text-center">
            {/* Arch Frame dengan Garis Bingkai Ganda Tipis di Luarnya */}
            <div className="w-52 mx-auto p-2 rounded-t-full border border-[#D6CFC4]">
              <div className="p-1.5 rounded-t-full border border-[#D6CFC4]/80">
                <div className="aspect-[3/4] w-full rounded-t-full overflow-hidden bg-[#EAE4DA] flex items-center justify-center">
                  {invitation.groom.photoUrl ? (
                    <img
                      src={invitation.groom.photoUrl}
                      alt={invitation.groom.fullName}
                      className="w-full h-full object-cover transition-transform duration-1000 hover:scale-105"
                    />
                  ) : (
                    <span className="font-serif italic text-5xl text-[#787066]">
                      {groomInitial}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <p className="mt-6 text-[10px] uppercase tracking-[0.28em] text-[#787066]">
              01 — The Groom
            </p>
            <h4 className="mt-2 font-serif text-3xl sm:text-4xl font-normal text-[#1E1C1A] leading-snug">
              {invitation.groom.fullName}
            </h4>
            <div className="w-10 h-[1px] bg-[#D6CFC4] mx-auto my-3.5" />
            <p className="text-xs text-[#5E5850] leading-relaxed max-w-xs mx-auto">
              {invitation.groom.parents}
            </p>

            {invitation.groom.instagram && (
              <a
                href={formatInstagramUrl(invitation.groom.instagram)}
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.24em] text-[#25221F] border-b border-[#BFB6A8] pb-0.5 hover:border-[#1E1C1A] transition-colors"
              >
                <span>{invitation.groom.instagram}</span>
                <ArrowUpRight className="w-3 h-3" />
              </a>
            )}
          </EditorialReveal>

          {/* Ampersand Editorial Divider */}
          <div className="my-12 flex items-center justify-center gap-4">
            <span className="h-[1px] w-14 bg-[#D6CFC4]" />
            <span className="font-serif italic text-3xl text-[#8A8176]">
              &amp;
            </span>
            <span className="h-[1px] w-14 bg-[#D6CFC4]" />
          </div>

          {/* PROFIL MEMPELAI WANITA */}
          <EditorialReveal delayMs={160} className="text-center">
            <div className="w-52 mx-auto p-2 rounded-t-full border border-[#D6CFC4]">
              <div className="p-1.5 rounded-t-full border border-[#D6CFC4]/80">
                <div className="aspect-[3/4] w-full rounded-t-full overflow-hidden bg-[#EAE4DA] flex items-center justify-center">
                  {invitation.bride.photoUrl ? (
                    <img
                      src={invitation.bride.photoUrl}
                      alt={invitation.bride.fullName}
                      className="w-full h-full object-cover transition-transform duration-1000 hover:scale-105"
                    />
                  ) : (
                    <span className="font-serif italic text-5xl text-[#787066]">
                      {brideInitial}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <p className="mt-6 text-[10px] uppercase tracking-[0.28em] text-[#787066]">
              02 — The Bride
            </p>
            <h4 className="mt-2 font-serif text-3xl sm:text-4xl font-normal text-[#1E1C1A] leading-snug">
              {invitation.bride.fullName}
            </h4>
            <div className="w-10 h-[1px] bg-[#D6CFC4] mx-auto my-3.5" />
            <p className="text-xs text-[#5E5850] leading-relaxed max-w-xs mx-auto">
              {invitation.bride.parents}
            </p>

            {invitation.bride.instagram && (
              <a
                href={formatInstagramUrl(invitation.bride.instagram)}
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.24em] text-[#25221F] border-b border-[#BFB6A8] pb-0.5 hover:border-[#1E1C1A] transition-colors"
              >
                <span>{invitation.bride.instagram}</span>
                <ArrowUpRight className="w-3 h-3" />
              </a>
            )}
          </EditorialReveal>
        </section>

        {/* -------------------------------------------------------------------
            3b. LOVE STORY — EDITORIAL TIMELINE (OPSIONAL)
        ------------------------------------------------------------------- */}
        {showLoveStory && (
          <section
            data-section="story"
            className="px-7 py-14 border-b border-[#D6CFC4]"
          >
            <EditorialReveal className="text-center mb-10">
              <p className="text-[10px] uppercase tracking-[0.3em] text-[#787066] mb-2">
                Our Story
              </p>
              <h3 className="font-serif text-4xl font-light text-[#1E1C1A]">
                Kisah <span className="italic">Kami</span>
              </h3>
            </EditorialReveal>

            <div className="relative">
              <span className="absolute left-[11px] top-2 bottom-2 w-px bg-[#D6CFC4]" />
              {invitation.loveStory
                .filter((s) => s.title.trim())
                .map((story, idx) => (
                  <EditorialReveal key={story.id} delayMs={idx * 130}>
                    <div className="relative pl-10 pb-9">
                      <span className="absolute left-0 top-1 w-[23px] h-[23px] rounded-full border border-[#BFB6A8] bg-[#F7F4EF] flex items-center justify-center font-serif italic text-xs text-[#5E5850]">
                        {idx + 1}
                      </span>
                      <p className="text-[10px] uppercase tracking-[0.28em] text-[#787066]">
                        {story.date}
                      </p>
                      <h4 className="mt-1.5 font-serif text-2xl italic text-[#1E1C1A]">
                        {story.title}
                      </h4>
                      <p className="mt-2 text-xs text-[#5E5850] leading-relaxed">
                        {story.description}
                      </p>
                    </div>
                  </EditorialReveal>
                ))}
            </div>
          </section>
        )}

        {/* -------------------------------------------------------------------
            4. DETAIL AKAD & RESEPSI — GLASSMORPHISM HALUS & HAIRLINE 1PX
        ------------------------------------------------------------------- */}
        <section
          data-section="acara"
          className="relative px-7 py-14 border-b border-[#D6CFC4] overflow-hidden"
        >
          {/* Aksen Cahaya Lembut di Belakang Panel Glassmorphism */}
          <div className="pointer-events-none absolute top-20 -right-16 w-56 h-56 rounded-full bg-[#E3DACB]/60 blur-3xl" />
          <div className="pointer-events-none absolute bottom-16 -left-16 w-56 h-56 rounded-full bg-[#DDD5C7]/55 blur-3xl" />

          <EditorialReveal className="relative z-10 text-center mb-10">
            <p className="text-[10px] uppercase tracking-[0.3em] text-[#787066] mb-2">
              Matrimony &amp; Reception
            </p>
            <h3 className="font-serif text-4xl font-light text-[#1E1C1A]">
              Rangkaian <span className="italic">Acara</span>
            </h3>
          </EditorialReveal>

          <div className="relative z-10 space-y-6">
            {[invitation.akad, invitation.resepsi].map((ev, idx) => {
              const evDate = getEditorialDateParts(ev.date);
              return (
                <EditorialReveal key={`${ev.title}-${idx}`} delayMs={idx * 150}>
                  <div className="bg-white/45 backdrop-blur-md border border-[#D6CFC4] p-6 sm:p-7 transition-colors duration-500 hover:bg-white/60">
                    <div className="flex items-center justify-between pb-4 border-b border-[#D6CFC4]">
                      <span className="text-[10px] uppercase tracking-[0.28em] text-[#6E675E]">
                        0{idx + 1} / Acara
                      </span>
                      <span className="text-[10px] uppercase tracking-[0.24em] text-[#1E1C1A] font-medium">
                        {ev.time}
                      </span>
                    </div>

                    <h4 className="mt-5 font-serif text-3xl font-normal italic text-[#1E1C1A]">
                      {ev.title || (idx === 0 ? "Akad Nikah" : "Resepsi")}
                    </h4>

                    {/* Baris Tanggal Majalah */}
                    <div className="my-5 py-3 border-y border-[#D6CFC4]/80 flex items-center justify-between">
                      <div>
                        <p className="text-[10px] uppercase tracking-[0.24em] text-[#787066]">
                          {evDate.dayName}
                        </p>
                        <p className="font-serif text-lg text-[#1E1C1A]">
                          {formatIndonesianDate(ev.date)}
                        </p>
                      </div>
                      <span className="font-serif text-4xl font-light text-[#1E1C1A]">
                        {evDate.dayNumber}
                      </span>
                    </div>

                    <div className="space-y-1.5 text-left">
                      <p className="font-serif text-xl font-medium text-[#1E1C1A]">
                        {ev.venue}
                      </p>
                      <p className="text-xs text-[#645E56] leading-relaxed">
                        {ev.address}
                      </p>
                    </div>

                    <div className="mt-6 pt-4 border-t border-[#D6CFC4] grid grid-cols-2 gap-3">
                      <a
                        href={ev.mapsUrl || "https://maps.google.com"}
                        target="_blank"
                        rel="noreferrer"
                        className="py-2.5 px-3 bg-[#1F1D1A] text-[#F7F4EF] hover:bg-[#36322D] text-[10px] uppercase tracking-[0.22em] flex items-center justify-center gap-1.5 transition-colors duration-300"
                      >
                        <MapPin className="w-3 h-3" />
                        <span>Google Maps</span>
                      </a>
                      <a
                        href={buildGoogleCalendarUrl(coupleShortTitle, ev)}
                        target="_blank"
                        rel="noreferrer"
                        className="py-2.5 px-3 border border-[#BFB6A8] bg-transparent hover:bg-[#1F1D1A] hover:text-[#F7F4EF] hover:border-[#1F1D1A] text-[#1F1D1A] text-[10px] uppercase tracking-[0.22em] flex items-center justify-center gap-1.5 transition-all duration-300"
                      >
                        <CalendarPlus className="w-3 h-3" />
                        <span>Kalender</span>
                      </a>
                    </div>
                  </div>
                </EditorialReveal>
              );
            })}
          </div>
        </section>

        {/* -------------------------------------------------------------------
            5. GALERI FOTO — ASIMETRIS / EDITORIAL MASONRY
            (1 Foto Lebar Penuh diselingi 2 Foto Vertikal Berdampingan)
        ------------------------------------------------------------------- */}
        {showGallery && (
          <section
            data-section="galeri"
            className="px-7 py-14 border-b border-[#D6CFC4]"
          >
            <EditorialReveal className="flex items-end justify-between pb-5 mb-7 border-b border-[#D6CFC4]">
              <div>
                <p className="text-[10px] uppercase tracking-[0.28em] text-[#787066] mb-1">
                  Editorial Portraits
                </p>
                <h3 className="font-serif text-4xl font-light text-[#1E1C1A]">
                  Galeri <span className="italic">Momen</span>
                </h3>
              </div>
              <span className="text-[10px] uppercase tracking-[0.25em] text-[#8A8176]">
                0{validGallery.length} Frames
              </span>
            </EditorialReveal>

            <div className="grid grid-cols-2 gap-3.5">
              {validGallery.map((imgUrl, index) => {
                // Pola Asimetris: index 0, 3, 6... tampil lebar penuh (col-span-2),
                // diselingi 2 foto vertikal berdampingan (index 1 & 2, 4 & 5...)
                const isFullSpread = index % 3 === 0;
                return (
                  <EditorialReveal
                    key={`${imgUrl.slice(0, 24)}-${index}`}
                    delayMs={(index % 3) * 110}
                    className={isFullSpread ? "col-span-2" : "col-span-1"}
                  >
                    <button
                      type="button"
                      onClick={() => onOpenLightbox(index)}
                      className="group block w-full text-left focus:outline-none"
                    >
                      <div
                        className={`w-full overflow-hidden border border-[#D6CFC4] bg-[#EAE4DA] ${
                          isFullSpread ? "aspect-[16/10]" : "aspect-[3/4]"
                        }`}
                      >
                        <img
                          src={imgUrl}
                          alt={`Editorial ${coupleShortTitle} ${index + 1}`}
                          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                        />
                      </div>
                      <div className="mt-1.5 flex items-center justify-between text-[9px] uppercase tracking-[0.24em] text-[#8A8176]">
                        <span>Fig. {String(index + 1).padStart(2, "0")}</span>
                        <span className="opacity-0 group-hover:opacity-100 transition-opacity">
                          Perbesar ↗
                        </span>
                      </div>
                    </button>
                  </EditorialReveal>
                );
              })}
            </div>
          </section>
        )}

        {/* -------------------------------------------------------------------
            6. AMPLOP DIGITAL — FINE STATIONERY LEDGER (HAIRLINE 1PX)
        ------------------------------------------------------------------- */}
        {showGiftSection && (
          <section
            data-section="amplop"
            className="px-7 py-14 border-b border-[#D6CFC4]"
          >
            <EditorialReveal className="text-center mb-8">
              <p className="text-[10px] uppercase tracking-[0.3em] text-[#787066] mb-2">
                Wedding Gift
              </p>
              <h3 className="font-serif text-4xl font-light text-[#1E1C1A]">
                Tanda <span className="italic">Kasih</span>
              </h3>
              <p className="mt-3 text-xs text-[#645E56] leading-relaxed max-w-xs mx-auto">
                Kehadiran dan doa restu Anda adalah hadiah terindah. Namun bila
                Anda ingin mengirimkan tanda kasih, dapat melalui:
              </p>
            </EditorialReveal>

            <div className="border-t border-[#D6CFC4] divide-y divide-[#D6CFC4]">
              {invitation.bankAccounts.map((acc, idx) => {
                const isCopied = copiedAccountId === acc.id;
                return (
                  <EditorialReveal
                    key={acc.id}
                    delayMs={idx * 120}
                    className="py-6 flex flex-col gap-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] uppercase tracking-[0.28em] text-[#6E675E]">
                        {acc.bankName}
                      </span>
                      <span className="text-[10px] uppercase tracking-[0.2em] text-[#8A8176]">
                        0{idx + 1}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p className="font-serif text-3xl font-normal tracking-wider text-[#1E1C1A]">
                        {acc.accountNumber}
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          onCopyAccount(acc.id, acc.accountNumber)
                        }
                        className={`px-3.5 py-2 border text-[10px] uppercase tracking-[0.24em] inline-flex items-center gap-1.5 transition-all duration-300 ${
                          isCopied
                            ? "border-[#1F1D1A] bg-[#1F1D1A] text-[#F7F4EF]"
                            : "border-[#BFB6A8] text-[#1F1D1A] hover:bg-[#1F1D1A] hover:text-[#F7F4EF] hover:border-[#1F1D1A]"
                        }`}
                      >
                        {isCopied ? (
                          <>
                            <Check className="w-3 h-3" />
                            <span>Tersalin</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>Salin Nomor</span>
                          </>
                        )}
                      </button>
                    </div>

                    <p className="text-xs text-[#645E56]">
                      Atas nama{" "}
                      <span className="text-[#1E1C1A] font-medium">
                        {acc.accountHolder}
                      </span>
                    </p>
                  </EditorialReveal>
                );
              })}

              {showPhysicalGift && (
                <EditorialReveal className="py-6 flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] uppercase tracking-[0.28em] text-[#6E675E]">
                      Kirim Kado Fisik
                    </span>
                    <Package className="w-3.5 h-3.5 text-[#8A8176] stroke-[1.5]" />
                  </div>
                  <p className="font-serif text-2xl text-[#1E1C1A]">
                    {invitation.physicalGift.recipientName || "Penerima"}
                  </p>
                  {invitation.physicalGift.phone && (
                    <p className="text-[11px] uppercase tracking-[0.2em] text-[#5E5850]">
                      {invitation.physicalGift.phone}
                    </p>
                  )}
                  <p className="text-xs text-[#544F48] leading-relaxed">
                    {invitation.physicalGift.address}
                  </p>
                  <button
                    type="button"
                    onClick={onCopyAddress}
                    className={`self-start px-3.5 py-2 border text-[10px] uppercase tracking-[0.24em] inline-flex items-center gap-1.5 transition-all duration-300 ${
                      addressCopied
                        ? "border-[#1F1D1A] bg-[#1F1D1A] text-[#F7F4EF]"
                        : "border-[#BFB6A8] text-[#1F1D1A] hover:bg-[#1F1D1A] hover:text-[#F7F4EF] hover:border-[#1F1D1A]"
                    }`}
                  >
                    {addressCopied ? (
                      <>
                        <Check className="w-3 h-3" />
                        <span>Alamat Tersalin</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>Salin Alamat</span>
                      </>
                    )}
                  </button>
                </EditorialReveal>
              )}
            </div>
          </section>
        )}

        {/* -------------------------------------------------------------------
            7. RSVP & UCAPAN DOA — EDITORIAL GUESTBOOK
        ------------------------------------------------------------------- */}
        <section data-section="ucapan" className="px-7 py-14">
          <EditorialReveal className="text-center mb-9">
            <p className="text-[10px] uppercase tracking-[0.3em] text-[#787066] mb-2">
              Wishes &amp; Attendance
            </p>
            <h3 className="font-serif text-4xl font-light text-[#1E1C1A]">
              RSVP &amp; <span className="italic">Doa Restu</span>
            </h3>
          </EditorialReveal>

          {/* Ringkasan Kehadiran dengan Garis Hairline Tipis */}
          <EditorialReveal delayMs={100}>
            <div className="border-y border-[#D6CFC4] py-4 mb-8 grid grid-cols-3 divide-x divide-[#D6CFC4] text-center">
              <div>
                <p className="font-serif text-2xl text-[#1E1C1A]">
                  {hadirCount}
                </p>
                <p className="text-[9px] uppercase tracking-[0.24em] text-[#787066] mt-1">
                  Hadir
                </p>
              </div>
              <div>
                <p className="font-serif text-2xl text-[#1E1C1A]">
                  {tidakHadirCount}
                </p>
                <p className="text-[9px] uppercase tracking-[0.24em] text-[#787066] mt-1">
                  Berhalangan
                </p>
              </div>
              <div>
                <p className="font-serif text-2xl text-[#1E1C1A]">
                  {rsvps.length}
                </p>
                <p className="text-[9px] uppercase tracking-[0.24em] text-[#787066] mt-1">
                  Ucapan
                </p>
              </div>
            </div>

            {/* Form Editorial Minimalis (Underline Inputs) */}
            <form onSubmit={onSubmitRsvp} className="space-y-6">
              <div>
                <label className="block text-[10px] uppercase tracking-[0.26em] text-[#6E675E] mb-1.5">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  required
                  value={rsvpName}
                  onChange={(e) => setRsvpName(e.target.value)}
                  placeholder="Tuliskan nama Anda"
                  className="w-full bg-transparent border-b border-[#C9C1B4] focus:border-[#1E1C1A] py-2 text-sm text-[#1E1C1A] placeholder:text-[#A39B8F] focus:outline-none transition-colors"
                />
              </div>

              <div className="grid grid-cols-2 gap-5">
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.26em] text-[#6E675E] mb-1.5">
                    Kehadiran
                  </label>
                  <select
                    value={rsvpAttendance}
                    onChange={(e) =>
                      setRsvpAttendance(e.target.value as AttendanceStatus)
                    }
                    className="w-full bg-transparent border-b border-[#C9C1B4] focus:border-[#1E1C1A] py-2 text-xs text-[#1E1C1A] focus:outline-none"
                  >
                    <option value="hadir">Hadir</option>
                    <option value="tidak_hadir">Berhalangan</option>
                    <option value="ragu">Masih Ragu</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] uppercase tracking-[0.26em] text-[#6E675E] mb-1.5">
                    Jumlah Tamu
                  </label>
                  <select
                    value={rsvpPax}
                    onChange={(e) => setRsvpPax(Number(e.target.value))}
                    className="w-full bg-transparent border-b border-[#C9C1B4] focus:border-[#1E1C1A] py-2 text-xs text-[#1E1C1A] focus:outline-none"
                  >
                    {[1, 2, 3, 4, 5].map((num) => (
                      <option key={num} value={num}>
                        {num} Orang
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-[0.26em] text-[#6E675E] mb-1.5">
                  Ucapan &amp; Doa
                </label>
                <textarea
                  rows={3}
                  required
                  value={rsvpText}
                  onChange={(e) => setRsvpText(e.target.value)}
                  placeholder="Tuliskan doa terbaik untuk kedua mempelai..."
                  className="w-full bg-transparent border-b border-[#C9C1B4] focus:border-[#1E1C1A] py-2 text-sm text-[#1E1C1A] placeholder:text-[#A39B8F] focus:outline-none transition-colors resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={submittingRsvp}
                className="w-full py-3.5 px-6 bg-[#1F1D1A] text-[#F7F4EF] hover:bg-[#35312C] text-[10px] uppercase tracking-[0.28em] flex items-center justify-center gap-2 transition-colors duration-300 disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
                <span>
                  {submittingRsvp ? "Mengirim..." : "Kirim Konfirmasi & Doa"}
                </span>
              </button>
            </form>
          </EditorialReveal>

          {/* Daftar Ucapan Editorial */}
          <div className="mt-10 border-t border-[#D6CFC4] divide-y divide-[#D6CFC4]/80 max-h-96 overflow-y-auto custom-scrollbar pr-1">
            {rsvps.length === 0 ? (
              <p className="py-8 text-center font-serif italic text-base text-[#787066]">
                Jadilah yang pertama menuliskan doa restu.
              </p>
            ) : (
              rsvps.map((item) => (
                <div key={item.id} className="py-5">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="font-serif text-xl font-medium text-[#1E1C1A]">
                      {item.guestName}
                    </p>
                    <span className="text-[9px] uppercase tracking-[0.24em] text-[#787066] shrink-0">
                      {item.attendance === "hadir"
                        ? `Hadir (${item.pax})`
                        : item.attendance === "tidak_hadir"
                        ? "Berhalangan"
                        : "Ragu"}{" "}
                      • {formatRelativeDate(item.createdAt)}
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-[#544F48] leading-relaxed">
                    &ldquo;{item.message}&rdquo;
                  </p>
                </div>
              ))
            )}
          </div>
        </section>

        {/* PENUTUP EDITORIAL */}
        <footer className="px-7 pt-8 pb-12 border-t border-[#D6CFC4] text-center">
          <p className="text-[10px] uppercase tracking-[0.3em] text-[#787066] mb-3">
            With Gratitude
          </p>
          <p className="font-serif italic text-4xl font-light text-[#1E1C1A]">
            {coupleShortTitle}
          </p>
          <div className="w-8 h-[1px] bg-[#D6CFC4] mx-auto my-5" />
          <div className="flex flex-col items-center justify-center gap-2.5 opacity-80">
            <img
              src="/brand/logo-seal.png"
              alt="Hatura Seal"
              className="w-10 h-10 object-contain rounded-full"
            />
            <p className="text-[9px] uppercase tracking-[0.26em] text-[#787066]">
              Dibuat dengan Hatura
            </p>
          </div>
        </footer>

        {/* FLOATING MUSIK & NAVIGASI BAWAH GLASSMORPHISM HALUS */}
        {isOpened && (
          <div
            className={`${
              forceMobileLayout
                ? "sticky bottom-3 px-3"
                : "fixed bottom-4 right-4 left-4 lg:left-[60%]"
            } z-40 pointer-events-none flex flex-col items-end gap-2.5`}
          >
            <button
              type="button"
              onClick={onToggleMusic}
              title={isPlaying ? "Jeda Musik" : "Putar Musik"}
              className="pointer-events-auto mr-1 w-10 h-10 rounded-full bg-[#1F1D1A] text-[#F7F4EF] border border-[#D6CFC4]/40 shadow-md flex items-center justify-center transition-transform duration-300 hover:scale-105"
            >
              {isPlaying ? (
                <Disc3 className="w-4 h-4 animate-spin-slow" />
              ) : (
                <Play className="w-3.5 h-3.5 ml-0.5" />
              )}
            </button>

            <nav className="pointer-events-auto mx-auto w-full max-w-sm bg-[#F7F4EF]/85 backdrop-blur-md border border-[#D6CFC4] px-2 py-2 flex items-center justify-around">
              {[
                { id: "mempelai", label: "Couple", icon: Users },
                { id: "acara", label: "Events", icon: Clock },
                ...(showGallery
                  ? [{ id: "galeri", label: "Gallery", icon: ImageIcon }]
                  : []),
                { id: "amplop", label: "Gift", icon: Gift },
                { id: "ucapan", label: "Rsvp", icon: MessageSquareHeart },
              ].map((nav) => {
                const Icon = nav.icon;
                return (
                  <button
                    key={nav.id}
                    type="button"
                    onClick={() => onScrollToSection(nav.id)}
                    className="flex flex-col items-center gap-1 px-2 py-1 text-[#25221F] hover:text-black transition-colors"
                  >
                    <Icon className="w-3.5 h-3.5 stroke-[1.5]" />
                    <span className="text-[8px] uppercase tracking-[0.22em]">
                      {nav.label}
                    </span>
                  </button>
                );
              })}
            </nav>
          </div>
        )}
      </main>
    </div>
  );
}
