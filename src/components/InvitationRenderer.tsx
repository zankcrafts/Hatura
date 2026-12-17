"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  AttendanceStatus,
  InvitationData,
  RsvpMessage,
  invitationService,
} from "@/lib/invitationService";
import {
  buildGoogleCalendarUrl,
  formatIndonesianDate,
  formatRelativeDate,
  formatShortDateDots,
  parseEventTargetDate,
} from "@/lib/dateUtils";
import { createWeddingAudioController } from "@/lib/audioSynth";
import {
  IslamiMonogramCrest,
  IslamiPersonInitialAvatar,
  KlasikCornerOrnament,
  KlasikGununganEmblem,
  MinimalisLeafDivider,
} from "./ThemeOrnaments";
import MinimalisEditorialView from "./MinimalisEditorialView";
import Royal3DMotionView from "./Royal3DMotionView";
import EditorialTypoView from "./EditorialTypoView";
import {
  CalendarPlus,
  Check,
  ChevronLeft,
  ChevronRight,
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
  Phone,
  Play,
  Send,
  Sparkles,
  Users,
  X,
} from "lucide-react";

interface InvitationRendererProps {
  invitation: InvitationData;
  guestName?: string;
  /**
   * Jika `true`, memaksa tampilan 1 kolom HP (digunakan pada Live Preview di `/editor`
   * walaupun dibuka dari layar desktop lebar).
   */
  forceMobileLayout?: boolean;
  /**
   * Opsional kontrol status buka cover dari luar (misal toggle Cover/Isi di Live Preview `/editor`).
   */
  controlledOpened?: boolean;
  onOpenChange?: (opened: boolean) => void;
  /**
   * Ubah nilai ini untuk memaksa daftar ucapan RSVP dimuat ulang
   * (misal setelah ucapan spam dihapus dari Dashboard Editor).
   */
  rsvpRefreshKey?: number;
}

interface ThemePalette {
  pageBg: string;
  panelBg: string;
  cardBg: string;
  cardBorder: string;
  accentBg: string;
  accentHover: string;
  accentText: string;
  accentSoftBg: string;
  headingText: string;
  bodyText: string;
  mutedText: string;
  navBg: string;
  badgeBg: string;
  inputBg: string;
}

const THEME_PALETTES: Record<InvitationData["theme"], ThemePalette> = {
  minimalis: {
    pageBg: "bg-[#FAF8F4]",
    panelBg: "bg-[#F3EFE8]",
    cardBg: "bg-white",
    cardBorder: "border-[#DCE3DD]",
    accentBg: "bg-[#53685B]",
    accentHover: "hover:bg-[#43564A]",
    accentText: "text-[#4D6255]",
    accentSoftBg: "bg-[#E9EFEA]",
    headingText: "text-[#2A332D]",
    bodyText: "text-[#4A524D]",
    mutedText: "text-[#7A847D]",
    navBg: "bg-white/95 border-[#DCE3DD]",
    badgeBg: "bg-[#E9EFEA] text-[#43564A]",
    inputBg: "bg-[#FAF8F4] border-[#D5DDD7] text-[#2A332D]",
  },
  klasik: {
    pageBg: "bg-[#F6EDD9]",
    panelBg: "bg-[#24160E]",
    cardBg: "bg-[#FDF8EC]",
    cardBorder: "border-[#C9A24D]/45",
    accentBg: "bg-[#3A2316]",
    accentHover: "hover:bg-[#26160D]",
    accentText: "text-[#8D6820]",
    accentSoftBg: "bg-[#EFE1C2]",
    headingText: "text-[#2B190F]",
    bodyText: "text-[#4D3729]",
    mutedText: "text-[#7D634E]",
    navBg: "bg-[#26160D]/95 border-[#C9A24D]/50",
    badgeBg: "bg-[#3A2316] text-[#EAD08E]",
    inputBg: "bg-[#FFFDF7] border-[#C9A24D]/50 text-[#2B190F]",
  },
  islami: {
    pageBg: "bg-[#F6FBF8]",
    panelBg: "bg-[#0D4A32]",
    cardBg: "bg-white",
    cardBorder: "border-emerald-800/15",
    accentBg: "bg-[#125B3E]",
    accentHover: "hover:bg-[#0D462F]",
    accentText: "text-[#125B3E]",
    accentSoftBg: "bg-[#E6F4EC]",
    headingText: "text-[#0F3828]",
    bodyText: "text-[#355446]",
    mutedText: "text-[#638274]",
    navBg: "bg-white/95 border-emerald-800/15",
    badgeBg: "bg-[#E6F4EC] text-[#0F4D34]",
    inputBg: "bg-[#F9FCFA] border-emerald-800/20 text-[#0F3828]",
  },
  "royal-3d-motion": {
    pageBg: "bg-[#FAF7F0]",
    panelBg: "bg-[#171614]",
    cardBg: "bg-white",
    cardBorder: "border-[#C29542]/35",
    accentBg: "bg-[#C29542]",
    accentHover: "hover:bg-[#A87E32]",
    accentText: "text-[#9A732B]",
    accentSoftBg: "bg-[#F3EDE0]",
    headingText: "text-[#1F1F1D]",
    bodyText: "text-[#4F4B45]",
    mutedText: "text-[#7D776D]",
    navBg: "bg-[#181715]/90 border-[#C29542]/45",
    badgeBg: "bg-[#F3EDE0] text-[#8E6925]",
    inputBg: "bg-[#FAF7F0] border-[#DED6C6] text-[#1F1F1D]",
  },
  "editorial-typo": {
    pageBg: "bg-[#FAF7F0]",
    panelBg: "bg-[#FAF7F0]",
    cardBg: "bg-white",
    cardBorder: "border-[#1F1F1D]/20",
    accentBg: "bg-[#1F1F1D]",
    accentHover: "hover:bg-[#C29542]",
    accentText: "text-[#C29542]",
    accentSoftBg: "bg-[#F3EDE0]",
    headingText: "text-[#1F1F1D]",
    bodyText: "text-[#4F4B45]",
    mutedText: "text-[#7D776D]",
    navBg: "bg-[#FAF7F0]/95 border-[#1F1F1D]/25",
    badgeBg: "bg-white text-[#1F1F1D]",
    inputBg: "bg-transparent border-[#1F1F1D]/25 text-[#1F1F1D]",
  },
};

