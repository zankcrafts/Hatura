"use client";

import React, { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import type { MinimalisEditorialViewProps } from "./MinimalisEditorialView";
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
  Heart,
  Image as ImageIcon,
  Instagram,
  MailOpen,
  MapPin,
  MessageSquareHeart,
  Package,
  Play,
  Send,
  Sparkles,
  Users,
} from "lucide-react";
import type { AttendanceStatus } from "@/lib/invitationService";

/**
 * Deterministic pure-CSS/SVG floating gold particles (SSR-safe, no heavy canvas)
 */
const GOLD_PARTICLES = [
  { id: 1, left: "8%", top: "14%", size: 4, delay: "0s", duration: "6.5s" },
  { id: 2, left: "22%", top: "28%", size: 3, delay: "1.2s", duration: "7.8s" },
  { id: 3, left: "38%", top: "10%", size: 5, delay: "2.4s", duration: "8.2s" },
  { id: 4, left: "64%", top: "18%", size: 3, delay: "0.7s", duration: "7.1s" },
  { id: 5, left: "82%", top: "12%", size: 4, delay: "1.9s", duration: "6.9s" },
  { id: 6, left: "91%", top: "34%", size: 3, delay: "3.1s", duration: "8.5s" },
  { id: 7, left: "14%", top: "56%", size: 4, delay: "2.1s", duration: "7.4s" },
  { id: 8, left: "48%", top: "46%", size: 3, delay: "0.4s", duration: "6.8s" },
  { id: 9, left: "76%", top: "60%", size: 5, delay: "1.5s", duration: "8.0s" },
  { id: 10, left: "19%", top: "82%", size: 3, delay: "2.8s", duration: "7.2s" },
  { id: 11, left: "58%", top: "85%", size: 4, delay: "0.9s", duration: "7.6s" },
  { id: 12, left: "87%", top: "78%", size: 3, delay: "2.2s", duration: "6.7s" },
] as const;

function GoldLightParticles({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      {GOLD_PARTICLES.map((p) => (
        <span
          key={p.id}
          style={{
            left: p.left,
            top: p.top,
            width: `${p.size}px`,
            height: `${p.size}px`,
            animationDelay: p.delay,
            animationDuration: p.duration,
          }}
          className="absolute rounded-full bg-gradient-to-tr from-[#C29542] via-[#F2D99B] to-white shadow-[0_0_10px_rgba(194,149,66,0.85)] animate-gold-float"
        />
      ))}
    </div>
  );
}

/**
 * Ornamen Sudut Filigree Emas Ringan (SVG)
 */
function RoyalCornerFiligree({
  position,
  className = "",
}: {
  position: "tl" | "tr" | "bl" | "br";
  className?: string;
}) {
  const rotateMap = {
    tl: "rotate-0",
    tr: "rotate-90",
    br: "rotate-180",
    bl: "-rotate-90",
  };
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={`w-12 h-12 text-[#C29542] ${rotateMap[position]} ${className}`}
    >
      <path
        d="M4 60V12C4 7.58172 7.58172 4 12 4H60"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeOpacity="0.85"
      />
      <path
        d="M10 48V15C10 12.2386 12.2386 10 15 10H48"
        stroke="currentColor"
        strokeWidth="0.85"
        strokeOpacity="0.55"
      />
      <circle cx="12" cy="12" r="2.5" fill="currentColor" fillOpacity="0.8" />
      <path
        d="M18 18L26 18C26 22.4183 22.4183 26 18 26V18Z"
        stroke="currentColor"
        strokeWidth="0.9"
        strokeOpacity="0.65"
      />
    </svg>
  );
}

/**
 * Wrapper Seksi dengan Parallax Berlapis (useScroll + useTransform)
 * yang tetap ringan di semua browser HP.
 */
function ParallaxOrnamentSection({
  children,
  className = "",
  dataSection,
  dark = false,
}: {
  children: React.ReactNode;
  className?: string;
  dataSection?: string;
  dark?: boolean;
}) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  const topOrnamentY = useTransform(scrollYProgress, [0, 1], [-14, 16]);
  const bottomOrnamentY = useTransform(scrollYProgress, [0, 1], [16, -14]);

  return (
    <section
      ref={sectionRef}
      data-section={dataSection}
      className={`relative overflow-hidden ${className}`}
    >
      <motion.div
        style={{ y: topOrnamentY }}
        className={`pointer-events-none absolute top-4 left-4 z-10 ${
          dark ? "opacity-75" : "opacity-55"
        }`}
      >
        <RoyalCornerFiligree position="tl" className="w-10 h-10" />
      </motion.div>
      <motion.div
        style={{ y: topOrnamentY }}
        className={`pointer-events-none absolute top-4 right-4 z-10 ${
          dark ? "opacity-75" : "opacity-55"
        }`}
      >
        <RoyalCornerFiligree position="tr" className="w-10 h-10" />
      </motion.div>
      <motion.div
        style={{ y: bottomOrnamentY }}
        className={`pointer-events-none absolute bottom-4 left-4 z-10 ${
          dark ? "opacity-60" : "opacity-40"
        }`}
      >
        <RoyalCornerFiligree position="bl" className="w-9 h-9" />
      </motion.div>
      <motion.div
        style={{ y: bottomOrnamentY }}
        className={`pointer-events-none absolute bottom-4 right-4 z-10 ${
          dark ? "opacity-60" : "opacity-40"
        }`}
      >
        <RoyalCornerFiligree position="br" className="w-9 h-9" />
      </motion.div>
      {children}
    </section>
  );
}

