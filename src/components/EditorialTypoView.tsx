"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import type { MinimalisEditorialViewProps } from "./MinimalisEditorialView";
import type { AttendanceStatus } from "@/lib/invitationService";
import {
  buildGoogleCalendarUrl,
  formatIndonesianDate,
  formatRelativeDate,
  formatShortDateDots,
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
 * Masked Slide-Up Kinetic Text Line:
 * Teks muncul halus dari balik garis batas bawah (overflow-hidden) dengan stagger delay.
 */
function MaskedLine({
  children,
  delay = 0,
  className = "",
  immediate = false,
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  immediate?: boolean;
}) {
  const outerRef = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(immediate);

  useEffect(() => {
    if (immediate) {
      setVisible(true);
      return;
    }
    const node = outerRef.current;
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
      { threshold: 0.05 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [immediate]);

  return (
    <div ref={outerRef} className={`overflow-hidden ${className}`}>
      <motion.div
        initial={immediate ? { y: "100%", opacity: 0 } : false}
        animate={
          visible ? { y: "0%", opacity: 1 } : { y: "100%", opacity: 0 }
        }
        transition={{
          duration: 0.8,
          delay,
          ease: [0.16, 1, 0.3, 1],
        }}
        className="will-change-transform"
      >
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Staggered Fade-Up Block untuk elemen grid arsitektural
 */
function ArchitecturalBlock({
  children,
  delay = 0,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.75, delay, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Pita Teks Berjalan Pelan (Subtle Marquee) — Nama Mempelai & Tanggal Acara
 */
function SubtleMarqueeRibbon({
  coupleTitle,
  formattedDate,
  venue,
  dark = false,
}: {
  coupleTitle: string;
  formattedDate: string;
  venue: string;
  dark?: boolean;
}) {
  const phrase = `${coupleTitle.toUpperCase()}  •  ${formattedDate.toUpperCase()}  •  ${venue.toUpperCase()}  •  THE WEDDING EDITION  •  `;
  return (
    <div
      className={`w-full overflow-hidden border-y py-2.5 select-none ${
        dark
          ? "bg-[#1F1F1D] text-[#FAF7F0] border-[#1F1F1D]"
          : "bg-[#FAF7F0] text-[#1F1F1D] border-[#1F1F1D]/15"
      }`}
    >
      <div className="animate-editorial-marquee">
        <div className="flex items-center shrink-0">
          {[0, 1, 2].map((i) => (
            <span
              key={`a-${i}`}
              className="text-[10px] font-sans uppercase tracking-[0.3em] whitespace-nowrap pr-6"
            >
              {phrase}
            </span>
          ))}
        </div>
        <div aria-hidden="true" className="flex items-center shrink-0">
          {[0, 1, 2].map((i) => (
            <span
              key={`b-${i}`}
              className="text-[10px] font-sans uppercase tracking-[0.3em] whitespace-nowrap pr-6"
            >
              {phrase}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function EditorialTypoView({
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
  const groomInitial = groomName.trim().charAt(0).toUpperCase() || "D";
  const brideInitial = brideName.trim().charAt(0).toUpperCase() || "C";

  const hasCoverPhoto = Boolean(
    invitation.coverPhotoUrl && invitation.coverPhotoUrl.trim()
  );
  const dateParts = getEditorialDateParts(invitation.akad.date);
  const dotDate = formatShortDateDots(invitation.akad.date);
  const fullIndoDate = formatIndonesianDate(invitation.akad.date);
  const primaryVenue =
    invitation.resepsi.venue || invitation.akad.venue || "Wedding Venue";

  // Nomor seksi dinamis (01, 02, 03...) agar tidak pernah lompat walau Tanpa Foto / Love Story nonaktif
  let secCounter = 0;
  const nextSec = () => String(++secCounter).padStart(2, "0");

  const secPrologue = nextSec();
  const secCouple = nextSec();
  const secStory = showLoveStory ? nextSec() : "";
  const secEvents = nextSec();
  const secGallery = showGallery ? nextSec() : "";
  const secGift = showGiftSection ? nextSec() : "";
  const secRsvp = nextSec();

  const formatInstagramUrl = (handle: string) => {
    const clean = handle.replace(/^@/, "").trim();
    return clean ? `https://instagram.com/${clean}` : "#";
  };

  return (
    <div
      className={`relative w-full bg-[#FAF7F0] text-[#1F1F1D] selection:bg-[#1F1F1D] selection:text-[#FAF7F0] ${
        !isOpened
          ? forceMobileLayout
            ? "h-[600px] overflow-hidden"
            : "h-screen overflow-hidden"
          : "min-h-screen"
      }`}
    >
      {/* Lapisan Tekstur Kertas Editorial Halus */}
      <div
        className={`pointer-events-none ${
          forceMobileLayout ? "absolute" : "fixed"
        } inset-0 z-30 editorial-paper-grain mix-blend-multiply opacity-60`}
      />

      {/* =====================================================================
          KOLOM KIRI DESKTOP (60% FIXED) — ARCHITECTURAL TYPOGRAPHIC POSTER
          Tampil sama mewahnya baik Dengan Foto maupun Tanpa Foto!
      ===================================================================== */}
      {!forceMobileLayout && (
        <aside className="hidden lg:flex lg:fixed lg:inset-y-0 lg:left-0 lg:w-[60%] flex-col justify-between bg-[#FAF7F0] text-[#1F1F1D] border-r border-[#1F1F1D]/15 select-none overflow-hidden">
          {/* Top Architectural Header Grid */}
          <div className="grid grid-cols-3 border-b border-[#1F1F1D]/15 text-[10px] uppercase tracking-[0.28em]">
            <div className="px-8 py-5 border-r border-[#1F1F1D]/15 font-medium">
              ISSUE NO. 01 — WEDDING
            </div>
            <div className="px-8 py-5 border-r border-[#1F1F1D]/15 text-center text-[#6C675E]">
              {dotDate}
            </div>
            <div className="px-8 py-5 text-right text-[#C29542] font-semibold">
              HATURA EDITORIAL
            </div>
          </div>

          {/* Center Kinetic Typography + Optional Framed Portrait */}
          <div className="flex-1 grid grid-cols-12 items-center px-12 py-10 gap-8 overflow-hidden">
            <div className={hasCoverPhoto ? "col-span-7" : "col-span-12"}>
              <MaskedLine immediate delay={0.05}>
                <p className="text-[11px] uppercase tracking-[0.34em] text-[#6C675E] mb-4">
                  The Marriage Celebration Of
                </p>
              </MaskedLine>
              <MaskedLine immediate delay={0.14}>
                <h1 className="font-serif text-7xl xl:text-8xl font-normal leading-[0.92] tracking-tight text-[#1F1F1D]">
                  {groomName}
                </h1>
              </MaskedLine>
              <MaskedLine immediate delay={0.24}>
                <div className="flex items-baseline gap-4 my-1">
                  <span className="font-serif italic text-5xl xl:text-6xl text-[#C29542] font-light">
                    &amp;
                  </span>
                  <span className="font-serif italic text-7xl xl:text-8xl font-light leading-[0.95] text-[#1F1F1D]">
                    {brideName}
                  </span>
                </div>
              </MaskedLine>

              <div className="mt-8 pt-6 border-t border-[#1F1F1D]/15 grid grid-cols-2 gap-6 max-w-md">
                <div>
                  <p className="text-[9px] uppercase tracking-[0.28em] text-[#7D776D]">
                    Date
                  </p>
                  <p className="mt-1 text-xs uppercase tracking-[0.18em] font-medium">
                    {fullIndoDate}
                  </p>
                </div>
                <div>
                  <p className="text-[9px] uppercase tracking-[0.28em] text-[#7D776D]">
                    Location
                  </p>
                  <p className="mt-1 text-xs uppercase tracking-[0.16em] font-medium leading-relaxed">
                    {primaryVenue}
                  </p>
                </div>
              </div>
            </div>

            {hasCoverPhoto && (
              <div className="col-span-5 h-full max-h-[420px] flex items-center justify-end">
                <div className="relative w-full h-full border border-[#1F1F1D]/20 p-3 bg-white">
                  <img
                    src={invitation.coverPhotoUrl}
                    alt={coupleShortTitle}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute -bottom-2.5 right-4 bg-[#FAF7F0] px-2 text-[9px] uppercase tracking-[0.28em] text-[#6C675E]">
                    FIG. 01
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Bottom Marquee Ribbon */}
          <SubtleMarqueeRibbon
            coupleTitle={coupleShortTitle}
            formattedDate={fullIndoDate}
            venue={primaryVenue}
          />
        </aside>
      )}

      {/* ===================================================================
          COVER PEMBUKA EDITORIAL TYPOGRAPHY (TIRAI ATAS + MASKED SLIDE-UP)
          Ditempatkan langsung di root agar `absolute inset-0` pas 600px di HP Preview!
      =================================================================== */}
      <div
        aria-hidden={isOpened}
        className={`${
          forceMobileLayout
            ? "absolute inset-0"
            : "fixed inset-y-0 right-0 left-0 lg:left-[60%]"
        } z-50 bg-[#FAF7F0] text-[#1F1F1D] flex flex-col justify-between transition-transform duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isOpened
            ? "-translate-y-full pointer-events-none"
            : "translate-y-0"
        }`}
      >
        {/* Top Hairline Bar */}
        <div className="grid grid-cols-2 border-b border-[#1F1F1D]/15 px-6 py-4 text-[9px] uppercase tracking-[0.28em] text-[#6C675E]">
          <span>EDITION {dateParts.year}</span>
          <span className="text-right text-[#1F1F1D] font-medium">
            {dotDate}
          </span>
        </div>

        {/* Center Typographic Composition (Mewah Dengan Foto maupun Tanpa Foto) */}
        <div className="flex-1 flex flex-col justify-center px-7 py-4 overflow-hidden">
          <MaskedLine immediate delay={0.05}>
            <p className="text-[10px] uppercase tracking-[0.32em] text-[#C29542] font-semibold mb-2.5">
              Wedding Invitation
            </p>
          </MaskedLine>

          <MaskedLine immediate delay={0.14}>
            <h2 className="font-serif text-5xl sm:text-6xl font-normal leading-[0.94] tracking-tight text-[#1F1F1D]">
              {groomName}
            </h2>
          </MaskedLine>

          <MaskedLine immediate delay={0.22}>
            <div className="flex items-baseline gap-3 mt-1">
              <span className="font-serif italic text-3xl sm:text-4xl text-[#C29542] font-light">
                &amp;
              </span>
              <h2 className="font-serif italic text-5xl sm:text-6xl font-light leading-[0.95] text-[#1F1F1D]">
                {brideName}
              </h2>
            </div>
          </MaskedLine>

          {hasCoverPhoto ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.9, delay: 0.3 }}
              className={`mt-4 border border-[#1F1F1D]/20 p-2 bg-white overflow-hidden ${
                forceMobileLayout ? "max-h-36" : "max-h-48"
              }`}
            >
              <img
                src={invitation.coverPhotoUrl}
                alt={coupleShortTitle}
                className={`w-full object-cover ${
                  forceMobileLayout ? "h-32" : "h-40"
                }`}
              />
            </motion.div>
          ) : (
            <div className="mt-6 py-5 border-y border-[#1F1F1D]/15 flex items-center justify-between">
              <div>
                <p className="text-[9px] uppercase tracking-[0.28em] text-[#7D776D]">
                  Monogram
                </p>
                <p className="font-serif italic text-4xl text-[#1F1F1D] mt-1">
                  {groomInitial} / {brideInitial}
                </p>
              </div>
              <div className="text-right">
                <p className="text-[9px] uppercase tracking-[0.28em] text-[#7D776D]">
                  Save The Date
                </p>
                <p className="font-serif text-2xl text-[#1F1F1D] mt-1">
                  {dateParts.dayNumber} {dateParts.monthName} {dateParts.year}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Architectural Guest Ledger + CTA */}
        <div className="border-t border-[#1F1F1D]/15 bg-white/75 backdrop-blur-sm px-7 py-5">
          <div className="flex items-baseline justify-between gap-3 mb-3.5">
            <div>
              <p className="text-[9px] uppercase tracking-[0.28em] text-[#7D776D]">
                Kepada Yth.
              </p>
              <p className="mt-1 font-serif text-2xl text-[#1F1F1D] break-words">
                {displayGuest}
              </p>
            </div>
            <span className="text-[9px] uppercase tracking-[0.26em] text-[#C29542] font-semibold shrink-0">
              VIP GUEST
            </span>
          </div>

          <button
            type="button"
            onClick={onOpenInvitation}
            className="w-full py-3.5 px-6 bg-[#1F1F1D] hover:bg-[#C29542] text-[#FAF7F0] text-[10px] uppercase tracking-[0.3em] font-medium flex items-center justify-center gap-2.5 transition-colors duration-300"
          >
            <MailOpen className="w-3.5 h-3.5" />
            <span>Buka Undangan</span>
          </button>
        </div>
      </div>

      {/* =====================================================================
          KOLOM KANAN (40% SCROLLABLE DI DESKTOP, 100% DI MOBILE)
      ===================================================================== */}
      <main
        className={`relative w-full ${
          forceMobileLayout ? "" : "lg:ml-[60%] lg:w-[40%]"
        } min-h-screen bg-[#FAF7F0]`}
      >

        {/* ===================================================================
            HEADER EDITORIAL & MARQUEE RIBBON
        =================================================================== */}
        <header className="pt-8">
          <div className="px-7 pb-7">
            <div className="flex items-center justify-between text-[9px] uppercase tracking-[0.28em] text-[#6C675E] pb-4 border-b border-[#1F1F1D]/15">
              <span>THE WEDDING JOURNAL</span>
              <span>{dotDate}</span>
            </div>

            <div className="mt-7">
              <MaskedLine immediate delay={0.04}>
                <p className="text-[10px] uppercase tracking-[0.32em] text-[#C29542] font-semibold">
                  The Marriage Of
                </p>
              </MaskedLine>
              <MaskedLine immediate delay={0.12} className="mt-2">
                <h1 className="font-serif text-5xl sm:text-6xl font-normal leading-[0.92] text-[#1F1F1D]">
                  {groomName}
                </h1>
              </MaskedLine>
              <MaskedLine immediate delay={0.2}>
                <div className="flex items-baseline gap-3 mt-1">
                  <span className="font-serif italic text-3xl text-[#C29542]">
                    &amp;
                  </span>
                  <span className="font-serif italic text-5xl sm:text-6xl font-light leading-[0.95] text-[#1F1F1D]">
                    {brideName}
                  </span>
                </div>
              </MaskedLine>
            </div>

            {/* Grid Arsitektural Tanggal Besar */}
            <div className="mt-8 grid grid-cols-12 border border-[#1F1F1D]/20 bg-white">
              <div className="col-span-5 p-4 border-r border-[#1F1F1D]/20 flex flex-col justify-between">
                <span className="text-[9px] uppercase tracking-[0.26em] text-[#7D776D]">
                  Date
                </span>
                <span className="font-serif text-5xl text-[#1F1F1D] leading-none mt-2">
                  {dateParts.dayNumber}
                </span>
                <span className="text-[10px] uppercase tracking-[0.24em] text-[#1F1F1D] mt-2">
                  {dateParts.monthName} {dateParts.year}
                </span>
              </div>
              <div className="col-span-7 p-4 flex flex-col justify-between">
                <span className="text-[9px] uppercase tracking-[0.26em] text-[#7D776D]">
                  {dateParts.dayName} • Venue
                </span>
                <p className="font-serif text-xl text-[#1F1F1D] leading-snug mt-2">
                  {primaryVenue}
                </p>
                <span className="text-[9px] uppercase tracking-[0.24em] text-[#C29542] font-semibold mt-2">
                  {invitation.akad.time}
                </span>
              </div>
            </div>

            {hasCoverPhoto && (
              <ArchitecturalBlock
                delay={0.15}
                className="mt-5 border border-[#1F1F1D]/20 p-2 bg-white"
              >
                <img
                  src={invitation.coverPhotoUrl}
                  alt={coupleShortTitle}
                  className="w-full aspect-[4/3] object-cover"
                />
              </ArchitecturalBlock>
            )}
          </div>

          {/* Pita Teks Berjalan Pelan (Subtle Marquee) */}
          <SubtleMarqueeRibbon
            coupleTitle={coupleShortTitle}
            formattedDate={fullIndoDate}
            venue={primaryVenue}
            dark
          />
        </header>

        {/* ===================================================================
            01 / PROLOGUE & QUOTE
        =================================================================== */}
        <section className="px-7 py-14 border-b border-[#1F1F1D]/15">
          <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.28em] text-[#7D776D] mb-6">
            <span className="font-mono text-[#C29542] font-semibold">
              {secPrologue}
            </span>
            <span>PROLOGUE</span>
          </div>

          <MaskedLine>
            <blockquote className="font-serif italic text-2xl leading-relaxed text-[#1F1F1D]">
              &ldquo;{invitation.quoteText}&rdquo;
            </blockquote>
          </MaskedLine>

          {invitation.quoteSource && (
            <MaskedLine delay={0.12}>
              <p className="mt-5 text-[10px] uppercase tracking-[0.28em] text-[#6C675E]">
                — {invitation.quoteSource}
              </p>
            </MaskedLine>
          )}
        </section>

        {/* ===================================================================
            02 / THE COUPLE (ARSITEKTURAL — MEWAH DENGAN ATAU TANPA FOTO)
        =================================================================== */}
        <section
          data-section="mempelai"
          className="px-7 py-14 border-b border-[#1F1F1D]/15"
        >
          <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.28em] text-[#7D776D] mb-6">
            <span className="font-mono text-[#C29542] font-semibold">
              {secCouple}
            </span>
            <span>THE COUPLE</span>
          </div>

          <MaskedLine>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#1F1F1D]">
              Mempelai{" "}
              <span className="italic font-light text-[#C29542]">
                Berbahagia
              </span>
            </h2>
          </MaskedLine>
          <p className="mt-2 text-xs text-[#5E5A53] leading-relaxed">
            Dengan penuh rasa hormat, kami mengundang kehadiran serta doa restu
            Bapak/Ibu/Saudara/i pada hari bahagia kami.
          </p>

          <div className="mt-8 border border-[#1F1F1D]/20 bg-white divide-y divide-[#1F1F1D]/15">
            {[
              {
                role: "THE GROOM",
                person: invitation.groom,
                initial: groomInitial,
              },
              {
                role: "THE BRIDE",
                person: invitation.bride,
                initial: brideInitial,
              },
            ].map(({ role, person, initial }, idx) => {
              const hasPersonPhoto = Boolean(
                person.photoUrl && person.photoUrl.trim()
              );
              return (
                <ArchitecturalBlock
                  key={role}
                  delay={idx * 0.1}
                  className="p-5 sm:p-6"
                >
                  <div className="flex items-center justify-between text-[9px] uppercase tracking-[0.28em] text-[#7D776D] mb-4">
                    <span>{role}</span>
                    <span className="font-mono text-[#1F1F1D]">
                      0{idx + 1} / 02
                    </span>
                  </div>

                  <div className="grid grid-cols-12 gap-4 items-center">
                    {hasPersonPhoto ? (
                      <div className="col-span-4 aspect-[3/4] border border-[#1F1F1D]/15 overflow-hidden bg-[#FAF7F0]">
                        <img
                          src={person.photoUrl}
                          alt={person.fullName}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ) : (
                      <div className="col-span-3 aspect-square border border-[#1F1F1D]/20 bg-[#FAF7F0] flex items-center justify-center">
                        <span className="font-serif italic text-4xl text-[#1F1F1D]">
                          {initial}
                        </span>
                      </div>
                    )}

                    <div
                      className={hasPersonPhoto ? "col-span-8" : "col-span-9"}
                    >
                      <h3 className="font-serif text-2xl leading-snug text-[#1F1F1D]">
                        {person.fullName}
                      </h3>
                      <p className="mt-2 text-xs text-[#5E5A53] leading-relaxed">
                        {person.parents}
                      </p>
                      {person.instagram && (
                        <a
                          href={formatInstagramUrl(person.instagram)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-3 inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.22em] text-[#1F1F1D] border-b border-[#1F1F1D]/40 hover:border-[#C29542] hover:text-[#C29542] pb-0.5 transition"
                        >
                          <span>{person.instagram}</span>
                          <ArrowUpRight className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </div>
                </ArchitecturalBlock>
              );
            })}
          </div>
        </section>

        {/* ===================================================================
            03 / LOVE STORY (OPSIONAL — TABEL ARSITEKTURAL)
        =================================================================== */}
        {showLoveStory && (
          <section
            data-section="story"
            className="px-7 py-14 border-b border-[#1F1F1D]/15"
          >
            <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.28em] text-[#7D776D] mb-6">
              <span className="font-mono text-[#C29542] font-semibold">
                {secStory}
              </span>
              <span>CHRONICLE</span>
            </div>

            <MaskedLine>
              <h2 className="font-serif text-3xl sm:text-4xl text-[#1F1F1D] mb-6">
                Kisah{" "}
                <span className="italic font-light text-[#C29542]">
                  Perjalanan
                </span>
              </h2>
            </MaskedLine>

            <div className="border-t border-[#1F1F1D]/20 divide-y divide-[#1F1F1D]/15">
              {invitation.loveStory
                .filter((s) => s.title.trim())
                .map((item, idx) => (
                  <ArchitecturalBlock
                    key={item.id || idx}
                    delay={idx * 0.08}
                    className="py-5 grid grid-cols-12 gap-3"
                  >
                    <div className="col-span-3">
                      <p className="font-mono text-[10px] text-[#C29542] font-semibold">
                        0{idx + 1}
                      </p>
                      {item.date && (
                        <p className="mt-1 text-[9px] uppercase tracking-[0.2em] text-[#7D776D]">
                          {item.date}
                        </p>
                      )}
                    </div>
                    <div className="col-span-9">
                      <h3 className="font-serif text-xl text-[#1F1F1D]">
                        {item.title}
                      </h3>
                      <p className="mt-1.5 text-xs text-[#5E5A53] leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </ArchitecturalBlock>
                ))}
            </div>
          </section>
        )}

        {/* ===================================================================
            04 / SCHEDULE, COUNTDOWN & ARCHITECTURAL VENUE GRID
        =================================================================== */}
        <section
          data-section="acara"
          className="px-7 py-14 border-b border-[#1F1F1D]/15"
        >
          <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.28em] text-[#7D776D] mb-6">
            <span className="font-mono text-[#C29542] font-semibold">
              {secEvents}
            </span>
            <span>ITINERARY &amp; VENUE</span>
          </div>

          <MaskedLine>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#1F1F1D]">
              Waktu &amp;{" "}
              <span className="italic font-light text-[#C29542]">Tempat</span>
            </h2>
          </MaskedLine>

          {/* 4-Column Architectural Hairline Countdown */}
          <div className="mt-6 grid grid-cols-4 border border-[#1F1F1D]/20 bg-white divide-x divide-[#1F1F1D]/20">
            {[
              { label: "Hari", value: countdown.days },
              { label: "Jam", value: countdown.hours },
              { label: "Menit", value: countdown.minutes },
              { label: "Detik", value: countdown.seconds },
            ].map((item) => (
              <div key={item.label} className="py-3.5 px-2 text-center">
                <p className="font-serif text-2xl sm:text-3xl text-[#1F1F1D] leading-none">
                  {String(item.value).padStart(2, "0")}
                </p>
                <p className="mt-1.5 text-[8px] uppercase tracking-[0.24em] text-[#7D776D]">
                  {item.label}
                </p>
              </div>
            ))}
          </div>

          {/* Kartu Grid Arsitektural 1px untuk Akad & Resepsi */}
          <div className="mt-7 space-y-6">
            {[
              { code: "A", event: invitation.akad },
              { code: "B", event: invitation.resepsi },
            ].map(({ code, event }, idx) => (
              <ArchitecturalBlock
                key={code}
                delay={idx * 0.1}
                className="border border-[#1F1F1D]/20 bg-white"
              >
                <div className="px-5 py-3 border-b border-[#1F1F1D]/15 flex items-center justify-between bg-[#FAF7F0]/60">
                  <span className="text-[9px] uppercase tracking-[0.28em] text-[#C29542] font-semibold">
                    SESSION {code}
                  </span>
                  <span className="text-[9px] uppercase tracking-[0.24em] text-[#6C675E]">
                    {formatShortDateDots(event.date)}
                  </span>
                </div>

                <div className="p-5">
                  <h3 className="font-serif text-2xl sm:text-3xl text-[#1F1F1D]">
                    {event.title}
                  </h3>

                  <div className="mt-4 grid grid-cols-2 border-y border-[#1F1F1D]/15 divide-x divide-[#1F1F1D]/15">
                    <div className="py-3 pr-3">
                      <p className="text-[8px] uppercase tracking-[0.24em] text-[#7D776D]">
                        Tanggal
                      </p>
                      <p className="mt-1 text-xs font-medium text-[#1F1F1D]">
                        {formatIndonesianDate(event.date)}
                      </p>
                    </div>
                    <div className="py-3 pl-3">
                      <p className="text-[8px] uppercase tracking-[0.24em] text-[#7D776D]">
                        Waktu
                      </p>
                      <p className="mt-1 text-xs font-medium text-[#1F1F1D]">
                        {event.time}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4">
                    <p className="text-[8px] uppercase tracking-[0.24em] text-[#7D776D]">
                      Lokasi
                    </p>
                    <p className="mt-1 font-serif text-xl text-[#1F1F1D]">
                      {event.venue}
                    </p>
                    <p className="mt-1 text-xs text-[#5E5A53] leading-relaxed">
                      {event.address}
                    </p>
                  </div>

                  <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {event.mapsUrl && (
                      <a
                        href={event.mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="py-2.5 px-4 bg-[#1F1F1D] hover:bg-[#C29542] text-[#FAF7F0] text-[10px] uppercase tracking-[0.24em] flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <MapPin className="w-3.5 h-3.5" />
                        <span>Petunjuk Lokasi</span>
                      </a>
                    )}
                    <a
                      href={buildGoogleCalendarUrl(coupleShortTitle, event)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="py-2.5 px-4 border border-[#1F1F1D]/30 hover:border-[#1F1F1D] text-[#1F1F1D] text-[10px] uppercase tracking-[0.24em] flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <CalendarPlus className="w-3.5 h-3.5" />
                      <span>Simpan Tanggal</span>
                    </a>
                  </div>
                </div>
              </ArchitecturalBlock>
            ))}
          </div>
        </section>

        {/* ===================================================================
            05 / VISUAL ARCHIVE (OTOMATIS DISEMBUNYIKAN JIKA TANPA FOTO)
        =================================================================== */}
        {showGallery && (
          <section
            data-section="galeri"
            className="px-7 py-14 border-b border-[#1F1F1D]/15"
          >
            <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.28em] text-[#7D776D] mb-6">
              <span className="font-mono text-[#C29542] font-semibold">
                {secGallery}
              </span>
              <span>VISUAL ARCHIVE</span>
            </div>

            <MaskedLine>
              <h2 className="font-serif text-3xl sm:text-4xl text-[#1F1F1D] mb-6">
                Galeri{" "}
                <span className="italic font-light text-[#C29542]">Potret</span>
              </h2>
            </MaskedLine>

            <div className="grid grid-cols-2 gap-3">
              {validGallery.map((url, idx) => {
                const isLead = idx % 3 === 0;
                return (
                  <ArchitecturalBlock
                    key={`${url}-${idx}`}
                    delay={(idx % 3) * 0.08}
                    className={isLead ? "col-span-2" : "col-span-1"}
                  >
                    <button
                      type="button"
                      onClick={() => onOpenLightbox(idx)}
                      className="group w-full text-left border border-[#1F1F1D]/20 bg-white p-2 block"
                    >
                      <div
                        className={`w-full overflow-hidden bg-[#FAF7F0] ${
                          isLead ? "aspect-[16/10]" : "aspect-[3/4]"
                        }`}
                      >
                        <img
                          src={url}
                          alt={`Archive 0${idx + 1}`}
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                      </div>
                      <div className="pt-2 flex items-center justify-between text-[9px] uppercase tracking-[0.24em] text-[#6C675E]">
                        <span>PLATE 0{idx + 1}</span>
                        <ArrowUpRight className="w-3 h-3 text-[#1F1F1D]" />
                      </div>
                    </button>
                  </ArchitecturalBlock>
                );
              })}
            </div>
          </section>
        )}

        {/* ===================================================================
            06 / WEDDING GIFT & KADO FISIK
        =================================================================== */}
        {showGiftSection && (
          <section
            data-section="amplop"
            className="px-7 py-14 border-b border-[#1F1F1D]/15"
          >
            <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.28em] text-[#7D776D] mb-6">
              <span className="font-mono text-[#C29542] font-semibold">
                {secGift}
              </span>
              <span>WEDDING GIFT</span>
            </div>

            <MaskedLine>
              <h2 className="font-serif text-3xl sm:text-4xl text-[#1F1F1D]">
                Tanda{" "}
                <span className="italic font-light text-[#C29542]">Kasih</span>
              </h2>
            </MaskedLine>
            <p className="mt-2 text-xs text-[#5E5A53] leading-relaxed">
              Kehadiran dan doa restu Anda adalah hadiah terindah. Namun bagi
              yang ingin mengirimkan tanda kasih secara digital maupun fisik:
            </p>

            <div className="mt-6 border border-[#1F1F1D]/20 bg-white divide-y divide-[#1F1F1D]/15">
              {invitation.bankAccounts.map((acc) => {
                const isCopied = copiedAccountId === acc.id;
                return (
                  <div
                    key={acc.id}
                    className="p-5 flex items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-[9px] uppercase tracking-[0.26em] text-[#C29542] font-semibold">
                        {acc.bankName}
                      </p>
                      <p className="mt-1 font-serif text-2xl tracking-wide text-[#1F1F1D]">
                        {acc.accountNumber}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#5E5A53]">
                        a.n. {acc.accountHolder}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onCopyAccount(acc.id, acc.accountNumber)}
                      className="px-3.5 py-2 border border-[#1F1F1D] bg-[#1F1F1D] hover:bg-[#C29542] hover:border-[#C29542] text-[#FAF7F0] text-[9px] uppercase tracking-[0.24em] flex items-center gap-1.5 transition-colors shrink-0"
                    >
                      {isCopied ? (
                        <>
                          <Check className="w-3 h-3" />
                          <span>Tersalin</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          <span>Salin</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })}

              {showPhysicalGift && (
                <div className="p-5 bg-[#FAF7F0]/45">
                  <div className="flex items-center gap-1.5 text-[9px] uppercase tracking-[0.26em] text-[#C29542] font-semibold">
                    <Package className="w-3.5 h-3.5" />
                    <span>Alamat Pengiriman Kado</span>
                  </div>
                  <p className="mt-2 font-serif text-xl text-[#1F1F1D]">
                    {invitation.physicalGift.recipientName}
                  </p>
                  {invitation.physicalGift.phone && (
                    <p className="text-xs text-[#5E5A53]">
                      {invitation.physicalGift.phone}
                    </p>
                  )}
                  <p className="mt-1.5 text-xs text-[#5E5A53] leading-relaxed">
                    {invitation.physicalGift.address}
                  </p>
                  <button
                    type="button"
                    onClick={onCopyAddress}
                    className="mt-4 w-full py-2.5 px-4 border border-[#1F1F1D]/35 hover:border-[#1F1F1D] text-[#1F1F1D] text-[9px] uppercase tracking-[0.26em] flex items-center justify-center gap-1.5 transition-colors"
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
                </div>
              )}
            </div>
          </section>
        )}

        {/* ===================================================================
            07 / RSVP & GUESTBOOK
        =================================================================== */}
        <section data-section="ucapan" className="px-7 py-14">
          <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.28em] text-[#7D776D] mb-6">
            <span className="font-mono text-[#C29542] font-semibold">
              {secRsvp}
            </span>
            <span>RSVP &amp; WISHES</span>
          </div>

          <MaskedLine>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#1F1F1D]">
              Konfirmasi &amp;{" "}
              <span className="italic font-light text-[#C29542]">Doa</span>
            </h2>
          </MaskedLine>

          {/* Architectural Summary Strip */}
          <div className="mt-6 grid grid-cols-3 border border-[#1F1F1D]/20 bg-white divide-x divide-[#1F1F1D]/20 text-center">
            <div className="py-3">
              <p className="font-serif text-2xl text-[#1F1F1D]">{hadirCount}</p>
              <p className="text-[8px] uppercase tracking-[0.24em] text-[#7D776D]">
                Hadir
              </p>
            </div>
            <div className="py-3">
              <p className="font-serif text-2xl text-[#1F1F1D]">
                {tidakHadirCount}
              </p>
              <p className="text-[8px] uppercase tracking-[0.24em] text-[#7D776D]">
                Berhalangan
              </p>
            </div>
            <div className="py-3">
              <p className="font-serif text-2xl text-[#1F1F1D]">
                {rsvps.length}
              </p>
              <p className="text-[8px] uppercase tracking-[0.24em] text-[#7D776D]">
                Ucapan
              </p>
            </div>
          </div>

          {/* Minimalist Architectural Form */}
          <form onSubmit={onSubmitRsvp} className="mt-7 space-y-5">
            <div>
              <label className="block text-[9px] uppercase tracking-[0.26em] text-[#6C675E] mb-1.5">
                Nama Lengkap
              </label>
              <input
                type="text"
                required
                value={rsvpName}
                onChange={(e) => setRsvpName(e.target.value)}
                placeholder="Tuliskan nama Anda"
                className="w-full bg-transparent border-b border-[#1F1F1D]/25 focus:border-[#1F1F1D] py-2 text-sm text-[#1F1F1D] placeholder:text-[#9C9589] focus:outline-none transition-colors"
              />
            </div>

            <div className="grid grid-cols-2 gap-5">
              <div>
                <label className="block text-[9px] uppercase tracking-[0.26em] text-[#6C675E] mb-1.5">
                  Kehadiran
                </label>
                <select
                  value={rsvpAttendance}
                  onChange={(e) =>
                    setRsvpAttendance(e.target.value as AttendanceStatus)
                  }
                  className="w-full bg-transparent border-b border-[#1F1F1D]/25 focus:border-[#1F1F1D] py-2 text-xs text-[#1F1F1D] focus:outline-none"
                >
                  <option value="hadir">Hadir</option>
                  <option value="tidak_hadir">Berhalangan</option>
                  <option value="ragu">Masih Ragu</option>
                </select>
              </div>
              <div>
                <label className="block text-[9px] uppercase tracking-[0.26em] text-[#6C675E] mb-1.5">
                  Jumlah Tamu
                </label>
                <select
                  value={rsvpPax}
                  onChange={(e) => setRsvpPax(Number(e.target.value))}
                  className="w-full bg-transparent border-b border-[#1F1F1D]/25 focus:border-[#1F1F1D] py-2 text-xs text-[#1F1F1D] focus:outline-none"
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
              <label className="block text-[9px] uppercase tracking-[0.26em] text-[#6C675E] mb-1.5">
                Ucapan &amp; Doa
              </label>
              <textarea
                rows={3}
                required
                value={rsvpText}
                onChange={(e) => setRsvpText(e.target.value)}
                placeholder="Tuliskan doa restu untuk kedua mempelai..."
                className="w-full bg-transparent border-b border-[#1F1F1D]/25 focus:border-[#1F1F1D] py-2 text-sm text-[#1F1F1D] placeholder:text-[#9C9589] focus:outline-none resize-none transition-colors"
              />
            </div>

            <button
              type="submit"
              disabled={submittingRsvp}
              className="w-full py-3.5 px-6 bg-[#1F1F1D] hover:bg-[#C29542] text-[#FAF7F0] text-[10px] uppercase tracking-[0.28em] flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              <span>
                {submittingRsvp ? "Mengirim..." : "Kirim Konfirmasi & Doa"}
              </span>
            </button>
          </form>

          {/* Daftar Ucapan */}
          <div className="mt-9 border-t border-[#1F1F1D]/20 divide-y divide-[#1F1F1D]/15 max-h-96 overflow-y-auto custom-scrollbar pr-1">
            {rsvps.length === 0 ? (
              <p className="py-8 text-center font-serif italic text-base text-[#7D776D]">
                Jadilah yang pertama menuliskan doa restu.
              </p>
            ) : (
              rsvps.map((item) => (
                <div key={item.id} className="py-4">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="font-serif text-xl text-[#1F1F1D] font-medium">
                      {item.guestName}
                    </p>
                    <span className="text-[9px] uppercase tracking-[0.22em] text-[#7D776D] shrink-0">
                      {item.attendance === "hadir"
                        ? `Hadir (${item.pax})`
                        : item.attendance === "tidak_hadir"
                        ? "Berhalangan"
                        : "Ragu"}{" "}
                      • {formatRelativeDate(item.createdAt)}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-[#4F4B45] leading-relaxed">
                    &ldquo;{item.message}&rdquo;
                  </p>
                </div>
              ))
            )}
          </div>
        </section>

        {/* ===================================================================
            MARQUEE PENUTUP & FOOTER WATERMARK HATURA
        =================================================================== */}
        <SubtleMarqueeRibbon
          coupleTitle={coupleShortTitle}
          formattedDate={fullIndoDate}
          venue="TERIMA KASIH ATAS DOA RESTU ANDA"
        />

        <footer className="px-7 pt-10 pb-28 text-center bg-[#FAF7F0]">
          <p className="text-[9px] uppercase tracking-[0.3em] text-[#7D776D] mb-2">
            With Love &amp; Respect
          </p>
          <p className="font-serif italic text-4xl font-light text-[#1F1F1D]">
            {coupleShortTitle}
          </p>
          <div className="w-8 h-[1px] bg-[#1F1F1D]/25 mx-auto my-5" />
          <div className="flex flex-col items-center justify-center gap-2 opacity-85">
            <img
              src="/brand/logo-seal.png"
              alt="Hatura Seal"
              className="w-10 h-10 object-contain rounded-full"
            />
            <p className="text-[9px] uppercase tracking-[0.26em] text-[#7D776D]">
              Dibuat dengan Hatura
            </p>
          </div>
        </footer>

        {/* ===================================================================
            FLOATING MUSIK & ARCHITECTURAL BOTTOM NAV
        =================================================================== */}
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
              className="pointer-events-auto mr-1 w-10 h-10 bg-[#1F1F1D] text-[#FAF7F0] border border-[#FAF7F0]/30 shadow-md flex items-center justify-center transition-transform duration-300 hover:scale-105"
            >
              {isPlaying ? (
                <Disc3 className="w-4 h-4 animate-spin-slow" />
              ) : (
                <Play className="w-3.5 h-3.5 ml-0.5" />
              )}
            </button>

            <nav className="pointer-events-auto mx-auto w-full max-w-sm bg-[#FAF7F0]/95 backdrop-blur-md border border-[#1F1F1D]/25 px-2 py-2 flex items-center justify-around shadow-lg">
              {[
                { id: "mempelai", label: "Couple", icon: Users },
                { id: "acara", label: "Schedule", icon: Clock },
                ...(showGallery
                  ? [{ id: "galeri", label: "Archive", icon: ImageIcon }]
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
                    className="flex flex-col items-center gap-1 px-2 py-1 text-[#1F1F1D] hover:text-[#C29542] transition-colors"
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