export default function InvitationRenderer({
  invitation,
  guestName = "Tamu Undangan",
  forceMobileLayout = false,
  controlledOpened,
  onOpenChange,
  rsvpRefreshKey = 0,
}: InvitationRendererProps) {
  const [internalOpened, setInternalOpened] = useState(false);
  const isOpened =
    typeof controlledOpened === "boolean" ? controlledOpened : internalOpened;

  const setOpened = (val: boolean) => {
    setInternalOpened(val);
    onOpenChange?.(val);
  };

  const theme = invitation.theme || "minimalis";
  const palette = THEME_PALETTES[theme] || THEME_PALETTES.minimalis;
  const isIslami = theme === "islami";
  const isKlasik = theme === "klasik";
  const isMinimalis = theme === "minimalis";
  const isRoyal3D = theme === "royal-3d-motion";
  const isEditorialTypo = theme === "editorial-typo";

  const displayGuest = guestName.trim() || "Tamu Undangan";
  const groomInitial =
    (invitation.groom.nickname || invitation.groom.fullName || "P")
      .trim()
      .charAt(0)
      .toUpperCase() || "P";
  const brideInitial =
    (invitation.bride.nickname || invitation.bride.fullName || "W")
      .trim()
      .charAt(0)
      .toUpperCase() || "W";
  const coupleShortTitle = `${invitation.groom.nickname || "Mempelai Pria"} & ${
    invitation.bride.nickname || "Mempelai Wanita"
  }`;

  // Audio state
  const audioRef = useRef<ReturnType<typeof createWeddingAudioController> | null>(
    null
  );
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    const controller = createWeddingAudioController(invitation.musicTrack);
    audioRef.current = controller;
    setIsPlaying(false);
    return () => {
      controller.destroy();
      audioRef.current = null;
    };
  }, [invitation.musicTrack]);

  const handleOpenInvitation = async () => {
    setOpened(true);
    if (audioRef.current) {
      await audioRef.current.play();
      setIsPlaying(audioRef.current.isPlaying());
    }
  };

  const toggleMusic = async () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      await audioRef.current.play();
      setIsPlaying(audioRef.current.isPlaying());
    }
  };

  // Real-time Countdown Timer
  const [countdown, setCountdown] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    isPast: false,
  });

  useEffect(() => {
    const updateTimer = () => {
      const target = parseEventTargetDate(
        invitation.akad.date,
        invitation.akad.time
      ).getTime();
      const diff = target - Date.now();
      if (diff <= 0) {
        setCountdown({
          days: 0,
          hours: 0,
          minutes: 0,
          seconds: 0,
          isPast: true,
        });
        return;
      }
      setCountdown({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((diff / (1000 * 60)) % 60),
        seconds: Math.floor((diff / 1000) % 60),
        isPast: false,
      });
    };

    updateTimer();
    const interval = window.setInterval(updateTimer, 1000);
    return () => window.clearInterval(interval);
  }, [invitation.akad.date, invitation.akad.time]);

  // Lightbox state
  const validGallery = (invitation.gallery || []).filter((url) =>
    Boolean(url && url.trim())
  );
  // Khusus tema Islami (dan tema lain jika kosong), sembunyikan galeri otomatis jika kosong
  const showGallery = validGallery.length > 0;
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  // Copy rekening toast & state
  const [copiedAccountId, setCopiedAccountId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2800);
  };

  const handleCopyAccount = async (id: string, numberStr: string) => {
    try {
      await navigator.clipboard.writeText(numberStr);
    } catch {
      // Fallback textarea copy
      const el = document.createElement("textarea");
      el.value = numberStr;
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
    }
    setCopiedAccountId(id);
    showToast(`Nomor rekening ${numberStr} berhasil disalin!`);
    window.setTimeout(() => {
      setCopiedAccountId((curr) => (curr === id ? null : curr));
    }, 2500);
  };

  const PHYSICAL_GIFT_COPY_ID = "physical-gift-address";
  const handleCopyAddress = async () => {
    const gift = invitation.physicalGift;
    const text = `${gift.recipientName}${gift.phone ? ` (${gift.phone})` : ""}\n${gift.address}`;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const el = document.createElement("textarea");
      el.value = text;
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
    }
    setCopiedAccountId(PHYSICAL_GIFT_COPY_ID);
    showToast("Alamat pengiriman kado berhasil disalin!");
    window.setTimeout(() => {
      setCopiedAccountId((curr) =>
        curr === PHYSICAL_GIFT_COPY_ID ? null : curr
      );
    }, 2500);
  };

  const showLoveStory =
    invitation.loveStoryEnabled &&
    (invitation.loveStory || []).some((s) => s.title.trim());
  const showPhysicalGift =
    Boolean(invitation.physicalGift?.enabled) &&
    Boolean(invitation.physicalGift?.address.trim());
  const showGiftSection =
    invitation.bankAccounts.length > 0 || showPhysicalGift;

  // RSVP & Ucapan Doa state
  const [rsvps, setRsvps] = useState<RsvpMessage[]>([]);
  const [rsvpName, setRsvpName] = useState(
    displayGuest !== "Tamu Undangan" ? displayGuest : ""
  );
  const [rsvpAttendance, setRsvpAttendance] =
    useState<AttendanceStatus>("hadir");
  const [rsvpPax, setRsvpPax] = useState(1);
  const [rsvpText, setRsvpText] = useState("");
  const [submittingRsvp, setSubmittingRsvp] = useState(false);

  useEffect(() => {
    if (displayGuest !== "Tamu Undangan") {
      setRsvpName(displayGuest);
    }
  }, [displayGuest]);

  useEffect(() => {
    let active = true;
    invitationService.getRsvpsBySlug(invitation.slug).then((data) => {
      if (active) setRsvps(data);
    });
    return () => {
      active = false;
    };
  }, [invitation.slug, rsvpRefreshKey]);

  const handleRsvpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rsvpName.trim() || !rsvpText.trim()) {
      showToast("Mohon lengkapi nama dan ucapan doa Anda.");
      return;
    }
    setSubmittingRsvp(true);
    try {
      const created = await invitationService.addRsvp(invitation.slug, {
        guestName: rsvpName,
        attendance: rsvpAttendance,
        pax: rsvpPax,
        message: rsvpText,
      });
      setRsvps((prev) => [created, ...prev]);
      setRsvpText("");
      showToast("Terima kasih! Konfirmasi & doa Anda telah tersimpan.");
    } finally {
      setSubmittingRsvp(false);
    }
  };

  // Container ref untuk smooth scroll (mendukung window scroll maupun container preview HP)
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const scrollToSection = (sectionId: string) => {
    const container = scrollContainerRef.current;
    if (!container) return;
    const target = container.querySelector<HTMLElement>(
      `[data-section="${sectionId}"]`
    );
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const hadirCount = rsvps.filter((r) => r.attendance === "hadir").length;
  const tidakHadirCount = rsvps.filter(
    (r) => r.attendance === "tidak_hadir"
  ).length;

  const formatInstagramUrl = (handle: string) => {
    const clean = handle.replace(/^@/, "").trim();
    return clean ? `https://instagram.com/${clean}` : "#";
  };

  const weddingHeaderLabel = isIslami
    ? "Walimatul 'Ursy"
    : isKlasik
    ? "Pawiwahan Agung"
    : "The Wedding Of";

  return (
    <div
      ref={scrollContainerRef}
      className={`relative w-full overflow-x-hidden ${palette.pageBg} ${
        forceMobileLayout
          ? !isOpened
            ? "h-full overflow-hidden"
            : "min-h-full"
          : "min-h-screen"
      }`}
    >
      {/* Toast Notifikasi Salin Rekening / RSVP */}
      {toastMessage && (
        <div
          className={`${
            forceMobileLayout ? "sticky top-3 mx-auto w-[90%]" : "fixed top-5 left-1/2 -translate-x-1/2"
          } z-[60] px-4 py-2.5 rounded-full shadow-lg text-xs font-medium flex items-center justify-center gap-2 bg-stone-900 text-white animate-fade-in-up`}
        >
          <Check className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* =====================================================================
          TEMA MODULAR: ROYAL 3D MOTION / EDITORIAL TYPOGRAPHY / MINIMALIS
      ===================================================================== */}
      {isRoyal3D ? (
        <Royal3DMotionView
          invitation={invitation}
          displayGuest={displayGuest}
          forceMobileLayout={forceMobileLayout}
          isOpened={isOpened}
          onOpenInvitation={handleOpenInvitation}
          isPlaying={isPlaying}
          onToggleMusic={toggleMusic}
          countdown={countdown}
          validGallery={validGallery}
          showGallery={showGallery}
          onOpenLightbox={(idx) => setLightboxIdx(idx)}
          copiedAccountId={copiedAccountId}
          onCopyAccount={handleCopyAccount}
          rsvps={rsvps}
          hadirCount={hadirCount}
          tidakHadirCount={tidakHadirCount}
          rsvpName={rsvpName}
          setRsvpName={setRsvpName}
          rsvpAttendance={rsvpAttendance}
          setRsvpAttendance={setRsvpAttendance}
          rsvpPax={rsvpPax}
          setRsvpPax={setRsvpPax}
          rsvpText={rsvpText}
          setRsvpText={setRsvpText}
          submittingRsvp={submittingRsvp}
          onSubmitRsvp={handleRsvpSubmit}
          onScrollToSection={scrollToSection}
          showLoveStory={showLoveStory}
          showPhysicalGift={showPhysicalGift}
          showGiftSection={showGiftSection}
          addressCopied={copiedAccountId === PHYSICAL_GIFT_COPY_ID}
          onCopyAddress={handleCopyAddress}
        />
      ) : isEditorialTypo ? (
        <EditorialTypoView
          invitation={invitation}
          displayGuest={displayGuest}
          forceMobileLayout={forceMobileLayout}
          isOpened={isOpened}
          onOpenInvitation={handleOpenInvitation}
          isPlaying={isPlaying}
          onToggleMusic={toggleMusic}
          countdown={countdown}
          validGallery={validGallery}
          showGallery={showGallery}
          onOpenLightbox={(idx) => setLightboxIdx(idx)}
          copiedAccountId={copiedAccountId}
          onCopyAccount={handleCopyAccount}
          rsvps={rsvps}
          hadirCount={hadirCount}
          tidakHadirCount={tidakHadirCount}
          rsvpName={rsvpName}
          setRsvpName={setRsvpName}
          rsvpAttendance={rsvpAttendance}
          setRsvpAttendance={setRsvpAttendance}
          rsvpPax={rsvpPax}
          setRsvpPax={setRsvpPax}
          rsvpText={rsvpText}
          setRsvpText={setRsvpText}
          submittingRsvp={submittingRsvp}
          onSubmitRsvp={handleRsvpSubmit}
          onScrollToSection={scrollToSection}
          showLoveStory={showLoveStory}
          showPhysicalGift={showPhysicalGift}
          showGiftSection={showGiftSection}
          addressCopied={copiedAccountId === PHYSICAL_GIFT_COPY_ID}
          onCopyAddress={handleCopyAddress}
        />
      ) : isMinimalis ? (
        <MinimalisEditorialView
          invitation={invitation}
          displayGuest={displayGuest}
          forceMobileLayout={forceMobileLayout}
          isOpened={isOpened}
          onOpenInvitation={handleOpenInvitation}
          isPlaying={isPlaying}
          onToggleMusic={toggleMusic}
          countdown={countdown}
          validGallery={validGallery}
          showGallery={showGallery}
          onOpenLightbox={(idx) => setLightboxIdx(idx)}
          copiedAccountId={copiedAccountId}
          onCopyAccount={handleCopyAccount}
          rsvps={rsvps}
          hadirCount={hadirCount}
          tidakHadirCount={tidakHadirCount}
          rsvpName={rsvpName}
          setRsvpName={setRsvpName}
          rsvpAttendance={rsvpAttendance}
          setRsvpAttendance={setRsvpAttendance}
          rsvpPax={rsvpPax}
          setRsvpPax={setRsvpPax}
          rsvpText={rsvpText}
          setRsvpText={setRsvpText}
          submittingRsvp={submittingRsvp}
          onSubmitRsvp={handleRsvpSubmit}
          onScrollToSection={scrollToSection}
          showLoveStory={showLoveStory}
          showPhysicalGift={showPhysicalGift}
          showGiftSection={showGiftSection}
          addressCopied={copiedAccountId === PHYSICAL_GIFT_COPY_ID}
          onCopyAddress={handleCopyAddress}
        />
      ) : (
        <>
      {/* =====================================================================
          KOLOM KIRI DESKTOP (60% FIXED) - HANYA TAMPIL DI DESKTOP >= 1024px
          SAAT TIDAK DALAM MODE LIVE PREVIEW HP (`!forceMobileLayout`)
      ===================================================================== */}
      {!forceMobileLayout && (
        <aside className="hidden lg:flex lg:fixed lg:inset-y-0 lg:left-0 lg:w-[60%] overflow-hidden select-none">
          {/* Tema Minimalis Elegan Desktop Visual */}
          {isMinimalis && (
            <div className="relative w-full h-full flex flex-col justify-end p-14 text-white bg-[#39483E]">
              {invitation.coverPhotoUrl && (
                <img
                  src={invitation.coverPhotoUrl}
                  alt={coupleShortTitle}
                  className="absolute inset-0 w-full h-full object-cover opacity-80 scale-105"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#1F2922]/90 via-[#2A362E]/35 to-black/20" />
              <div className="absolute inset-7 border border-white/30 pointer-events-none" />

              <div className="relative z-10 max-w-xl">
                <p className="uppercase tracking-[0.35em] text-xs text-stone-200 mb-3">
                  {weddingHeaderLabel}
                </p>
                <h1 className="font-serif text-6xl xl:text-7xl font-normal tracking-wide text-white leading-tight">
                  {invitation.groom.nickname || "Mempelai"}{" "}
                  <span className="italic font-light text-[#D5E2D8]">&amp;</span>{" "}
                  {invitation.bride.nickname || "Mempelai"}
                </h1>
                <div className="w-20 h-[1px] bg-white/50 my-5" />
                <p className="text-sm tracking-[0.22em] uppercase text-stone-200">
                  {formatIndonesianDate(invitation.akad.date)}
                </p>
              </div>
            </div>
          )}

          {/* Tema Klasik Adat / Jawa Desktop Visual */}
          {isKlasik && (
            <div className="relative w-full h-full flex flex-col items-center justify-center p-14 text-center bg-[#23150D] text-[#F5ECD7]">
              {invitation.coverPhotoUrl && (
                <img
                  src={invitation.coverPhotoUrl}
                  alt={coupleShortTitle}
                  className="absolute inset-0 w-full h-full object-cover opacity-35 mix-blend-luminosity"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-b from-[#1D110A]/85 via-[#25160E]/75 to-[#1D110A]/95" />

              {/* Bingkai Ornamen Klasik Emas */}
              <div className="absolute inset-6 border border-[#C9A24D]/45 pointer-events-none" />
              <div className="absolute inset-9 border border-dashed border-[#C9A24D]/30 pointer-events-none" />
              <div className="absolute top-6 left-6">
                <KlasikCornerOrnament position="tl" />
              </div>
              <div className="absolute top-6 right-6">
                <KlasikCornerOrnament position="tr" />
              </div>
              <div className="absolute bottom-6 left-6">
                <KlasikCornerOrnament position="bl" />
              </div>
              <div className="absolute bottom-6 right-6">
                <KlasikCornerOrnament position="br" />
              </div>

              <div className="relative z-10 max-w-lg flex flex-col items-center">
                <KlasikGununganEmblem className="w-20 h-24 text-[#D9B45B] mb-4" />
                <p className="uppercase tracking-[0.35em] text-xs text-[#E2C178] mb-3">
                  {weddingHeaderLabel}
                </p>
                <h1 className="font-display text-6xl font-medium text-[#FAF1DC] leading-tight">
                  {invitation.groom.nickname || "Pria"}{" "}
                  <span className="text-[#D9B45B] italic font-serif">&amp;</span>{" "}
                  {invitation.bride.nickname || "Wanita"}
                </h1>
                <p className="mt-5 px-6 py-2 rounded-full border border-[#C9A24D]/50 bg-[#352014]/80 text-xs uppercase tracking-[0.25em] text-[#EAD08E]">
                  {formatIndonesianDate(invitation.akad.date)}
                </p>
              </div>
            </div>
          )}

          {/* Tema Islami Modern (Tanpa Foto) Desktop Visual */}
          {isIslami && (
            <div className="relative w-full h-full flex flex-col items-center justify-center p-14 text-center bg-gradient-to-br from-[#0A3D29] via-[#105339] to-[#082E1F] text-white">
              {/* Pola Geometris Halus */}
              <div
                className="absolute inset-0 opacity-10"
                style={{
                  backgroundImage:
                    "radial-gradient(circle at 25px 25px, #ffffff 1.5px, transparent 0)",
                  backgroundSize: "50px 50px",
                }}
              />
              {/* Lengkungan Mihrab Elegan */}
              <div className="relative z-10 w-full max-w-md rounded-t-[220px] rounded-b-3xl border border-[#D4B46A]/45 bg-white/[0.04] backdrop-blur-sm px-10 py-14 flex flex-col items-center shadow-2xl">
                <p
                  className="text-2xl text-[#E9D196] mb-3 font-serif"
                  dir="rtl"
                >
                  بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                </p>
                <p className="uppercase tracking-[0.3em] text-[11px] text-emerald-200 mb-6">
                  {weddingHeaderLabel}
                </p>

                <IslamiMonogramCrest
                  groomInitial={groomInitial}
                  brideInitial={brideInitial}
                  size="lg"
                />

                <h1 className="mt-6 font-serif text-5xl font-semibold text-white tracking-wide">
                  {invitation.groom.nickname || "Mempelai"}{" "}
                  <span className="text-[#E9D196] italic font-normal">&amp;</span>{" "}
                  {invitation.bride.nickname || "Mempelai"}
                </h1>
                <p className="mt-4 text-xs uppercase tracking-[0.24em] text-emerald-200/90">
                  {formatIndonesianDate(invitation.akad.date)}
                </p>
              </div>
            </div>
          )}
        </aside>
      )}

      {/* =====================================================================
          KOLOM KANAN DESKTOP (40% SCROLLABLE) / 1 KOLOM PENUH DI HP
      ===================================================================== */}
      <main
        className={`relative w-full ${
          forceMobileLayout ? "" : "lg:ml-[60%] lg:w-[40%]"
        }`}
      >
        {/* -------------------------------------------------------------------
            1. COVER PEMBUKA LAYAR PENUH (Tampil sebelum tombol "Buka Undangan")
        ------------------------------------------------------------------- */}
        {!isOpened ? (
          <section
            className={`relative w-full ${
              forceMobileLayout ? "min-h-[600px] h-full" : "min-h-screen"
            } flex flex-col items-center justify-between px-6 py-12 text-center overflow-hidden ${
              isKlasik
                ? "bg-[#24160E] text-[#F7EEDB]"
                : isIslami
                ? "bg-gradient-to-b from-[#0F4D34] via-[#135C3F] to-[#0B3B28] text-white"
                : "bg-[#F4F1EA] text-[#2A332D]"
            }`}
          >
            {/* Ornamen Latar Cover sesuai Tema */}
            {isMinimalis && invitation.coverPhotoUrl && (
              <>
                <img
                  src={invitation.coverPhotoUrl}
                  alt={coupleShortTitle}
                  className="absolute inset-0 w-full h-full object-cover opacity-20"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-[#FAF8F4]/85 via-[#FAF8F4]/75 to-[#EDEAE1]/95" />
                <div className="absolute inset-4 border border-[#53685B]/25 pointer-events-none" />
              </>
            )}

            {isKlasik && (
              <>
                {invitation.coverPhotoUrl && (
                  <img
                    src={invitation.coverPhotoUrl}
                    alt={coupleShortTitle}
                    className="absolute inset-0 w-full h-full object-cover opacity-20 mix-blend-luminosity"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-b from-[#20130B]/90 via-[#28180E]/85 to-[#1B1009]/95" />
                <div className="absolute inset-3.5 border border-[#C9A24D]/45 pointer-events-none" />
                <div className="absolute top-3.5 left-3.5">
                  <KlasikCornerOrnament position="tl" />
                </div>
                <div className="absolute top-3.5 right-3.5">
                  <KlasikCornerOrnament position="tr" />
                </div>
                <div className="absolute bottom-3.5 left-3.5">
                  <KlasikCornerOrnament position="bl" />
                </div>
                <div className="absolute bottom-3.5 right-3.5">
                  <KlasikCornerOrnament position="br" />
                </div>
              </>
            )}

            {isIslami && (
              <div className="absolute inset-4 rounded-t-[160px] rounded-b-2xl border border-[#D4B46A]/35 pointer-events-none" />
            )}

            {/* Bagian Atas Cover */}
            <div className="relative z-10 pt-4">
              {isIslami && (
                <p className="font-serif text-lg text-[#EAD092] mb-2" dir="rtl">
                  بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                </p>
              )}
              <p
                className={`text-[11px] uppercase tracking-[0.3em] font-medium ${
                  isKlasik
                    ? "text-[#E2C178]"
                    : isIslami
                    ? "text-emerald-200"
                    : "text-[#53685B]"
                }`}
              >
                {weddingHeaderLabel}
              </p>
            </div>

            {/* Bagian Tengah Cover: Visual / Foto / Monogram + Nama Pengantin */}
            <div className="relative z-10 my-6 flex flex-col items-center">
              {isIslami ? (
                <IslamiMonogramCrest
                  groomInitial={groomInitial}
                  brideInitial={brideInitial}
                  size="md"
                />
              ) : isKlasik ? (
                invitation.coverPhotoUrl ? (
                  <div className="relative p-1.5 rounded-t-full rounded-b-2xl border-2 border-[#C9A24D] shadow-xl mb-4">
                    <img
                      src={invitation.coverPhotoUrl}
                      alt={coupleShortTitle}
                      className="w-40 h-52 object-cover rounded-t-full rounded-b-xl"
                    />
                  </div>
                ) : (
                  <KlasikGununganEmblem className="w-16 h-20 text-[#D9B45B] mb-3" />
                )
              ) : (
                invitation.coverPhotoUrl && (
                  <div className="relative p-1.5 rounded-t-full bg-white shadow-md border border-[#DCE3DD] mb-5">
                    <img
                      src={invitation.coverPhotoUrl}
                      alt={coupleShortTitle}
                      className="w-40 h-52 object-cover rounded-t-full"
                    />
                  </div>
                )
              )}

              <h1
                className={`mt-3 font-serif text-4xl sm:text-5xl font-semibold tracking-wide leading-tight ${
                  isKlasik
                    ? "text-[#FAF0DA] font-display"
                    : isIslami
                    ? "text-white"
                    : "text-[#2A332D]"
                }`}
              >
                {invitation.groom.nickname || "Pria"}{" "}
                <span
                  className={`italic font-normal ${
                    isKlasik
                      ? "text-[#D9B45B]"
                      : isIslami
                      ? "text-[#EAD092]"
                      : "text-[#5B7065]"
                  }`}
                >
                  &amp;
                </span>{" "}
                {invitation.bride.nickname || "Wanita"}
              </h1>

              <p
                className={`mt-2 text-xs tracking-[0.28em] uppercase ${
                  isKlasik
                    ? "text-[#D7BE88]"
                    : isIslami
                    ? "text-emerald-200"
                    : "text-[#637267]"
                }`}
              >
                {formatShortDateDots(invitation.akad.date)}
              </p>
            </div>

            {/* Bagian Bawah Cover: Kartu Nama Tamu & Tombol Buka Undangan */}
            <div className="relative z-10 w-full max-w-xs mx-auto pb-2">
              <div
                className={`rounded-2xl px-5 py-4 mb-4 backdrop-blur-sm border ${
                  isKlasik
                    ? "bg-[#331F14]/80 border-[#C9A24D]/40"
                    : isIslami
                    ? "bg-white/10 border-white/20"
                    : "bg-white/85 border-[#DCE3DD] shadow-sm"
                }`}
              >
                <p
                  className={`text-[11px] mb-1 ${
                    isKlasik
                      ? "text-[#D9C398]"
                      : isIslami
                      ? "text-emerald-100"
                      : "text-[#6D7870]"
                  }`}
                >
                  Kepada Yth. Bapak/Ibu/Saudara/i:
                </p>
                <p
                  className={`text-base font-semibold break-words ${
                    isKlasik
                      ? "text-[#FFF6E3]"
                      : isIslami
                      ? "text-white"
                      : "text-[#242D27]"
                  }`}
                >
                  {displayGuest}
                </p>
              </div>

              <button
                type="button"
                onClick={handleOpenInvitation}
                className={`w-full py-3.5 px-6 rounded-full font-medium text-sm shadow-lg transition-all active:scale-[0.98] flex items-center justify-center gap-2 ${
                  isKlasik
                    ? "bg-gradient-to-r from-[#C9A24D] to-[#DFBD69] text-[#23140B] hover:brightness-105 font-semibold"
                    : isIslami
                    ? "bg-[#EAD092] text-[#0B3B28] hover:bg-[#F2DC9F] font-semibold"
                    : "bg-[#53685B] text-white hover:bg-[#43564A]"
                }`}
              >
                <MailOpen className="w-4 h-4" />
                <span>Buka Undangan</span>
              </button>
            </div>
          </section>
        ) : (
          /* -----------------------------------------------------------------
              ISI UNDANGAN LENGKAP (SETELAH COVER DIBUKA)
          ----------------------------------------------------------------- */
          <div className="pb-28">
            {/* HERO MINI DI ATAS ISI UNDANGAN */}
            <section
              data-section="home"
              className={`relative px-6 pt-12 pb-10 text-center overflow-hidden ${
                isKlasik
                  ? "bg-[#26170E] text-[#F6EDD9]"
                  : isIslami
                  ? "bg-gradient-to-b from-[#0E4D34] to-[#156345] text-white"
                  : "bg-[#EFECE4] text-[#2A332D]"
              }`}
            >
              {isKlasik && (
                <>
                  <div className="absolute top-3 left-3">
                    <KlasikCornerOrnament position="tl" />
                  </div>
                  <div className="absolute top-3 right-3">
                    <KlasikCornerOrnament position="tr" />
                  </div>
                </>
              )}

              {isIslami && (
                <p className="font-serif text-lg text-[#EAD092] mb-2" dir="rtl">
                  بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                </p>
              )}

              <p
                className={`text-[11px] uppercase tracking-[0.3em] mb-3 ${
                  isKlasik
                    ? "text-[#E2C178]"
                    : isIslami
                    ? "text-emerald-200"
                    : "text-[#53685B]"
                }`}
              >
                {weddingHeaderLabel}
              </p>

              {isIslami ? (
                <div className="my-3">
                  <IslamiMonogramCrest
                    groomInitial={groomInitial}
                    brideInitial={brideInitial}
                    size="sm"
                  />
                </div>
              ) : (
                invitation.coverPhotoUrl && (
                  <div className="mx-auto mb-5 w-36 h-48 rounded-t-full overflow-hidden border-2 border-white/60 shadow-md">
                    <img
                      src={invitation.coverPhotoUrl}
                      alt={coupleShortTitle}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )
              )}

              <h2 className="font-serif text-4xl font-semibold tracking-wide">
                {coupleShortTitle}
              </h2>
              <p
                className={`mt-2 text-xs uppercase tracking-[0.22em] ${
                  isKlasik
                    ? "text-[#D8BF88]"
                    : isIslami
                    ? "text-emerald-100"
                    : "text-[#5E6B62]"
                }`}
              >
                {formatIndonesianDate(invitation.akad.date)}
              </p>
            </section>

            {/* 2. KUTIPAN / AYAT SUCI */}
            <section className="px-6 py-10 text-center">
              <div
                className={`rounded-3xl p-6 sm:p-7 border ${palette.cardBg} ${palette.cardBorder} shadow-sm relative overflow-hidden`}
              >
                <div className="flex justify-center mb-4">
                  {isMinimalis && <MinimalisLeafDivider />}
                  {isKlasik && (
                    <KlasikGununganEmblem className="w-11 h-14 text-[#C9A24D]" />
                  )}
                  {isIslami && (
                    <Sparkles className="w-6 h-6 text-[#125B3E] opacity-80" />
                  )}
                </div>

                <p
                  className={`font-serif italic text-base sm:text-lg leading-relaxed ${palette.bodyText}`}
                >
                  &ldquo;{invitation.quoteText}&rdquo;
                </p>
                {invitation.quoteSource && (
                  <p
                    className={`mt-4 text-xs font-semibold uppercase tracking-[0.2em] ${palette.accentText}`}
                  >
                    — {invitation.quoteSource} —
                  </p>
                )}
              </div>
            </section>

            {/* 3. PROFIL MEMPELAI */}
            <section data-section="mempelai" className="px-6 py-6 text-center">
              <span
                className={`inline-block px-3.5 py-1 rounded-full text-[11px] font-medium uppercase tracking-[0.2em] mb-3 ${palette.badgeBg}`}
              >
                Mempelai Berbahagia
              </span>
              <h3
                className={`font-serif text-3xl font-semibold mb-2 ${palette.headingText}`}
              >
                {isIslami
                  ? "Assalamu'alaikum Wr. Wb."
                  : isKlasik
                  ? "Salam Takzim & Doa Restu"
                  : "Kami Yang Berbahagia"}
              </h3>
              <p className={`text-xs leading-relaxed mb-8 ${palette.mutedText}`}>
                Dengan memohon rahmat dan ridho Tuhan Yang Maha Esa, kami
                bermaksud menyelenggarakan pernikahan putra-putri kami:
              </p>

              <div className="space-y-6">
                {/* Kartu Mempelai Pria */}
                <div
                  className={`relative rounded-3xl p-6 border ${palette.cardBg} ${palette.cardBorder} shadow-sm`}
                >
                  {isIslami || !invitation.groom.photoUrl ? (
                    <IslamiPersonInitialAvatar
                      initial={groomInitial}
                      genderLabel="Mempelai Pria"
                    />
                  ) : (
                    <div
                      className={`w-28 h-28 mx-auto rounded-full overflow-hidden p-1 border-2 ${
                        isKlasik ? "border-[#C9A24D]" : "border-[#53685B]/40"
                      }`}
                    >
                      <img
                        src={invitation.groom.photoUrl}
                        alt={invitation.groom.fullName}
                        className="w-full h-full object-cover rounded-full"
                      />
                    </div>
                  )}

                  <h4
                    className={`mt-4 font-serif text-2xl font-semibold ${palette.headingText}`}
                  >
                    {invitation.groom.fullName}
                  </h4>
                  <p className={`mt-2 text-xs leading-relaxed ${palette.bodyText}`}>
                    {invitation.groom.parents}
                  </p>

                  {invitation.groom.instagram && (
                    <a
                      href={formatInstagramUrl(invitation.groom.instagram)}
                      target="_blank"
                      rel="noreferrer"
                      className={`mt-4 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium transition ${palette.accentSoftBg} ${palette.accentText} hover:opacity-85`}
                    >
                      <Instagram className="w-3.5 h-3.5" />
                      <span>{invitation.groom.instagram}</span>
                    </a>
                  )}
                </div>

                {/* Pemisah "&" */}
                <div className="flex items-center justify-center gap-3">
                  <span className="h-[1px] w-12 bg-current opacity-20" />
                  <span
                    className={`font-serif italic text-3xl ${palette.accentText}`}
                  >
                    &amp;
                  </span>
                  <span className="h-[1px] w-12 bg-current opacity-20" />
                </div>

                {/* Kartu Mempelai Wanita */}
                <div
                  className={`relative rounded-3xl p-6 border ${palette.cardBg} ${palette.cardBorder} shadow-sm`}
                >
                  {isIslami || !invitation.bride.photoUrl ? (
                    <IslamiPersonInitialAvatar
                      initial={brideInitial}
                      genderLabel="Mempelai Wanita"
                    />
                  ) : (
                    <div
                      className={`w-28 h-28 mx-auto rounded-full overflow-hidden p-1 border-2 ${
                        isKlasik ? "border-[#C9A24D]" : "border-[#53685B]/40"
                      }`}
                    >
                      <img
                        src={invitation.bride.photoUrl}
                        alt={invitation.bride.fullName}
                        className="w-full h-full object-cover rounded-full"
                      />
                    </div>
                  )}

                  <h4
                    className={`mt-4 font-serif text-2xl font-semibold ${palette.headingText}`}
                  >
                    {invitation.bride.fullName}
                  </h4>
                  <p className={`mt-2 text-xs leading-relaxed ${palette.bodyText}`}>
                    {invitation.bride.parents}
                  </p>

                  {invitation.bride.instagram && (
                    <a
                      href={formatInstagramUrl(invitation.bride.instagram)}
                      target="_blank"
                      rel="noreferrer"
                      className={`mt-4 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium transition ${palette.accentSoftBg} ${palette.accentText} hover:opacity-85`}
                    >
                      <Instagram className="w-3.5 h-3.5" />
                      <span>{invitation.bride.instagram}</span>
                    </a>
                  )}
                </div>
              </div>
            </section>

            {/* 3b. LOVE STORY (OPSIONAL) */}
            {showLoveStory && (
              <section data-section="story" className="px-6 py-8 text-center">
                <span
                  className={`inline-block px-3.5 py-1 rounded-full text-[11px] font-medium uppercase tracking-[0.2em] mb-3 ${palette.badgeBg}`}
                >
                  {isIslami ? "Perjalanan Kami" : "Love Story"}
                </span>
                <h3
                  className={`font-serif text-3xl font-semibold mb-8 ${palette.headingText}`}
                >
                  {isIslami ? "Kisah Menuju Halal" : "Kisah Cinta Kami"}
                </h3>

                <ol className="relative text-left ml-3">
                  <span
                    className={`absolute left-0 top-1 bottom-1 w-[2px] ${
                      isKlasik ? "bg-[#C9A24D]/50" : "bg-emerald-800/20"
                    }`}
                  />
                  {invitation.loveStory
                    .filter((s) => s.title.trim())
                    .map((story, idx) => (
                      <li key={story.id} className="relative pl-8 pb-7 last:pb-0">
                        <span
                          className={`absolute -left-[9px] top-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center text-[9px] font-bold ${
                            isKlasik
                              ? "bg-[#2A1910] border-[#C9A24D] text-[#EAD08E]"
                              : "bg-white border-[#125B3E] text-[#125B3E]"
                          }`}
                        >
                          {idx + 1}
                        </span>
                        <div
                          className={`rounded-2xl p-4 border ${palette.cardBg} ${palette.cardBorder} shadow-sm`}
                        >
                          <p
                            className={`text-[10px] font-semibold uppercase tracking-[0.2em] ${palette.accentText}`}
                          >
                            {story.date}
                          </p>
                          <h4
                            className={`mt-1 font-serif text-xl font-semibold ${palette.headingText}`}
                          >
                            {story.title}
                          </h4>
                          <p
                            className={`mt-1.5 text-xs leading-relaxed ${palette.bodyText}`}
                          >
                            {story.description}
                          </p>
                        </div>
                      </li>
                    ))}
                </ol>
              </section>
            )}

            {/* 4. COUNTDOWN TIMER REAL-TIME */}
            <section className="px-6 py-8">
              <div
                className={`rounded-3xl p-6 text-center shadow-md ${
                  isKlasik
                    ? "bg-[#2A1910] text-[#F7EEDB] border border-[#C9A24D]/50"
                    : isIslami
                    ? "bg-gradient-to-br from-[#0E4D34] to-[#166847] text-white"
                    : "bg-[#53685B] text-white"
                }`}
              >
                <p className="text-[11px] uppercase tracking-[0.25em] opacity-85 mb-1">
                  Menuju Hari Bahagia
                </p>
                <h3 className="font-serif text-2xl font-medium mb-5">
                  {formatIndonesianDate(invitation.akad.date)}
                </h3>

                <div className="grid grid-cols-4 gap-2.5">
                  {[
                    { label: "Hari", value: countdown.days },
                    { label: "Jam", value: countdown.hours },
                    { label: "Menit", value: countdown.minutes },
                    { label: "Detik", value: countdown.seconds },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="rounded-2xl py-3 px-2 bg-white/15 backdrop-blur-sm border border-white/20"
                    >
                      <span className="block font-serif text-2xl sm:text-3xl font-bold leading-none">
                        {String(item.value).padStart(2, "0")}
                      </span>
                      <span className="block mt-1.5 text-[10px] uppercase tracking-wider opacity-85">
                        {item.label}
                      </span>
                    </div>
                  ))}
                </div>

                {countdown.isPast && (
                  <p className="mt-3 text-xs opacity-90 italic">
                    Alhamdulillah, rangkaian acara pernikahan telah tiba.
                  </p>
                )}
              </div>
            </section>

            {/* 5. DETAIL AKAD & RESEPSI + MAPS + GOOGLE CALENDAR */}
            <section data-section="acara" className="px-6 py-6 text-center">
              <span
                className={`inline-block px-3.5 py-1 rounded-full text-[11px] font-medium uppercase tracking-[0.2em] mb-3 ${palette.badgeBg}`}
              >
                Rangkaian Acara
              </span>
              <h3
                className={`font-serif text-3xl font-semibold mb-6 ${palette.headingText}`}
              >
                Waktu &amp; Lokasi
              </h3>

              <div className="space-y-5">
                {[invitation.akad, invitation.resepsi].map((ev, idx) => (
                  <div
                    key={`${ev.title}-${idx}`}
                    className={`relative rounded-3xl p-6 border ${palette.cardBg} ${palette.cardBorder} shadow-sm text-left overflow-hidden`}
                  >
                    {isKlasik && (
                      <div className="absolute top-2 right-2 opacity-60">
                        <KlasikCornerOrnament position="tr" />
                      </div>
                    )}

                    <span
                      className={`inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] ${palette.accentText}`}
                    >
                      <Heart className="w-3.5 h-3.5" />
                      {ev.title || (idx === 0 ? "Akad Nikah" : "Resepsi")}
                    </span>

                    <h4
                      className={`mt-2 font-serif text-2xl font-semibold ${palette.headingText}`}
                    >
                      {formatIndonesianDate(ev.date)}
                    </h4>

                    <div className={`mt-3 space-y-2 text-xs ${palette.bodyText}`}>
                      <div className="flex items-center gap-2.5">
                        <Clock className={`w-4 h-4 shrink-0 ${palette.accentText}`} />
                        <span className="font-medium">{ev.time}</span>
                      </div>
                      <div className="flex items-start gap-2.5">
                        <MapPin
                          className={`w-4 h-4 shrink-0 mt-0.5 ${palette.accentText}`}
                        />
                        <div>
                          <p className="font-semibold">{ev.venue}</p>
                          <p className={`mt-0.5 ${palette.mutedText}`}>
                            {ev.address}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <a
                        href={ev.mapsUrl || "https://maps.google.com"}
                        target="_blank"
                        rel="noreferrer"
                        className={`py-2.5 px-4 rounded-xl text-xs font-medium flex items-center justify-center gap-1.5 text-white transition ${palette.accentBg} ${palette.accentHover}`}
                      >
                        <MapPin className="w-3.5 h-3.5" />
                        <span>Buka Google Maps</span>
                      </a>
                      <a
                        href={buildGoogleCalendarUrl(coupleShortTitle, ev)}
                        target="_blank"
                        rel="noreferrer"
                        className={`py-2.5 px-4 rounded-xl text-xs font-medium flex items-center justify-center gap-1.5 border transition ${palette.cardBorder} ${palette.accentSoftBg} ${palette.accentText} hover:opacity-90`}
                      >
                        <CalendarPlus className="w-3.5 h-3.5" />
                        <span>Simpan ke Kalender</span>
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* 6. GALERI FOTO DENGAN LIGHTBOX (Otomatis sembunyi jika kosong) */}
            {showGallery && (
              <section data-section="galeri" className="px-6 py-8 text-center">
                <span
                  className={`inline-block px-3.5 py-1 rounded-full text-[11px] font-medium uppercase tracking-[0.2em] mb-3 ${palette.badgeBg}`}
                >
                  Momen Bahagia
                </span>
                <h3
                  className={`font-serif text-3xl font-semibold mb-6 ${palette.headingText}`}
                >
                  Galeri Foto
                </h3>

                <div className="grid grid-cols-2 gap-3">
                  {validGallery.map((imgUrl, index) => (
                    <button
                      key={`${imgUrl}-${index}`}
                      type="button"
                      onClick={() => setLightboxIdx(index)}
                      className={`group relative aspect-[4/5] rounded-2xl overflow-hidden border ${palette.cardBorder} shadow-sm focus:outline-none`}
                    >
                      <img
                        src={imgUrl}
                        alt={`Galeri ${coupleShortTitle} ${index + 1}`}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
                    </button>
                  ))}
                </div>
              </section>
            )}

            {/* 7. AMPLOP DIGITAL (SALIN REKENING + NOTIFIKASI) */}
            {showGiftSection && (
              <section data-section="amplop" className="px-6 py-8 text-center">
                <span
                  className={`inline-block px-3.5 py-1 rounded-full text-[11px] font-medium uppercase tracking-[0.2em] mb-3 ${palette.badgeBg}`}
                >
                  Tanda Kasih
                </span>
                <h3
                  className={`font-serif text-3xl font-semibold mb-2 ${palette.headingText}`}
                >
                  Amplop Digital
                </h3>
                <p className={`text-xs leading-relaxed mb-6 ${palette.mutedText}`}>
                  Doa restu Anda merupakan karunia yang sangat berarti bagi
                  kami. Namun apabila memberi adalah ungkapan tanda kasih, Anda
                  dapat mengirimkannya secara cashless melalui:
                </p>

                <div className="space-y-3.5">
                  {invitation.bankAccounts.map((acc) => {
                    const isCopied = copiedAccountId === acc.id;
                    return (
                      <div
                        key={acc.id}
                        className={`rounded-2xl p-5 border ${palette.cardBg} ${palette.cardBorder} shadow-sm text-left flex flex-col gap-3`}
                      >
                        <div className="flex items-center justify-between">
                          <span
                            className={`text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-lg ${palette.accentSoftBg} ${palette.accentText}`}
                          >
                            {acc.bankName}
                          </span>
                          <Gift className={`w-4 h-4 ${palette.mutedText}`} />
                        </div>

                        <div>
                          <p
                            className={`font-mono text-xl font-bold tracking-wider ${palette.headingText}`}
                          >
                            {acc.accountNumber}
                          </p>
                          <p className={`text-xs mt-0.5 ${palette.mutedText}`}>
                            a.n. <strong className={palette.bodyText}>{acc.accountHolder}</strong>
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            handleCopyAccount(acc.id, acc.accountNumber)
                          }
                          className={`mt-1 w-full py-2.5 px-4 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition ${
                            isCopied
                              ? "bg-emerald-600 text-white"
                              : `${palette.accentBg} ${palette.accentHover} text-white`
                          }`}
                        >
                          {isCopied ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              <span>Nomor Rekening Tersalin!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Salin Nomor Rekening</span>
                            </>
                          )}
                        </button>
                      </div>
                    );
                  })}

                  {/* KARTU KIRIM KADO FISIK (OPSIONAL) */}
                  {showPhysicalGift && (
                    <div
                      className={`rounded-2xl p-5 border border-dashed ${palette.cardBg} ${palette.cardBorder} shadow-sm text-left flex flex-col gap-3`}
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className={`text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-lg ${palette.accentSoftBg} ${palette.accentText}`}
                        >
                          Kirim Kado Fisik
                        </span>
                        <Package className={`w-4 h-4 ${palette.mutedText}`} />
                      </div>
                      <div className={`text-xs space-y-1 ${palette.bodyText}`}>
                        <p className={`text-sm font-bold ${palette.headingText}`}>
                          {invitation.physicalGift.recipientName || "Penerima"}
                        </p>
                        {invitation.physicalGift.phone && (
                          <p className="flex items-center gap-1.5">
                            <Phone className="w-3.5 h-3.5 shrink-0" />
                            {invitation.physicalGift.phone}
                          </p>
                        )}
                        <p className="flex items-start gap-1.5 leading-relaxed">
                          <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                          <span>{invitation.physicalGift.address}</span>
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleCopyAddress}
                        className={`mt-1 w-full py-2.5 px-4 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition ${
                          copiedAccountId === PHYSICAL_GIFT_COPY_ID
                            ? "bg-emerald-600 text-white"
                            : `${palette.accentBg} ${palette.accentHover} text-white`
                        }`}
                      >
                        {copiedAccountId === PHYSICAL_GIFT_COPY_ID ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>Alamat Tersalin!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Salin Alamat</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* 8. FORM RSVP & UCAPAN DOA */}
            <section data-section="ucapan" className="px-6 py-8">
              <div className="text-center mb-6">
                <span
                  className={`inline-block px-3.5 py-1 rounded-full text-[11px] font-medium uppercase tracking-[0.2em] mb-3 ${palette.badgeBg}`}
                >
                  Konfirmasi &amp; Doa
                </span>
                <h3
                  className={`font-serif text-3xl font-semibold mb-2 ${palette.headingText}`}
                >
                  RSVP &amp; Ucapan
                </h3>
                <p className={`text-xs ${palette.mutedText}`}>
                  Kirimkan konfirmasi kehadiran serta doa terbaik untuk kedua
                  mempelai.
                </p>
              </div>

              {/* Statistik Kehadiran */}
              <div className="grid grid-cols-3 gap-2.5 mb-5 text-center">
                <div
                  className={`rounded-2xl p-3 border ${palette.cardBg} ${palette.cardBorder}`}
                >
                  <p className="text-lg font-bold text-emerald-700">
                    {hadirCount}
                  </p>
                  <p className={`text-[11px] ${palette.mutedText}`}>Hadir</p>
                </div>
                <div
                  className={`rounded-2xl p-3 border ${palette.cardBg} ${palette.cardBorder}`}
                >
                  <p className="text-lg font-bold text-rose-700">
                    {tidakHadirCount}
                  </p>
                  <p className={`text-[11px] ${palette.mutedText}`}>
                    Berhalangan
                  </p>
                </div>
                <div
                  className={`rounded-2xl p-3 border ${palette.cardBg} ${palette.cardBorder}`}
                >
                  <p className={`text-lg font-bold ${palette.headingText}`}>
                    {rsvps.length}
                  </p>
                  <p className={`text-[11px] ${palette.mutedText}`}>
                    Total Doa
                  </p>
                </div>
              </div>

              {/* Form Input RSVP */}
              <form
                onSubmit={handleRsvpSubmit}
                className={`rounded-3xl p-5 border ${palette.cardBg} ${palette.cardBorder} shadow-sm space-y-3.5`}
              >
                <div>
                  <label
                    className={`block text-xs font-medium mb-1 ${palette.bodyText}`}
                  >
                    Nama Anda
                  </label>
                  <input
                    type="text"
                    required
                    value={rsvpName}
                    onChange={(e) => setRsvpName(e.target.value)}
                    placeholder="Contoh: Budi Santoso & Keluarga"
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-xs focus:outline-none focus:ring-2 focus:ring-emerald-700/30 ${palette.inputBg}`}
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label
                      className={`block text-xs font-medium mb-1 ${palette.bodyText}`}
                    >
                      Konfirmasi Kehadiran
                    </label>
                    <select
                      value={rsvpAttendance}
                      onChange={(e) =>
                        setRsvpAttendance(e.target.value as AttendanceStatus)
                      }
                      className={`w-full px-3 py-2.5 rounded-xl border text-xs focus:outline-none ${palette.inputBg}`}
                    >
                      <option value="hadir">InsyaAllah Hadir</option>
                      <option value="tidak_hadir">Maaf Berhalangan</option>
                      <option value="ragu">Masih Ragu</option>
                    </select>
                  </div>

                  <div>
                    <label
                      className={`block text-xs font-medium mb-1 ${palette.bodyText}`}
                    >
                      Jumlah Tamu
                    </label>
                    <select
                      value={rsvpPax}
                      onChange={(e) => setRsvpPax(Number(e.target.value))}
                      className={`w-full px-3 py-2.5 rounded-xl border text-xs focus:outline-none ${palette.inputBg}`}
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
                  <label
                    className={`block text-xs font-medium mb-1 ${palette.bodyText}`}
                  >
                    Ucapan &amp; Doa Restu
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={rsvpText}
                    onChange={(e) => setRsvpText(e.target.value)}
                    placeholder="Tuliskan doa dan harapan terbaik untuk kedua mempelai..."
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-xs focus:outline-none focus:ring-2 focus:ring-emerald-700/30 ${palette.inputBg}`}
                  />
                </div>

                <button
                  type="submit"
                  disabled={submittingRsvp}
                  className={`w-full py-3 px-5 rounded-xl text-xs font-semibold text-white flex items-center justify-center gap-2 transition disabled:opacity-60 ${palette.accentBg} ${palette.accentHover}`}
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>
                    {submittingRsvp ? "Mengirim Ucapan..." : "Kirim Ucapan & RSVP"}
                  </span>
                </button>
              </form>

              {/* Daftar Ucapan Tamu */}
              <div className="mt-5 space-y-3 max-h-96 overflow-y-auto custom-scrollbar pr-1">
                {rsvps.length === 0 ? (
                  <p
                    className={`text-center text-xs py-6 italic ${palette.mutedText}`}
                  >
                    Belum ada ucapan. Jadilah yang pertama mengirimkan doa!
                  </p>
                ) : (
                  rsvps.map((item) => (
                    <div
                      key={item.id}
                      className={`rounded-2xl p-4 border ${palette.cardBg} ${palette.cardBorder} shadow-sm`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p
                            className={`text-xs font-bold ${palette.headingText}`}
                          >
                            {item.guestName}
                          </p>
                          <p className={`text-[10px] ${palette.mutedText}`}>
                            {formatRelativeDate(item.createdAt)}
                          </p>
                        </div>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${
                            item.attendance === "hadir"
                              ? "bg-emerald-100 text-emerald-800"
                              : item.attendance === "tidak_hadir"
                              ? "bg-rose-100 text-rose-800"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {item.attendance === "hadir"
                            ? `Hadir (${item.pax})`
                            : item.attendance === "tidak_hadir"
                            ? "Berhalangan"
                            : "Masih Ragu"}
                        </span>
                      </div>
                      <p
                        className={`mt-2 text-xs leading-relaxed ${palette.bodyText}`}
                      >
                        {item.message}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </section>

            {/* PENUTUP */}
            <footer className="px-6 pt-6 pb-10 text-center">
              <p className={`text-xs leading-relaxed ${palette.mutedText}`}>
                Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila
                Bapak/Ibu/Saudara/i berkenan hadir untuk memberikan doa restu.
              </p>
              <p
                className={`mt-4 font-serif text-2xl font-semibold ${palette.headingText}`}
              >
                {coupleShortTitle}
              </p>
              <div className="mt-6 flex flex-col items-center justify-center gap-2 opacity-80">
                <img
                  src="/brand/logo-seal.png"
                  alt="Hatura Seal"
                  className="w-10 h-10 object-contain rounded-full"
                />
                <p
                  className={`text-[10px] uppercase tracking-[0.22em] ${palette.mutedText}`}
                >
                  Dibuat dengan Hatura
                </p>
              </div>
            </footer>

            {/* 9. FLOATING PLAY/PAUSE MUSIK & NAVIGASI BAWAH */}
            <div
              className={`${
                forceMobileLayout
                  ? "sticky bottom-3 px-3"
                  : "fixed bottom-4 right-4 left-4 lg:left-[60%]"
              } z-40 pointer-events-none flex flex-col items-end gap-2.5`}
            >
              {/* Tombol Floating Musik */}
              <button
                type="button"
                onClick={toggleMusic}
                title={isPlaying ? "Jeda Musik" : "Putar Musik"}
                className={`pointer-events-auto mr-1 w-11 h-11 rounded-full shadow-lg flex items-center justify-center text-white transition active:scale-95 ${palette.accentBg}`}
              >
                {isPlaying ? (
                  <Disc3 className="w-5 h-5 animate-spin-slow" />
                ) : (
                  <Play className="w-4 h-4 ml-0.5" />
                )}
              </button>

              {/* Bottom Navigation Bar */}
              <nav
                className={`pointer-events-auto mx-auto w-full max-w-sm rounded-2xl border shadow-xl backdrop-blur-md px-2 py-2 flex items-center justify-around ${palette.navBg}`}
              >
                {[
                  { id: "mempelai", label: "Mempelai", icon: Users },
                  { id: "acara", label: "Acara", icon: Clock },
                  ...(showGallery
                    ? [{ id: "galeri", label: "Galeri", icon: ImageIcon }]
                    : []),
                  { id: "amplop", label: "Amplop", icon: Gift },
                  { id: "ucapan", label: "Ucapan", icon: MessageSquareHeart },
                ].map((nav) => {
                  const Icon = nav.icon;
                  return (
                    <button
                      key={nav.id}
                      type="button"
                      onClick={() => scrollToSection(nav.id)}
                      className={`flex flex-col items-center gap-0.5 px-2.5 py-1 rounded-xl text-[10px] font-medium transition ${
                        isKlasik
                          ? "text-[#EAD08E] hover:bg-white/10"
                          : `${palette.bodyText} hover:bg-stone-500/10`
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{nav.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>
          </div>
        )}
      </main>
        </>
      )}

      {/* MODAL LIGHTBOX GALERI FOTO */}
      {lightboxIdx !== null && validGallery[lightboxIdx] && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setLightboxIdx(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxIdx(null)}
            className="absolute top-5 right-5 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>

          {validGallery.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setLightboxIdx(
                  (lightboxIdx - 1 + validGallery.length) % validGallery.length
                );
              }}
              className="absolute left-4 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          )}

          <div
            className="max-w-2xl max-h-[85vh] flex flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={validGallery[lightboxIdx]}
              alt={`Foto ${lightboxIdx + 1}`}
              className="max-h-[78vh] w-auto rounded-2xl object-contain shadow-2xl"
            />
            <p className="mt-3 text-xs text-white/75">
              Foto {lightboxIdx + 1} dari {validGallery.length}
            </p>
          </div>

          {validGallery.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setLightboxIdx((lightboxIdx + 1) % validGallery.length);
              }}
              className="absolute right-4 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