/**
 * Bingkai Foto Kubah 3D dengan Parallax Halus
 */
function ParallaxRoyalPhotoFrame({
  photoUrl,
  alt,
  initial,
}: {
  photoUrl: string;
  alt: string;
  initial: string;
}) {
  const frameRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: frameRef,
    offset: ["start end", "end start"],
  });
  const innerY = useTransform(scrollYProgress, [0, 1], [-12, 12]);

  return (
    <motion.div
      ref={frameRef}
      initial={{ opacity: 0, y: 26, rotateX: 8 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
      style={{ transformPerspective: 1000 }}
      className="relative mx-auto w-52 h-68 p-2.5 rounded-t-full border border-[#C29542]/65 bg-gradient-to-b from-[#FFFFFF] to-[#F3ECE0] shadow-[0_20px_45px_-18px_rgba(31,31,29,0.28)]"
    >
      <div className="absolute -inset-1.5 rounded-t-full border border-[#C29542]/25 pointer-events-none" />
      <div className="relative w-full h-64 rounded-t-full overflow-hidden bg-[#1F1F1D]">
        {photoUrl ? (
          <motion.img
            style={{ y: innerY, scale: 1.08 }}
            src={photoUrl}
            alt={alt}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-b from-[#252320] to-[#171614] text-[#E6C987]">
            <span className="font-serif italic text-6xl">{initial}</span>
            <span className="mt-2 text-[9px] uppercase tracking-[0.3em] text-[#C29542]/80">
              Hatura Royal
            </span>
          </div>
        )}
        <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-[#C29542]/35 rounded-t-full" />
      </div>
    </motion.div>
  );
}

/**
 * Kartu 3D Tilt & Elevasi Halus untuk Detail Acara dan Amplop Digital
 */
function Royal3DTiltCard({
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
      initial={{ opacity: 0, y: 28, rotateX: 7 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
      whileHover={{ y: -4, rotateX: 1.8, rotateY: -1.8 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.75, delay, ease: [0.22, 1, 0.36, 1] }}
      style={{ transformPerspective: 1100 }}
      className={`will-change-transform ${className}`}
    >
      {children}
    </motion.div>
  );
}

export default function Royal3DMotionView({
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
  const groomInitial = groomName.trim().charAt(0).toUpperCase() || "R";
  const brideInitial = brideName.trim().charAt(0).toUpperCase() || "N";

  const dateParts = getEditorialDateParts(invitation.akad.date);

  const formatInstagramUrl = (handle: string) => {
    const clean = handle.replace(/^@/, "").trim();
    return clean ? `https://instagram.com/${clean}` : "#";
  };

  return (
    <div
      className={`relative w-full bg-[#FAF7F0] text-[#1F1F1D] selection:bg-[#C29542] selection:text-white ${
        !isOpened
          ? forceMobileLayout
            ? "h-[600px] overflow-hidden"
            : "h-screen overflow-hidden"
          : "min-h-screen"
      }`}
    >
      {/* =====================================================================
          KOLOM KIRI DESKTOP (60% FIXED) — ROYAL 3D STAGE
      ===================================================================== */}
      {!forceMobileLayout && (
        <aside className="hidden lg:flex lg:fixed lg:inset-y-0 lg:left-0 lg:w-[60%] overflow-hidden bg-[#161513] text-[#FAF7F0] select-none items-center justify-center p-12">
          {invitation.coverPhotoUrl && (
            <img
              src={invitation.coverPhotoUrl}
              alt={coupleShortTitle}
              className="absolute inset-0 w-full h-full object-cover opacity-28 animate-ken-burns"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-br from-[#141311]/95 via-[#1F1D19]/85 to-[#12110F]/95" />
          <GoldLightParticles />

          {/* Bingkai Ganda Emas Hatura */}
          <div className="pointer-events-none absolute inset-7 border border-[#C29542]/40" />
          <div className="pointer-events-none absolute inset-10 border border-[#C29542]/20" />
          <div className="pointer-events-none absolute top-7 left-7">
            <RoyalCornerFiligree position="tl" />
          </div>
          <div className="pointer-events-none absolute top-7 right-7">
            <RoyalCornerFiligree position="tr" />
          </div>
          <div className="pointer-events-none absolute bottom-7 left-7">
            <RoyalCornerFiligree position="bl" />
          </div>
          <div className="pointer-events-none absolute bottom-7 right-7">
            <RoyalCornerFiligree position="br" />
          </div>

          {/* 3D Floating Center Card */}
          <motion.div
            initial={{ opacity: 0, y: 20, rotateX: 6 }}
            animate={{ opacity: 1, y: 0, rotateX: 0 }}
            transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformPerspective: 1200 }}
            className="relative z-10 max-w-lg text-center flex flex-col items-center"
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#C29542]/45 bg-[#C29542]/10 text-[#E7C986] text-[10px] uppercase tracking-[0.32em] mb-6">
              <Sparkles className="w-3 h-3 text-[#C29542]" />
              <span>The Royal Wedding Celebration</span>
            </div>

            {/* Arch Portrait / Monogram */}
            <div className="relative w-56 h-72 p-2.5 rounded-t-full border border-[#C29542]/65 bg-[#1E1C19]/80 shadow-[0_28px_60px_-15px_rgba(0,0,0,0.75)] mb-7">
              <div className="w-full h-full rounded-t-full overflow-hidden bg-[#24211D] relative">
                {invitation.coverPhotoUrl ? (
                  <img
                    src={invitation.coverPhotoUrl}
                    alt={coupleShortTitle}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center font-serif italic text-5xl text-[#E7C986]">
                    {groomInitial} &amp; {brideInitial}
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#161513]/70 via-transparent to-transparent" />
              </div>
            </div>

            <h1 className="font-serif text-5xl xl:text-6xl font-normal tracking-wide text-[#FAF7F0] leading-tight">
              {groomName}{" "}
              <span className="italic font-light text-[#C29542]">&amp;</span>{" "}
              {brideName}
            </h1>

            <div className="flex items-center gap-4 my-5">
              <span className="w-14 h-[1px] bg-gradient-to-r from-transparent to-[#C29542]" />
              <span className="text-[11px] uppercase tracking-[0.28em] text-[#E7C986]">
                {formatIndonesianDate(invitation.akad.date)}
              </span>
              <span className="w-14 h-[1px] bg-gradient-to-l from-transparent to-[#C29542]" />
            </div>

            <p className="text-xs tracking-[0.18em] uppercase text-[#FAF7F0]/65">
              {invitation.resepsi.venue || invitation.akad.venue}
            </p>
          </motion.div>
        </aside>
      )}

      {/* =====================================================================
          KOLOM KANAN (40% SCROLLABLE DI DESKTOP, 100% DI MOBILE)
      ===================================================================== */}
      <main
        className={`relative w-full ${
          forceMobileLayout ? "" : "lg:ml-[60%] lg:w-[40%]"
        } min-h-screen bg-[#FAF7F0]`}
      >
        {/* ===================================================================
            COVER PEMBUKA 3D: PINTU GERBANG GANDA + SEGEL BULAT EMAS
            (`perspective: 1200px` + `rotateY` halus)
        =================================================================== */}
        <div
          aria-hidden={isOpened}
          className={`${
            forceMobileLayout
              ? "absolute inset-0"
              : "fixed inset-y-0 right-0 left-0 lg:left-[60%]"
          } z-50 perspective-1200 transition-opacity duration-500 ${
            isOpened
              ? "pointer-events-none opacity-0 delay-700"
              : "opacity-100"
          }`}
        >
          {/* Daun Pintu Kiri */}
          <div
            style={{
              transformOrigin: "left center",
              transform: isOpened
                ? "rotateY(-108deg)"
                : "rotateY(0deg)",
              transition:
                "transform 1150ms cubic-bezier(0.22, 1, 0.36, 1)",
            }}
            className="absolute inset-y-0 left-0 w-1/2 bg-gradient-to-br from-[#23211D] via-[#191815] to-[#12110F] border-r border-[#C29542]/60 shadow-[12px_0_35px_rgba(0,0,0,0.55)] overflow-hidden backface-hidden will-change-transform"
          >
            <div className="absolute inset-3 border border-[#C29542]/35 pointer-events-none" />
            <div className="absolute inset-5 border border-[#C29542]/15 pointer-events-none" />
            <div className="absolute top-3 left-3">
              <RoyalCornerFiligree position="tl" className="w-9 h-9" />
            </div>
            <div className="absolute bottom-3 left-3">
              <RoyalCornerFiligree position="bl" className="w-9 h-9" />
            </div>
            <GoldLightParticles className="opacity-65" />
          </div>

          {/* Daun Pintu Kanan */}
          <div
            style={{
              transformOrigin: "right center",
              transform: isOpened
                ? "rotateY(108deg)"
                : "rotateY(0deg)",
              transition:
                "transform 1150ms cubic-bezier(0.22, 1, 0.36, 1)",
            }}
            className="absolute inset-y-0 right-0 w-1/2 bg-gradient-to-bl from-[#23211D] via-[#191815] to-[#12110F] border-l border-[#C29542]/60 shadow-[-12px_0_35px_rgba(0,0,0,0.55)] overflow-hidden backface-hidden will-change-transform"
          >
            <div className="absolute inset-3 border border-[#C29542]/35 pointer-events-none" />
            <div className="absolute inset-5 border border-[#C29542]/15 pointer-events-none" />
            <div className="absolute top-3 right-3">
              <RoyalCornerFiligree position="tr" className="w-9 h-9" />
            </div>
            <div className="absolute bottom-3 right-3">
              <RoyalCornerFiligree position="br" className="w-9 h-9" />
            </div>
            <GoldLightParticles className="opacity-65" />
          </div>

          {/* Konten Tengah & Segel Bulat Kerajaan */}
          <div
            className={`relative z-20 h-full w-full flex flex-col items-center justify-between px-6 py-10 text-center text-[#FAF7F0] transition-all duration-700 ease-out ${
              isOpened
                ? "opacity-0 scale-90 pointer-events-none"
                : "opacity-100 scale-100"
            }`}
          >
            <div className="pt-2">
              <p className="text-[10px] uppercase tracking-[0.35em] text-[#E6C987]">
                The Wedding Celebration Of
              </p>
              <h2 className="mt-2.5 font-serif text-3xl sm:text-4xl text-[#FAF7F0] tracking-wide">
                {groomName}{" "}
                <span className="italic text-[#C29542]">&amp;</span> {brideName}
              </h2>
            </div>

            {/* Segel Bulat Emas 3D di Tengah Gerbang */}
            <div className="relative my-auto flex flex-col items-center">
              <div className="relative w-32 h-32 rounded-full p-1.5 bg-gradient-to-b from-[#E8CB88] via-[#C29542] to-[#8C6723] shadow-[0_14px_40px_rgba(0,0,0,0.65),0_0_28px_rgba(194,149,66,0.38)] flex items-center justify-center">
                <div className="w-full h-full rounded-full bg-[#191815] border border-[#E8CB88]/50 flex flex-col items-center justify-center px-2">
                  <span className="font-serif italic text-3xl text-[#E8CB88] leading-none">
                    {groomInitial}
                    <span className="text-lg text-[#C29542] mx-0.5">&amp;</span>
                    {brideInitial}
                  </span>
                  <span className="mt-1.5 text-[8px] uppercase tracking-[0.28em] text-[#C29542]">
                    Royal Seal
                  </span>
                </div>
              </div>
              <p className="mt-4 text-[10px] uppercase tracking-[0.28em] text-[#E6C987]/85">
                {formatIndonesianDate(invitation.akad.date)}
              </p>
            </div>

            {/* Kartu Nama Tamu & Tombol Buka Gerbang 3D */}
            <div className="w-full max-w-xs rounded-2xl border border-[#C29542]/45 bg-[#1F1D19]/90 backdrop-blur-md px-5 py-5 shadow-2xl">
              <p className="text-[10px] uppercase tracking-[0.28em] text-[#E6C987]/80">
                Kepada Yth. Bapak/Ibu/Saudara/i
              </p>
              <p className="mt-1.5 font-serif text-2xl text-white break-words">
                {displayGuest}
              </p>
              <div className="w-12 h-[1px] bg-[#C29542]/50 mx-auto my-3.5" />
              <button
                type="button"
                onClick={onOpenInvitation}
                className="w-full py-3 px-5 rounded-full bg-gradient-to-r from-[#C29542] via-[#D6AC5C] to-[#B68835] hover:brightness-105 active:scale-[0.98] text-[#1A1815] font-semibold text-xs uppercase tracking-[0.22em] shadow-[0_10px_25px_-5px_rgba(194,149,66,0.55)] flex items-center justify-center gap-2 transition"
              >
                <MailOpen className="w-3.5 h-3.5" />
                <span>Buka Undangan</span>
              </button>
            </div>
          </div>
        </div>

        {/* ===================================================================
            1. HERO PEMBUKA ISI UNDANGAN (DARK ROYAL CHARCOAL + GOLD PARTICLES)
        =================================================================== */}
        <section className="relative min-h-[540px] flex flex-col justify-end px-7 pt-16 pb-12 bg-[#171614] text-[#FAF7F0] overflow-hidden">
          {invitation.coverPhotoUrl && (
            <img
              src={invitation.coverPhotoUrl}
              alt={coupleShortTitle}
              className="absolute inset-0 w-full h-full object-cover opacity-45 animate-ken-burns"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#171614] via-[#171614]/65 to-[#171614]/40" />
          <GoldLightParticles />
          <div className="pointer-events-none absolute inset-4 border border-[#C29542]/35" />

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 text-center"
          >
            <p className="text-[10px] uppercase tracking-[0.34em] text-[#E6C987] mb-3">
              The Wedding Of
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl text-[#FAF7F0] leading-tight">
              {groomName}{" "}
              <span className="italic font-light text-[#C29542]">&amp;</span>{" "}
              {brideName}
            </h1>

            {/* Tipografi Tanggal Royal */}
            <div className="mt-6 inline-flex items-center gap-4 px-5 py-2.5 rounded-full border border-[#C29542]/45 bg-[#1F1D19]/80 backdrop-blur-sm">
              <span className="text-[10px] uppercase tracking-[0.25em] text-[#FAF7F0]/80">
                {dateParts.dayName}
              </span>
              <span className="w-1 h-1 rounded-full bg-[#C29542]" />
              <span className="font-serif text-xl text-[#E6C987] font-semibold">
                {dateParts.dayNumber} {dateParts.monthName} {dateParts.year}
              </span>
            </div>
          </motion.div>
        </section>

        {/* ===================================================================
            2. AYAT / KUTIPAN DOA
        =================================================================== */}
        <ParallaxOrnamentSection className="px-7 py-14 bg-[#FAF7F0] border-b border-[#C29542]/25 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.8 }}
            className="max-w-md mx-auto"
          >
            <Sparkles className="w-5 h-5 text-[#C29542] mx-auto mb-4" />
            <p className="font-serif italic text-lg leading-relaxed text-[#2C2A27]">
              &ldquo;{invitation.quoteText}&rdquo;
            </p>
            {invitation.quoteSource && (
              <p className="mt-4 text-[10px] uppercase tracking-[0.28em] text-[#9A732B] font-semibold">
                — {invitation.quoteSource}
              </p>
            )}
          </motion.div>
        </ParallaxOrnamentSection>

        {/* ===================================================================
            3. PROFIL MEMPELAI (3D ARCH FRAME + PARALLAX)
        =================================================================== */}
        <ParallaxOrnamentSection
          dataSection="mempelai"
          className="px-7 py-16 bg-[#FAF7F0] border-b border-[#C29542]/25 text-center"
        >
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.75 }}
          >
            <p className="text-[10px] uppercase tracking-[0.32em] text-[#9A732B] font-semibold">
              Assalamu&apos;alaikum Wr. Wb.
            </p>
            <h2 className="mt-2 font-serif text-3xl text-[#1F1F1D]">
              Mempelai Berbahagia
            </h2>
            <p className="mt-2 text-xs text-[#5E5A53] leading-relaxed max-w-sm mx-auto">
              Tanpa mengurangi rasa hormat, kami bermaksud mengundang
              Bapak/Ibu/Saudara/i untuk menghadiri acara pernikahan kami:
            </p>
          </motion.div>

          {/* Mempelai Pria */}
          <div className="mt-10">
            <ParallaxRoyalPhotoFrame
              photoUrl={invitation.groom.photoUrl}
              alt={invitation.groom.fullName}
              initial={groomInitial}
            />
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: 0.1 }}
              className="mt-5"
            >
              <h3 className="font-serif text-2xl sm:text-3xl text-[#1F1F1D] font-medium">
                {invitation.groom.fullName}
              </h3>
              <p className="mt-2 text-xs text-[#5E5A53] leading-relaxed max-w-xs mx-auto">
                {invitation.groom.parents}
              </p>
              {invitation.groom.instagram && (
                <a
                  href={formatInstagramUrl(invitation.groom.instagram)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#C29542]/45 bg-white text-[11px] text-[#8E6925] hover:bg-[#C29542] hover:text-white transition"
                >
                  <Instagram className="w-3.5 h-3.5" />
                  <span>{invitation.groom.instagram}</span>
                </a>
              )}
            </motion.div>
          </div>

          <div className="my-9 flex items-center justify-center gap-4">
            <span className="w-12 h-[1px] bg-[#C29542]/45" />
            <span className="font-serif italic text-3xl text-[#C29542]">
              &amp;
            </span>
            <span className="w-12 h-[1px] bg-[#C29542]/45" />
          </div>

          {/* Mempelai Wanita */}
          <div>
            <ParallaxRoyalPhotoFrame
              photoUrl={invitation.bride.photoUrl}
              alt={invitation.bride.fullName}
              initial={brideInitial}
            />
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: 0.1 }}
              className="mt-5"
            >
              <h3 className="font-serif text-2xl sm:text-3xl text-[#1F1F1D] font-medium">
                {invitation.bride.fullName}
              </h3>
              <p className="mt-2 text-xs text-[#5E5A53] leading-relaxed max-w-xs mx-auto">
                {invitation.bride.parents}
              </p>
              {invitation.bride.instagram && (
                <a
                  href={formatInstagramUrl(invitation.bride.instagram)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#C29542]/45 bg-white text-[11px] text-[#8E6925] hover:bg-[#C29542] hover:text-white transition"
                >
                  <Instagram className="w-3.5 h-3.5" />
                  <span>{invitation.bride.instagram}</span>
                </a>
              )}
            </motion.div>
          </div>
        </ParallaxOrnamentSection>

        {/* ===================================================================
            4. LOVE STORY (OPSIONAL)
        =================================================================== */}
        {showLoveStory && (
          <section
            data-section="story"
            className="px-7 py-16 bg-[#F3EDE0] border-b border-[#C29542]/25"
          >
            <div className="text-center mb-10">
              <p className="text-[10px] uppercase tracking-[0.32em] text-[#9A732B] font-semibold">
                Our Journey
              </p>
              <h2 className="mt-2 font-serif text-3xl text-[#1F1F1D]">
                Kisah Perjalanan Cinta
              </h2>
            </div>

            <div className="relative pl-6 border-l border-[#C29542]/45 space-y-6 max-w-md mx-auto">
              {invitation.loveStory
                .filter((s) => s.title.trim())
                .map((item, idx) => (
                  <Royal3DTiltCard
                    key={item.id || idx}
                    delay={idx * 0.08}
                    className="relative rounded-2xl bg-white p-5 border border-[#C29542]/30 shadow-[0_14px_32px_-16px_rgba(31,31,29,0.2)]"
                  >
                    <span className="absolute -left-[31px] top-6 w-3.5 h-3.5 rounded-full bg-[#C29542] ring-4 ring-[#F3EDE0]" />
                    {item.date && (
                      <p className="text-[10px] uppercase tracking-[0.26em] text-[#9A732B] font-semibold">
                        {item.date}
                      </p>
                    )}
                    <h3 className="mt-1 font-serif text-xl text-[#1F1F1D] font-medium">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-xs text-[#5E5A53] leading-relaxed">
                      {item.description}
                    </p>
                  </Royal3DTiltCard>
                ))}
            </div>
          </section>
        )}

        {/* ===================================================================
            5. COUNTDOWN & DETAIL ACARA (3D TILT CARDS + DARK ROYAL CONTRAST)
        =================================================================== */}
        <ParallaxOrnamentSection
          dataSection="acara"
          dark
          className="px-6 py-16 bg-[#181715] text-[#FAF7F0]"
        >
          <GoldLightParticles className="opacity-70" />

          <div className="relative z-10 text-center">
            <p className="text-[10px] uppercase tracking-[0.34em] text-[#E6C987]">
              Save The Date
            </p>
            <h2 className="mt-2 font-serif text-3xl sm:text-4xl text-white">
              Menuju Hari Bahagia
            </h2>

            {/* Countdown Boxes */}
            <div className="mt-7 grid grid-cols-4 gap-2.5 max-w-sm mx-auto">
              {[
                { label: "Hari", value: countdown.days },
                { label: "Jam", value: countdown.hours },
                { label: "Menit", value: countdown.minutes },
                { label: "Detik", value: countdown.seconds },
              ].map((box) => (
                <div
                  key={box.label}
                  className="rounded-xl border border-[#C29542]/45 bg-[#22201C]/90 py-3 px-2 shadow-[0_12px_24px_-10px_rgba(0,0,0,0.65)]"
                >
                  <p className="font-serif text-2xl sm:text-3xl text-[#E8CB88] leading-none">
                    {String(box.value).padStart(2, "0")}
                  </p>
                  <p className="mt-1.5 text-[9px] uppercase tracking-[0.22em] text-[#FAF7F0]/70">
                    {box.label}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Kartu 3D Akad & Resepsi */}
          <div className="relative z-10 mt-10 space-y-6 max-w-md mx-auto">
            {[
              { key: "akad", event: invitation.akad },
              { key: "resepsi", event: invitation.resepsi },
            ].map(({ key, event }, idx) => (
              <Royal3DTiltCard
                key={key}
                delay={idx * 0.12}
                className="rounded-2xl border border-[#C29542]/50 bg-gradient-to-b from-[#24221E] to-[#1B1916] p-6 shadow-[0_22px_45px_-18px_rgba(0,0,0,0.8)] text-center"
              >
                <p className="text-[10px] uppercase tracking-[0.3em] text-[#E6C987]">
                  Rangkaian Acara 0{idx + 1}
                </p>
                <h3 className="mt-1.5 font-serif text-2xl sm:text-3xl text-white">
                  {event.title}
                </h3>
                <div className="w-12 h-[1px] bg-[#C29542]/60 mx-auto my-4" />

                <p className="text-sm font-medium text-[#FAF7F0]">
                  {formatIndonesianDate(event.date)}
                </p>
                <p className="mt-1 text-xs text-[#E6C987] flex items-center justify-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{event.time}</span>
                </p>

                <div className="mt-4 pt-4 border-t border-white/10">
                  <p className="font-serif text-lg text-white font-medium">
                    {event.venue}
                  </p>
                  <p className="mt-1 text-xs text-[#FAF7F0]/70 leading-relaxed">
                    {event.address}
                  </p>
                </div>

                <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {event.mapsUrl && (
                    <a
                      href={event.mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="py-2.5 px-4 rounded-full bg-[#C29542] hover:bg-[#D4A753] text-[#181715] font-semibold text-[11px] uppercase tracking-[0.18em] flex items-center justify-center gap-1.5 transition"
                    >
                      <MapPin className="w-3.5 h-3.5" />
                      <span>Google Maps</span>
                    </a>
                  )}
                  <a
                    href={buildGoogleCalendarUrl(coupleShortTitle, event)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-2.5 px-4 rounded-full border border-[#C29542]/55 hover:bg-[#C29542]/15 text-[#E8CB88] text-[11px] uppercase tracking-[0.18em] flex items-center justify-center gap-1.5 transition"
                  >
                    <CalendarPlus className="w-3.5 h-3.5" />
                    <span>Simpan Kalender</span>
                  </a>
                </div>
              </Royal3DTiltCard>
            ))}
          </div>
        </ParallaxOrnamentSection>

        {/* ===================================================================
            6. GALERI FOTO MOMEN BAHAGIA
        =================================================================== */}
        {showGallery && (
          <section
            data-section="galeri"
            className="px-6 py-16 bg-[#FAF7F0] border-b border-[#C29542]/25"
          >
            <div className="text-center mb-9">
              <p className="text-[10px] uppercase tracking-[0.32em] text-[#9A732B] font-semibold">
                Royal Portrait Gallery
              </p>
              <h2 className="mt-2 font-serif text-3xl text-[#1F1F1D]">
                Galeri Momen Bahagia
              </h2>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {validGallery.map((url, idx) => {
                const isWide = idx % 3 === 0;
                return (
                  <motion.button
                    key={`${url}-${idx}`}
                    type="button"
                    onClick={() => onOpenLightbox(idx)}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: 0.65, delay: (idx % 3) * 0.08 }}
                    className={`group relative overflow-hidden rounded-2xl border border-[#C29542]/35 bg-[#1F1F1D] shadow-md ${
                      isWide ? "col-span-2 aspect-[16/10]" : "aspect-[3/4]"
                    }`}
                  >
                    <img
                      src={url}
                      alt={`Galeri ${coupleShortTitle} ${idx + 1}`}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-end p-3">
                      <span className="w-7 h-7 rounded-full bg-[#C29542] text-[#181715] flex items-center justify-center">
                        <ArrowUpRight className="w-4 h-4" />
                      </span>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </section>
        )}

        {/* ===================================================================
            7. AMPLOP DIGITAL & KIRIM KADO FISIK (3D TILT CARDS)
        =================================================================== */}
        {showGiftSection && (
          <ParallaxOrnamentSection
            dataSection="amplop"
            className="px-6 py-16 bg-[#F3EDE0] border-b border-[#C29542]/25"
          >
            <div className="text-center max-w-sm mx-auto mb-9">
              <Gift className="w-5 h-5 text-[#C29542] mx-auto mb-2.5" />
              <p className="text-[10px] uppercase tracking-[0.32em] text-[#9A732B] font-semibold">
                Wedding Gift
              </p>
              <h2 className="mt-1.5 font-serif text-3xl text-[#1F1F1D]">
                Tanda Kasih
              </h2>
              <p className="mt-2 text-xs text-[#5E5A53] leading-relaxed">
                Doa restu Anda merupakan karunia terindah bagi kami. Namun jika
                ingin memberikan tanda kasih, dapat melalui:
              </p>
            </div>

            <div className="space-y-4 max-w-md mx-auto">
              {invitation.bankAccounts.map((acc, idx) => {
                const isCopied = copiedAccountId === acc.id;
                return (
                  <Royal3DTiltCard
                    key={acc.id}
                    delay={idx * 0.08}
                    className="relative overflow-hidden rounded-2xl border border-[#C29542]/50 bg-gradient-to-br from-[#1F1E1B] via-[#26231E] to-[#171613] text-[#FAF7F0] p-5 shadow-[0_18px_38px_-16px_rgba(31,31,29,0.45)]"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs uppercase tracking-[0.24em] text-[#E8CB88] font-semibold">
                        {acc.bankName}
                      </span>
                      <Heart className="w-4 h-4 text-[#C29542]" />
                    </div>
                    <p className="mt-4 font-mono text-xl tracking-wider text-white">
                      {acc.accountNumber}
                    </p>
                    <div className="mt-4 flex items-center justify-between gap-3">
                      <div>
                        <p className="text-[9px] uppercase tracking-[0.22em] text-[#FAF7F0]/55">
                          Atas Nama
                        </p>
                        <p className="text-xs font-medium text-[#FAF7F0]">
                          {acc.accountHolder}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          onCopyAccount(acc.id, acc.accountNumber)
                        }
                        className="px-3.5 py-2 rounded-full bg-[#C29542] hover:bg-[#D5A854] text-[#181715] font-semibold text-[11px] flex items-center gap-1.5 transition"
                      >
                        {isCopied ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>Tersalin</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Salin Nomor</span>
                          </>
                        )}
                      </button>
                    </div>
                  </Royal3DTiltCard>
                );
              })}

              {showPhysicalGift && (
                <Royal3DTiltCard
                  delay={0.16}
                  className="rounded-2xl border border-[#C29542]/45 bg-white p-5 shadow-[0_14px_32px_-16px_rgba(31,31,29,0.2)]"
                >
                  <div className="flex items-center gap-2 text-[#9A732B] text-xs font-semibold uppercase tracking-[0.22em]">
                    <Package className="w-4 h-4 text-[#C29542]" />
                    <span>Kirim Kado Fisik</span>
                  </div>
                  <p className="mt-3 font-serif text-xl text-[#1F1F1D] font-medium">
                    {invitation.physicalGift.recipientName}
                  </p>
                  {invitation.physicalGift.phone && (
                    <p className="text-xs text-[#5E5A53] mt-0.5">
                      Telp/WA: {invitation.physicalGift.phone}
                    </p>
                  )}
                  <p className="mt-2 text-xs text-[#5E5A53] leading-relaxed">
                    {invitation.physicalGift.address}
                  </p>
                  <button
                    type="button"
                    onClick={onCopyAddress}
                    className="mt-4 w-full py-2.5 px-4 rounded-full border border-[#C29542] text-[#8E6925] hover:bg-[#C29542] hover:text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition"
                  >
                    {addressCopied ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Alamat Tersalin!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Salin Alamat Pengiriman</span>
                      </>
                    )}
                  </button>
                </Royal3DTiltCard>
              )}
            </div>
          </ParallaxOrnamentSection>
        )}

        {/* ===================================================================
            8. RSVP & UCAPAN DOA RESTU
        =================================================================== */}
        <section data-section="ucapan" className="px-6 py-16 bg-[#FAF7F0]">
          <div className="text-center mb-8">
            <p className="text-[10px] uppercase tracking-[0.32em] text-[#9A732B] font-semibold">
              Wishes &amp; Attendance
            </p>
            <h2 className="mt-1.5 font-serif text-3xl text-[#1F1F1D]">
              Konfirmasi &amp; Doa Restu
            </h2>
          </div>

          {/* Statistik Ringkas */}
          <div className="grid grid-cols-3 gap-2.5 max-w-md mx-auto mb-7">
            <div className="rounded-xl bg-white border border-[#C29542]/30 py-3 text-center">
              <p className="font-serif text-2xl text-[#1F1F1D]">{hadirCount}</p>
              <p className="text-[9px] uppercase tracking-[0.22em] text-[#8E6925]">
                Hadir
              </p>
            </div>
            <div className="rounded-xl bg-white border border-[#C29542]/30 py-3 text-center">
              <p className="font-serif text-2xl text-[#1F1F1D]">
                {tidakHadirCount}
              </p>
              <p className="text-[9px] uppercase tracking-[0.22em] text-[#7A746B]">
                Berhalangan
              </p>
            </div>
            <div className="rounded-xl bg-white border border-[#C29542]/30 py-3 text-center">
              <p className="font-serif text-2xl text-[#1F1F1D]">
                {rsvps.length}
              </p>
              <p className="text-[9px] uppercase tracking-[0.22em] text-[#8E6925]">
                Ucapan
              </p>
            </div>
          </div>

          {/* Form RSVP */}
          <form
            onSubmit={onSubmitRsvp}
            className="max-w-md mx-auto rounded-2xl bg-white border border-[#C29542]/35 p-5 shadow-sm space-y-4"
          >
            <div>
              <label className="block text-[10px] uppercase tracking-[0.24em] text-[#6E675E] mb-1.5">
                Nama Tamu
              </label>
              <input
                type="text"
                required
                value={rsvpName}
                onChange={(e) => setRsvpName(e.target.value)}
                placeholder="Tuliskan nama Anda"
                className="w-full rounded-xl border border-[#DED6C6] bg-[#FAF7F0] px-3.5 py-2.5 text-xs text-[#1F1F1D] focus:border-[#C29542] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] uppercase tracking-[0.24em] text-[#6E675E] mb-1.5">
                  Kehadiran
                </label>
                <select
                  value={rsvpAttendance}
                  onChange={(e) =>
                    setRsvpAttendance(e.target.value as AttendanceStatus)
                  }
                  className="w-full rounded-xl border border-[#DED6C6] bg-[#FAF7F0] px-3 py-2.5 text-xs text-[#1F1F1D] focus:border-[#C29542] focus:outline-none"
                >
                  <option value="hadir">Hadir</option>
                  <option value="tidak_hadir">Berhalangan</option>
                  <option value="ragu">Masih Ragu</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] uppercase tracking-[0.24em] text-[#6E675E] mb-1.5">
                  Jumlah Tamu
                </label>
                <select
                  value={rsvpPax}
                  onChange={(e) => setRsvpPax(Number(e.target.value))}
                  className="w-full rounded-xl border border-[#DED6C6] bg-[#FAF7F0] px-3 py-2.5 text-xs text-[#1F1F1D] focus:border-[#C29542] focus:outline-none"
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
              <label className="block text-[10px] uppercase tracking-[0.24em] text-[#6E675E] mb-1.5">
                Ucapan &amp; Doa
              </label>
              <textarea
                rows={3}
                required
                value={rsvpText}
                onChange={(e) => setRsvpText(e.target.value)}
                placeholder="Tuliskan ucapan & doa terbaik untuk mempelai..."
                className="w-full rounded-xl border border-[#DED6C6] bg-[#FAF7F0] px-3.5 py-2.5 text-xs text-[#1F1F1D] focus:border-[#C29542] focus:outline-none resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={submittingRsvp}
              className="w-full py-3 px-5 rounded-full bg-[#1F1F1D] hover:bg-[#C29542] text-[#FAF7F0] hover:text-[#181715] font-semibold text-xs uppercase tracking-[0.22em] flex items-center justify-center gap-2 transition disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              <span>
                {submittingRsvp ? "Mengirim..." : "Kirim Konfirmasi & Doa"}
              </span>
            </button>
          </form>

          {/* Daftar Ucapan */}
          <div className="mt-7 max-w-md mx-auto space-y-3 max-h-96 overflow-y-auto custom-scrollbar pr-1">
            {rsvps.length === 0 ? (
              <p className="py-8 text-center font-serif italic text-base text-[#787066]">
                Jadilah yang pertama menuliskan doa restu.
              </p>
            ) : (
              rsvps.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl bg-white border border-[#C29542]/25 p-4 shadow-sm"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-serif text-lg font-medium text-[#1F1F1D]">
                      {item.guestName}
                    </p>
                    <span className="text-[9px] uppercase tracking-[0.2em] px-2.5 py-0.5 rounded-full bg-[#FAF7F0] border border-[#C29542]/35 text-[#8E6925] shrink-0">
                      {item.attendance === "hadir"
                        ? `Hadir (${item.pax})`
                        : item.attendance === "tidak_hadir"
                        ? "Berhalangan"
                        : "Ragu"}
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-[#4F4B45] leading-relaxed">
                    &ldquo;{item.message}&rdquo;
                  </p>
                  <p className="mt-1.5 text-[10px] text-[#8E867B]">
                    {formatRelativeDate(item.createdAt)}
                  </p>
                </div>
              ))
            )}
          </div>
        </section>

        {/* ===================================================================
            9. FOOTER & WATERMARK HATURA SEAL
        =================================================================== */}
        <footer className="relative px-7 pt-12 pb-28 bg-[#171614] text-[#FAF7F0] text-center overflow-hidden">
          <GoldLightParticles className="opacity-55" />
          <div className="relative z-10">
            <p className="text-[10px] uppercase tracking-[0.3em] text-[#E6C987] mb-2">
              Merupakan Suatu Kehormatan &amp; Kebahagiaan
            </p>
            <p className="font-serif italic text-3xl sm:text-4xl text-white">
              {coupleShortTitle}
            </p>
            <div className="w-12 h-[1px] bg-[#C29542]/60 mx-auto my-5" />
            <div className="flex flex-col items-center justify-center gap-2 opacity-90">
              <img
                src="/brand/logo-seal.png"
                alt="Hatura Seal"
                className="w-10 h-10 object-contain rounded-full bg-white p-0.5"
              />
              <p className="text-[9px] uppercase tracking-[0.26em] text-[#E6C987]/80">
                Dibuat dengan Hatura
              </p>
            </div>
          </div>
        </footer>

        {/* ===================================================================
            10. FLOATING PLAY/PAUSE MUSIK & NAVIGASI BAWAH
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
              className="pointer-events-auto mr-1 w-10 h-10 rounded-full bg-[#181715] text-[#E8CB88] border border-[#C29542]/60 shadow-lg flex items-center justify-center transition-transform duration-300 hover:scale-105"
            >
              {isPlaying ? (
                <Disc3 className="w-4 h-4 animate-spin-slow" />
              ) : (
                <Play className="w-3.5 h-3.5 ml-0.5" />
              )}
            </button>

            <nav className="pointer-events-auto mx-auto w-full max-w-sm rounded-full bg-[#181715]/90 backdrop-blur-md border border-[#C29542]/45 px-3 py-2 flex items-center justify-around shadow-xl">
              {[
                { id: "mempelai", label: "Mempelai", icon: Users },
                { id: "acara", label: "Acara", icon: Clock },
                ...(showGallery
                  ? [{ id: "galeri", label: "Galeri", icon: ImageIcon }]
                  : []),
                { id: "amplop", label: "Hadiah", icon: Gift },
                { id: "ucapan", label: "Ucapan", icon: MessageSquareHeart },
              ].map((nav) => {
                const Icon = nav.icon;
                return (
                  <button
                    key={nav.id}
                    type="button"
                    onClick={() => onScrollToSection(nav.id)}
                    className="flex flex-col items-center gap-0.5 px-2 py-1 text-[#E8CB88] hover:text-white transition-colors"
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span className="text-[8px] uppercase tracking-[0.2em]">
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
