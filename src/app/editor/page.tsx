"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  BankAccount,
  DEMO_INVITATIONS,
  InvitationData,
  LoveStoryItem,
  MUSIC_PRESETS,
  RsvpMessage,
  ThemeType,
  WaGuestEntry,
  createBlankInvitation,
  createDefaultLoveStory,
  invitationService,
  sanitizeSlug,
} from "@/lib/invitationService";
import { formatIndonesianDate, formatRelativeDate } from "@/lib/dateUtils";
import { BRAND } from "@/lib/brand";
import InvitationRenderer from "@/components/InvitationRenderer";
import PaymentModal from "@/components/PaymentModal";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  BarChart3,
  Calendar,
  Check,
  CheckCircle2,
  Circle,
  Copy,
  CreditCard,
  ExternalLink,
  Eye,
  FilePlus2,
  Heart,
  HelpCircle,
  Image as ImageIcon,
  Info,
  Loader2,
  MessageCircle,
  MessageSquareHeart,
  Music,
  Package,
  Palette,
  Plus,
  RefreshCw,
  Save,
  Send,
  Smartphone,
  Sparkles,
  Trash2,
  Upload,
  UserCheck,
  UserPlus,
  UserX,
  Users,
  X,
} from "lucide-react";

type EditorTabId =
  | "tema"
  | "mempelai"
  | "love-story"
  | "acara"
  | "galeri"
  | "amplop"
  | "rsvp"
  | "kirim-wa";

function ToggleSwitch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (val: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
        checked ? "bg-[#243B31]" : "bg-stone-300"
      }`}
    >
      <span
        className={`inline-block h-5 w-5 rounded-full bg-white shadow transition-transform ${
          checked ? "translate-x-[22px]" : "translate-x-0.5"
        }`}
      />
    </button>
  );
}

type WaMessageStyle = "islami" | "formal" | "santai";

const POPULAR_BANKS = [
  "Bank BCA",
  "Bank Mandiri",
  "Bank BNI",
  "Bank BRI",
  "Bank Syariah Indonesia (BSI)",
  "Bank CIMB Niaga",
  "Bank Permata",
  "GoPay",
  "OVO",
  "DANA",
  "ShopeePay",
];

function buildWhatsAppInvitationMessage({
  style,
  guestName,
  invitation,
  inviteUrl,
}: {
  style: WaMessageStyle;
  guestName: string;
  invitation: InvitationData;
  inviteUrl: string;
}): string {
  const couple = `${invitation.groom.nickname || "Mempelai Pria"} & ${
    invitation.bride.nickname || "Mempelai Wanita"
  }`;
  const dateFormatted = formatIndonesianDate(invitation.akad.date);
  const venue = invitation.resepsi.venue || invitation.akad.venue;

  if (style === "islami") {
    return `Kepada Yth. Bapak/Ibu/Saudara/i
*${guestName}*

_Assalamu'alaikum Warahmatullahi Wabarakatuh_

Bismillahirrahmanirrahim.
Tanpa mengurangi rasa hormat, perkenankan kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri serta memberikan doa restu pada acara pernikahan kami:

*${couple}*
📅 ${dateFormatted}
📍 ${venue}

Informasi lengkap mengenai detail acara dan lokasi dapat diakses melalui tautan undangan digital berikut:
${inviteUrl}

Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir.

_Wassalamu'alaikum Warahmatullahi Wabarakatuh_
Kami yang berbahagia,
*${couple}*`;
  }

  if (style === "santai") {
    return `Halo *${guestName}*! 👋✨

Ada kabar bahagia nih! Kami mengundangmu untuk hadir dan ikut merayakan hari pernikahan kami:

💍 *${couple}*
📅 ${dateFormatted}
📍 ${venue}

Cek detail lengkap waktu, peta lokasi, dan konfirmasi kehadiranmu lewat link undangan khusus ini yaa:
${inviteUrl}

Kehadiran dan doa baikmu bakal berarti banget buat kami. Sampai ketemu di hari bahagia kami! 🤍

Salam hangat,
*${couple}*`;
  }

  // Formal Umum
  return `Kepada Yth. Bapak/Ibu/Saudara/i
*${guestName}*
Di Tempat

Dengan penuh rasa syukur dan kerendahan hati, tanpa mengurangi rasa hormat kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri acara pernikahan kami:

*${couple}*
📅 ${dateFormatted}
📍 ${venue}

Detail lengkap rangkaian acara dan navigasi lokasi dapat dilihat pada tautan undangan berikut:
${inviteUrl}

Merupakan suatu kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir untuk memberikan doa restu. Atas perhatiannya kami ucapkan terima kasih.

Hormat kami,
*${couple}*`;
}

function EditorDashboardContent() {
  const searchParams = useSearchParams();
  const themeQuery = searchParams.get("theme") as ThemeType | null;
  const slugQuery = searchParams.get("slug");
  const editQuery = searchParams.get("edit");

  const [savedList, setSavedList] =
    useState<InvitationData[]>(DEMO_INVITATIONS);
  const [activeSavedSlug, setActiveSavedSlug] = useState<string>(
    DEMO_INVITATIONS[0].slug
  );
  const [formData, setFormData] = useState<InvitationData>(
    DEMO_INVITATIONS[0]
  );
  const [isNewDraft, setIsNewDraft] = useState(false);

  const [activeTab, setActiveTab] = useState<EditorTabId>("tema");
  const [previewOpened, setPreviewOpened] = useState<boolean>(false);
  const [mobilePreviewModal, setMobilePreviewModal] = useState(false);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [notification, setNotification] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Input sementara untuk tambah foto galeri URL
  const [newGalleryUrl, setNewGalleryUrl] = useState("");
  const [customMusicMode, setCustomMusicMode] = useState(false);

  // State Tab 6 - Generator Kirim WA
  const [bulkGuestInput, setBulkGuestInput] = useState(
    "Bapak Drs. Hendra & Ibu\ndr. Nadia Kusuma\nKeluarga Sahabat Alumni"
  );
  const [waStyle, setWaStyle] = useState<WaMessageStyle>("islami");
  const [waGuests, setWaGuests] = useState<WaGuestEntry[]>([]);

  // State Tab 7 - RSVP & Statistik
  const [editorRsvps, setEditorRsvps] = useState<RsvpMessage[]>([]);
  const [rsvpRefreshKey, setRsvpRefreshKey] = useState(0);
  const [loadingRsvps, setLoadingRsvps] = useState(false);
  const [copiedGuestId, setCopiedGuestId] = useState<string | null>(null);
  const [originUrl, setOriginUrl] = useState<string>(BRAND.domain);

  useEffect(() => {
    if (typeof window !== "undefined" && window.location.origin) {
      setOriginUrl(window.location.origin);
    }
  }, []);

  const notify = (text: string, type: "success" | "error" = "success") => {
    setNotification({ type, text });
    window.setTimeout(() => {
      setNotification((curr) => (curr?.text === text ? null : curr));
    }, 3200);
  };

  // Inisialisasi data awal dari invitationService
  useEffect(() => {
    let mounted = true;
    async function init() {
      const all = await invitationService.getAllInvitations();
      if (!mounted) return;
      setSavedList(all);

      // Jika masuk lewat tombol "Pakai Tema Ini" (?theme=...)
      if (
        themeQuery &&
        [
          "minimalis",
          "klasik",
          "islami",
          "royal-3d-motion",
          "editorial-typo",
        ].includes(themeQuery)
      ) {
        const blank = createBlankInvitation(themeQuery);
        setFormData(blank);
        setActiveSavedSlug("");
        setIsNewDraft(true);
        setWaStyle(themeQuery === "islami" ? "islami" : "formal");
        return;
      }

      // Jika masuk lewat ?edit=[slug] (revisi / order terima beres dari admin) atau ?slug=[slug]
      const targetSlugParam = editQuery || slugQuery;
      if (targetSlugParam) {
        const clean = sanitizeSlug(targetSlugParam);
        const existing =
          all.find((i) => i.slug === clean) ||
          (clean ? await invitationService.getInvitationBySlug(clean) : null);
        if (existing) {
          setFormData(existing);
          setActiveSavedSlug(existing.slug);
          setIsNewDraft(false);
          setIsDirty(false);
          return;
        } else if (clean) {
          const blank = createBlankInvitation("minimalis");
          blank.slug = clean;
          setFormData(blank);
          setActiveSavedSlug("");
          setIsNewDraft(true);
          return;
        }
      }

      // Default muat undangan pertama di daftar
      if (all.length > 0) {
        setFormData(all[0]);
        setActiveSavedSlug(all[0].slug);
        setIsNewDraft(false);
      }
    }
    init();
    return () => {
      mounted = false;
    };
  }, [themeQuery, slugQuery, editQuery]);

  // Sinkronkan mode musik kustom dan daftar tamu WA saat berpindah undangan
  useEffect(() => {
    const isPreset = formData.musicTrack.startsWith("preset:");
    setCustomMusicMode(!isPreset);
  }, [activeSavedSlug, isNewDraft, formData.musicTrack]);

  useEffect(() => {
    const lookupSlug = activeSavedSlug || formData.slug;
    if (!lookupSlug) return;
    invitationService.getWaGuests(lookupSlug).then((stored) => {
      setWaGuests(stored);
    });
  }, [activeSavedSlug, formData.slug]);

  // Muat ucapan RSVP milik undangan yang sedang diedit (hanya undangan yang sudah tersimpan)
  useEffect(() => {
    if (!activeSavedSlug || isNewDraft) {
      setEditorRsvps([]);
      return;
    }
    let mounted = true;
    setLoadingRsvps(true);
    invitationService.getRsvpsBySlug(activeSavedSlug).then((data) => {
      if (mounted) {
        setEditorRsvps(data);
        setLoadingRsvps(false);
      }
    });
    return () => {
      mounted = false;
    };
  }, [activeSavedSlug, isNewDraft, rsvpRefreshKey]);

  const handleDeleteRsvp = async (item: RsvpMessage) => {
    const ok = window.confirm(
      `Hapus ucapan dari "${item.guestName}"? Tindakan ini tidak bisa dibatalkan.`
    );
    if (!ok) return;
    await invitationService.deleteRsvp(item.id);
    setRsvpRefreshKey((k) => k + 1);
    notify(`Ucapan dari ${item.guestName} telah dihapus.`);
  };

  const updateForm = (updater: (prev: InvitationData) => InvitationData) => {
    setFormData((prev) => updater(prev));
    setIsDirty(true);
  };

  // Saat berpindah ke tab konten detail, otomatis buka isi di Live Preview agar langsung terlihat
  const handleSelectTab = (tab: EditorTabId) => {
    setActiveTab(tab);
    if (
      tab === "mempelai" ||
      tab === "love-story" ||
      tab === "acara" ||
      tab === "galeri" ||
      tab === "amplop" ||
      tab === "rsvp"
    ) {
      setPreviewOpened(true);
    }
  };

  const handleSelectExisting = async (slugValue: string) => {
    if (!slugValue) return;
    const target = await invitationService.getInvitationBySlug(slugValue);
    if (target) {
      setFormData(target);
      setActiveSavedSlug(target.slug);
      setIsNewDraft(false);
      setIsDirty(false);
      notify(`Memuat data undangan "/u/${target.slug}"`);
    }
  };

  const handleCreateNew = () => {
    const blank = createBlankInvitation(formData.theme || "minimalis");
    setFormData(blank);
    setActiveSavedSlug("");
    setIsNewDraft(true);
    setIsDirty(true);
    setWaGuests([]);
    setPreviewOpened(false);
    notify("Draft undangan baru siap dikustomisasi!");
  };

  const handleSave = async (): Promise<InvitationData | null> => {
    const clean = sanitizeSlug(formData.slug);
    if (!clean) {
      notify("Link undangan (slug) wajib diisi, contoh: raka-dina", "error");
      return null;
    }
    setSaving(true);
    try {
      const saved = await invitationService.saveInvitation(
        { ...formData, slug: clean },
        isNewDraft ? undefined : activeSavedSlug || undefined
      );
      const refreshedList = await invitationService.getAllInvitations();
      setSavedList(refreshedList);
      setFormData(saved);
      setActiveSavedSlug(saved.slug);
      setIsNewDraft(false);
      setIsDirty(false);
      notify(`Perubahan berhasil disimpan ke /u/${saved.slug}!`);
      return saved;
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Gagal menyimpan undangan.";
      notify(msg, "error");
      return null;
    } finally {
      setSaving(false);
    }
  };

  const handleOpenLiveResult = async () => {
    let targetSlug = sanitizeSlug(formData.slug);
    if (isDirty || isNewDraft) {
      const saved = await handleSave();
      if (!saved) return;
      targetSlug = saved.slug;
    }
    window.open(`/u/${targetSlug}`, "_blank", "noopener,noreferrer");
  };

  // Upload foto helper (kompres WebP <=1280px di browser -> upload ke `invitation-media`)
  const handleImageFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    onUrlReady: (url: string) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    try {
      const uploadedUrl = await invitationService.uploadMedia(
        file,
        sanitizeSlug(formData.slug) || "uploads"
      );
      onUrlReady(uploadedUrl);
      notify("Foto berhasil dikompres & diunggah!");
    } catch {
      notify("Gagal memproses file foto.", "error");
    } finally {
      setUploadingPhoto(false);
      e.target.value = "";
    }
  };

  // Generator Tamu WA Handlers
  const handleGenerateWaGuests = async () => {
    const names = bulkGuestInput
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

    if (names.length === 0) {
      notify("Masukkan minimal 1 nama tamu (1 nama per baris).", "error");
      return;
    }

    const existingNamesLower = new Set(
      waGuests.map((g) => g.name.toLowerCase())
    );
    const additions: WaGuestEntry[] = [];
    names.forEach((name, idx) => {
      if (!existingNamesLower.has(name.toLowerCase())) {
        existingNamesLower.add(name.toLowerCase());
        additions.push({
          id: `guest-${Date.now()}-${idx}`,
          name,
          sent: false,
        });
      }
    });

    const merged = [...additions, ...waGuests];
    setWaGuests(merged);
    await invitationService.saveWaGuests(
      activeSavedSlug || formData.slug,
      merged
    );
    setBulkGuestInput("");
    notify(`${additions.length} tamu berhasil ditambahkan ke daftar kirim!`);
  };

  const toggleGuestSent = async (guestId: string, forceSent?: boolean) => {
    const updated = waGuests.map((g) =>
      g.id === guestId
        ? { ...g, sent: typeof forceSent === "boolean" ? forceSent : !g.sent }
        : g
    );
    setWaGuests(updated);
    await invitationService.saveWaGuests(
      activeSavedSlug || formData.slug,
      updated
    );
  };

  const removeWaGuest = async (guestId: string) => {
    const updated = waGuests.filter((g) => g.id !== guestId);
    setWaGuests(updated);
    await invitationService.saveWaGuests(
      activeSavedSlug || formData.slug,
      updated
    );
  };

  const currentCleanSlug = sanitizeSlug(formData.slug) || "undangan-kami";

  const themeDisplayName =
    formData.theme === "royal-3d-motion"
      ? "Royal 3D Motion"
      : formData.theme === "editorial-typo"
      ? "Editorial Typography"
      : formData.theme === "klasik"
      ? "Klasik Adat / Jawa"
      : formData.theme === "islami"
      ? "Islami Modern (Tanpa Foto)"
      : "Minimalis Elegan";

  const handleOpenActivateModal = async () => {
    if (isDirty || isNewDraft) {
      const saved = await handleSave();
      if (!saved) return;
    }
    setPaymentModalOpen(true);
  };

  const samplePreviewMessage = useMemo(() => {
    const sampleGuest = waGuests[0]?.name || "Bapak/Ibu Nama Tamu";
    const sampleUrl = `${originUrl}/u/${currentCleanSlug}?to=${encodeURIComponent(
      sampleGuest
    )}`;
    return buildWhatsAppInvitationMessage({
      style: waStyle,
      guestName: sampleGuest,
      invitation: formData,
      inviteUrl: sampleUrl,
    });
  }, [waStyle, waGuests, originUrl, currentCleanSlug, formData]);

  const tabs: { id: EditorTabId; label: string; icon: React.ElementType }[] = [
    { id: "tema", label: "1. Tema", icon: Palette },
    { id: "mempelai", label: "2. Mempelai", icon: Users },
    { id: "love-story", label: "3. Love Story", icon: Heart },
    { id: "acara", label: "4. Acara", icon: Calendar },
    { id: "galeri", label: "5. Galeri & Musik", icon: Music },
    { id: "amplop", label: "6. Amplop & Kado", icon: CreditCard },
    { id: "rsvp", label: "7. RSVP & Statistik", icon: BarChart3 },
    { id: "kirim-wa", label: "8. Kirim WA", icon: Send },
  ];

  // ---- Love Story helpers ----
  const updateStory = (id: string, patch: Partial<LoveStoryItem>) =>
    updateForm((prev) => ({
      ...prev,
      loveStory: prev.loveStory.map((s) =>
        s.id === id ? { ...s, ...patch } : s
      ),
    }));

  const moveStory = (index: number, dir: -1 | 1) =>
    updateForm((prev) => {
      const next = [...prev.loveStory];
      const target = index + dir;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return { ...prev, loveStory: next };
    });

  // ---- Statistik RSVP ----
  const rsvpStats = useMemo(() => {
    const hadir = editorRsvps.filter((r) => r.attendance === "hadir");
    return {
      total: editorRsvps.length,
      hadir: hadir.length,
      hadirPax: hadir.reduce((sum, r) => sum + (r.pax || 1), 0),
      ragu: editorRsvps.filter((r) => r.attendance === "ragu").length,
      tidakHadir: editorRsvps.filter((r) => r.attendance === "tidak_hadir")
        .length,
    };
  }, [editorRsvps]);

  return (
    <div className="min-h-screen bg-[#FAF7F0] text-[#1F1F1D] flex flex-col">
      {/* Status Proses Kompresi & Upload Foto */}
      {uploadingPhoto && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-full shadow-xl bg-[#1F1F1D] text-[#FAF7F0] border border-[#C29542]/50 text-xs font-semibold flex items-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin text-[#C29542]" />
          <span>Mengompres &amp; mengunggah foto...</span>
        </div>
      )}

      {/* Toast Notifikasi Editor */}
      {notification && (
        <div
          className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-full shadow-xl text-xs sm:text-sm font-semibold flex items-center gap-2 animate-fade-in-up ${
            notification.type === "error"
              ? "bg-rose-700 text-white"
              : "bg-[#1F1F1D] text-white"
          }`}
        >
          <Check className="w-4 h-4 text-[#C29542] shrink-0" />
          <span>{notification.text}</span>
        </div>
      )}

      {/* TOP BAR CONTROL PANEL */}
      <header className="sticky top-0 z-30 bg-white border-b border-[#E5DEC9] shadow-sm">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          {/* Kiri: Kembali & Pilih / Buat Undangan */}
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/"
              className="px-2.5 py-1.5 rounded-xl border border-[#E5DEC9] hover:bg-[#FAF7F0] inline-flex items-center gap-2 transition"
              title={`Kembali ke ${BRAND.name}`}
            >
              <ArrowLeft className="w-4 h-4 text-[#1F1F1D]" />
              <img
                src="/brand/logo-horizontal.png"
                alt={BRAND.name}
                className="h-7 w-auto object-contain hidden sm:block"
              />
            </Link>

            <div className="flex items-center gap-2">
                  <select
                    value={isNewDraft ? "__new__" : activeSavedSlug}
                    onChange={(e) => {
                      if (e.target.value === "__new__") {
                        handleCreateNew();
                      } else {
                        handleSelectExisting(e.target.value);
                      }
                    }}
                    className="px-3 py-2 rounded-xl border border-stone-300 bg-stone-50 text-xs sm:text-sm font-medium text-stone-800 focus:outline-none focus:ring-2 focus:ring-emerald-800/20"
                  >
                    {isNewDraft && (
                      <option value="__new__">✨ Draft Undangan Baru</option>
                    )}
                    {savedList.map((item) => (
                      <option key={item.slug} value={item.slug}>
                        Edit: {item.groom.nickname} &amp; {item.bride.nickname}{" "}
                        (/u/{item.slug})
                      </option>
                    ))}
                  </select>

              <button
                type="button"
                onClick={handleCreateNew}
                className="px-3 py-2 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 text-xs font-semibold text-stone-700 inline-flex items-center gap-1.5 transition"
              >
                <FilePlus2 className="w-3.5 h-3.5 text-emerald-700" />
                <span className="hidden sm:inline">Buat Undangan Baru</span>
                <span className="sm:hidden">Baru</span>
              </button>
            </div>
          </div>

          {/* Tengah: Input Link Undangan (Slug) */}
          <div className="flex items-center rounded-xl border border-stone-300 bg-stone-50 px-3 py-1.5 flex-1 min-w-[210px] max-w-sm">
            <span className="text-xs text-stone-400 font-mono select-none">
              /u/
            </span>
            <input
              type="text"
              value={formData.slug}
              onChange={(e) =>
                updateForm((prev) => ({
                  ...prev,
                  slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"),
                }))
              }
              placeholder="raka-dina"
              className="w-full bg-transparent text-xs sm:text-sm font-mono font-semibold text-stone-900 focus:outline-none ml-0.5"
            />
          </div>

          {/* Kanan: Simpan & Buka Hasil Undangan */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="px-4 py-2 rounded-xl bg-[#1F1F1D] hover:bg-[#343430] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 shadow-sm transition disabled:opacity-60"
            >
              {saving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4 text-[#C29542]" />
              )}
              <span>{isNewDraft ? "Simpan & Buat Link" : "Simpan Perubahan"}</span>
            </button>

            <button
              type="button"
              onClick={handleOpenLiveResult}
              className="px-4 py-2 rounded-xl bg-[#FAF7F0] hover:bg-[#F0E9D8] text-[#1F1F1D] border border-[#C29542]/50 text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition"
            >
              <span>Buka Hasil Undangan</span>
              <ExternalLink className="w-3.5 h-3.5 text-[#C29542]" />
            </button>

            {formData.isPublished !== true && (
              <button
                type="button"
                onClick={handleOpenActivateModal}
                className="px-4 py-2 rounded-xl bg-[#C29542] hover:bg-[#A87E32] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 shadow-sm transition"
                title="Aktifkan Undangan (Paket All-In)"
              >
                <MessageCircle className="w-4 h-4" />
                <span className="hidden xl:inline">Aktifkan Undangan</span>
                <span className="xl:hidden">Aktifkan</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* MAIN CONTENT: KIRI FORM EDITOR, KANAN LIVE PREVIEW BINGKAI HP */}
      <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-6 flex-1 grid lg:grid-cols-12 gap-8 items-start">
        {/* ===================================================================
            SISI KIRI: FORM EDITOR DENGAN 6 TAB RAPI
        =================================================================== */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-stone-200 shadow-sm overflow-hidden">
          {/* Navigasi 8 Tab — Grid Responsif Tanpa Terpotong */}
          <div className="border-b border-stone-200 bg-stone-50/80 p-2.5 grid grid-cols-2 sm:grid-cols-4 gap-1.5">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleSelectTab(tab.id)}
                  className={`px-3 py-2 rounded-xl text-xs font-semibold inline-flex items-center justify-center sm:justify-start gap-1.5 border transition ${
                    active
                      ? "bg-[#243B31] text-white border-[#243B31] shadow-sm"
                      : "bg-white text-stone-600 border-stone-200/80 hover:text-stone-900 hover:border-stone-300"
                  }`}
                >
                  <Icon
                    className={`w-3.5 h-3.5 shrink-0 ${
                      active ? "text-[#EAD092]" : "text-stone-500"
                    }`}
                  />
                  <span className="truncate">{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="p-5 sm:p-7">
            {/* ---------------------------------------------------------------
                TAB 1: TEMA & KUTIPAN
            --------------------------------------------------------------- */}
            {activeTab === "tema" && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="font-serif text-2xl font-bold text-stone-900">
                      Pilih Tema Visual Undangan Pernikahan
                    </h2>
                    <p className="text-xs text-stone-500 mt-1">
                      Klik salah satu kartu tema di bawah dan lihat perubahannya
                      langsung pada Live Preview HP di sebelah kanan.
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-900 text-[11px] font-bold shrink-0">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                    <span>Semua Fitur Terbuka • Rp 50.000 All-In</span>
                  </span>
                </div>

                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  {(
                    [
                      {
                        id: "royal-3d-motion",
                        title: "Royal 3D Motion",
                        desc: "Gerbang ganda 3D perspektif, segel bulat emas, parallax & partikel cahaya",
                        colors: ["#171614", "#C29542", "#FAF7F0"],
                        badge: "BARU • TREN",
                      },
                      {
                        id: "editorial-typo",
                        title: "Editorial Typography",
                        desc: "Majalah modern tipografi kinetik, grid 1px & marquee (mewah dengan/tanpa foto)",
                        colors: ["#FAF7F0", "#C29542", "#1F1F1D"],
                        badge: "BARU • TREN",
                      },
                      {
                        id: "minimalis",
                        title: "Minimalis Elegan",
                        desc: "Luxury Editorial (Kinfolk/Vogue), Warm Ivory & hairline tipis",
                        colors: ["#F7F4EF", "#D6CFC4", "#1E1C1A"],
                        badge: undefined,
                      },
                      {
                        id: "klasik",
                        title: "Klasik Adat / Jawa",
                        desc: "Cokelat tua keraton, krem & bingkai ukir emas",
                        colors: ["#24160E", "#C9A24D", "#F6EDD9"],
                        badge: undefined,
                      },
                      {
                        id: "islami",
                        title: "Islami Modern",
                        desc: "Hijau zamrud & putih, inisial tanpa foto wajah",
                        colors: ["#0E4D34", "#EAD092", "#FFFFFF"],
                        badge: undefined,
                      },
                    ] as const
                  ).map((item) => {
                    const selected = formData.theme === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() =>
                          updateForm((prev) => ({ ...prev, theme: item.id }))
                        }
                        className={`text-left rounded-2xl p-4 border-2 transition relative ${
                          selected
                            ? "border-[#1F1F1D] bg-[#FAF7F0] shadow-sm"
                            : "border-stone-200 hover:border-[#C29542]/60 bg-white"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-3">
                          <div className="flex items-center gap-1.5">
                            {item.colors.map((c) => (
                              <span
                                key={c}
                                className="w-4 h-4 rounded-full border border-stone-300"
                                style={{ backgroundColor: c }}
                              />
                            ))}
                          </div>
                          <div className="flex items-center gap-1.5">
                            {item.badge && (
                              <span className="px-2 py-0.5 rounded-full bg-gradient-to-r from-[#C29542] to-[#DEC07A] text-[#181715] text-[9px] font-extrabold uppercase tracking-wider">
                                {item.badge}
                              </span>
                            )}
                            {selected && (
                              <span className="w-5 h-5 rounded-full bg-[#1F1F1D] text-[#FAF7F0] flex items-center justify-center">
                                <Check className="w-3 h-3" />
                              </span>
                            )}
                          </div>
                        </div>
                        <p className="font-serif text-lg font-bold text-stone-900">
                          {item.title}
                        </p>
                        <p className="text-[11px] text-stone-500 mt-1 leading-relaxed">
                          {item.desc}
                        </p>
                      </button>
                    );
                  })}
                </div>

                {/* Foto Sampul (Cover) jika bukan tema Islami Tanpa Foto */}
                {formData.theme !== "islami" ? (
                  <div className="rounded-2xl p-4 bg-stone-50 border border-stone-200 space-y-3">
                    <label className="block text-xs font-bold text-stone-800">
                      Foto Sampul Utama (Cover &amp; Layar Kiri Desktop)
                    </label>
                    <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
                      {formData.coverPhotoUrl && (
                        <img
                          src={formData.coverPhotoUrl}
                          alt="Cover preview"
                          className="w-16 h-20 rounded-xl object-cover border border-stone-300 shrink-0"
                        />
                      )}
                      <div className="flex-1 w-full space-y-2">
                        <input
                          type="text"
                          value={formData.coverPhotoUrl}
                          onChange={(e) =>
                            updateForm((prev) => ({
                              ...prev,
                              coverPhotoUrl: e.target.value,
                            }))
                          }
                          placeholder="Tempel URL foto (https://...) atau upload file"
                          className="w-full px-3.5 py-2 rounded-xl border border-stone-300 bg-white text-xs focus:outline-none"
                        />
                        <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-stone-300 hover:bg-stone-100 text-xs font-semibold text-stone-700 cursor-pointer transition">
                          <Upload className="w-3.5 h-3.5" />
                          <span>Upload Foto dari Perangkat</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) =>
                              handleImageFileUpload(e, (b64) =>
                                updateForm((prev) => ({
                                  ...prev,
                                  coverPhotoUrl: b64,
                                }))
                              )
                            }
                          />
                        </label>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-2xl p-4 bg-emerald-50/70 border border-emerald-200 flex items-start gap-3">
                    <Sparkles className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                    <p className="text-xs text-emerald-900 leading-relaxed">
                      <strong>Mode Islami Modern (Tanpa Foto) Aktif:</strong>{" "}
                      Cover dan profil mempelai otomatis menggunakan kaligrafi
                      Bismillah serta monogram inisial nama panggilan mempelai
                      yang syar&apos;i dan elegan.
                    </p>
                  </div>
                )}

                {/* Kutipan / Ayat Suci */}
                <div className="space-y-3 pt-2 border-t border-stone-200">
                  <h3 className="text-sm font-bold text-stone-800">
                    Kutipan / Ayat Pembuka
                  </h3>
                  <div>
                    <label className="block text-xs font-medium text-stone-600 mb-1">
                      Isi Kutipan / Terjemahan Ayat
                    </label>
                    <textarea
                      rows={3}
                      value={formData.quoteText}
                      onChange={(e) =>
                        updateForm((prev) => ({
                          ...prev,
                          quoteText: e.target.value,
                        }))
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-xs leading-relaxed focus:outline-none focus:ring-2 focus:ring-emerald-800/20"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone-600 mb-1">
                      Sumber Kutipan (Misal: QS. Ar-Rum: 21)
                    </label>
                    <input
                      type="text"
                      value={formData.quoteSource}
                      onChange={(e) =>
                        updateForm((prev) => ({
                          ...prev,
                          quoteSource: e.target.value,
                        }))
                      }
                      className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-xs focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* ---------------------------------------------------------------
                TAB 2: DATA MEMPELAI PRIA & WANITA
            --------------------------------------------------------------- */}
            {activeTab === "mempelai" && (
              <div className="space-y-6">
                <div>
                  <h2 className="font-serif text-2xl font-bold text-stone-900">
                    Profil Kedua Mempelai
                  </h2>
                  <p className="text-xs text-stone-500 mt-1">
                    Perubahan nama panggilan, gelar, orang tua, dan foto
                    langsung tampil di Live Preview.
                  </p>
                </div>

                {formData.theme === "islami" && (
                  <div className="rounded-2xl p-3.5 bg-emerald-50 border border-emerald-200 flex items-center gap-2.5 text-xs text-emerald-900">
                    <Info className="w-4 h-4 text-emerald-700 shrink-0" />
                    <span>
                      Tema <strong>Islami Modern</strong> menampilkan inisial
                      elegan tanpa foto wajah. Foto tetap tersimpan jika Anda
                      berganti ke tema lain.
                    </span>
                  </div>
                )}

                {(
                  [
                    { key: "groom", title: "Mempelai Pria" },
                    { key: "bride", title: "Mempelai Wanita" },
                  ] as const
                ).map((role) => {
                  const person = formData[role.key];
                  return (
                    <div
                      key={role.key}
                      className="rounded-2xl p-5 bg-stone-50/80 border border-stone-200 space-y-4"
                    >
                      <h3 className="font-serif text-xl font-bold text-stone-900 border-b border-stone-200 pb-2">
                        {role.title}
                      </h3>

                      <div className="grid sm:grid-cols-2 gap-3.5">
                        <div>
                          <label className="block text-xs font-medium text-stone-600 mb-1">
                            Nama Panggilan
                          </label>
                          <input
                            type="text"
                            value={person.nickname}
                            onChange={(e) =>
                              updateForm((prev) => ({
                                ...prev,
                                [role.key]: {
                                  ...prev[role.key],
                                  nickname: e.target.value,
                                },
                              }))
                            }
                            placeholder="Contoh: Raka"
                            className="w-full px-3.5 py-2 rounded-xl border border-stone-300 bg-white text-xs focus:outline-none"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-stone-600 mb-1">
                            Akun Instagram
                          </label>
                          <input
                            type="text"
                            value={person.instagram}
                            onChange={(e) =>
                              updateForm((prev) => ({
                                ...prev,
                                [role.key]: {
                                  ...prev[role.key],
                                  instagram: e.target.value,
                                },
                              }))
                            }
                            placeholder="@username"
                            className="w-full px-3.5 py-2 rounded-xl border border-stone-300 bg-white text-xs focus:outline-none"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-stone-600 mb-1">
                          Nama Lengkap &amp; Gelar
                        </label>
                        <input
                          type="text"
                          value={person.fullName}
                          onChange={(e) =>
                            updateForm((prev) => ({
                              ...prev,
                              [role.key]: {
                                ...prev[role.key],
                                fullName: e.target.value,
                              },
                            }))
                          }
                          placeholder="Contoh: Raka Aditya Pratama, S.Kom."
                          className="w-full px-3.5 py-2 rounded-xl border border-stone-300 bg-white text-xs focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-stone-600 mb-1">
                          Keterangan Nama Orang Tua
                        </label>
                        <input
                          type="text"
                          value={person.parents}
                          onChange={(e) =>
                            updateForm((prev) => ({
                              ...prev,
                              [role.key]: {
                                ...prev[role.key],
                                parents: e.target.value,
                              },
                            }))
                          }
                          placeholder="Putra Pertama dari Bapak ... & Ibu ..."
                          className="w-full px-3.5 py-2 rounded-xl border border-stone-300 bg-white text-xs focus:outline-none"
                        />
                      </div>

                      {/* Upload Foto Base64 atau Input URL */}
                      <div>
                        <label className="block text-xs font-medium text-stone-600 mb-1.5">
                          Foto {role.title} (Upload File / URL)
                        </label>
                        <div className="flex items-center gap-3">
                          {person.photoUrl ? (
                            <img
                              src={person.photoUrl}
                              alt={person.nickname}
                              className="w-14 h-14 rounded-full object-cover border border-stone-300 shrink-0"
                            />
                          ) : (
                            <div className="w-14 h-14 rounded-full bg-stone-200 text-stone-600 flex items-center justify-center font-serif font-bold text-lg shrink-0">
                              {(person.nickname || "?").charAt(0).toUpperCase()}
                            </div>
                          )}

                          <div className="flex-1 space-y-2">
                            <input
                              type="text"
                              value={person.photoUrl}
                              onChange={(e) =>
                                updateForm((prev) => ({
                                  ...prev,
                                  [role.key]: {
                                    ...prev[role.key],
                                    photoUrl: e.target.value,
                                  },
                                }))
                              }
                              placeholder="https://... atau upload dari perangkat"
                              className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-xs focus:outline-none"
                            />
                            <div className="flex flex-wrap gap-2">
                              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-stone-300 hover:bg-stone-100 text-xs font-semibold text-stone-700 cursor-pointer">
                                <Upload className="w-3.5 h-3.5" />
                                <span>Upload Foto</span>
                                <input
                                  type="file"
                                  accept="image/*"
                                  className="hidden"
                                  onChange={(e) =>
                                    handleImageFileUpload(e, (b64) =>
                                      updateForm((prev) => ({
                                        ...prev,
                                        [role.key]: {
                                          ...prev[role.key],
                                          photoUrl: b64,
                                        },
                                      }))
                                    )
                                  }
                                />
                              </label>
                              {person.photoUrl && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateForm((prev) => ({
                                      ...prev,
                                      [role.key]: {
                                        ...prev[role.key],
                                        photoUrl: "",
                                      },
                                    }))
                                  }
                                  className="px-3 py-1.5 rounded-lg text-xs text-rose-700 hover:bg-rose-50 font-medium"
                                >
                                  Hapus Foto
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* ---------------------------------------------------------------
                TAB 3: DETAIL ACARA AKAD & RESEPSI
            --------------------------------------------------------------- */}
            {activeTab === "acara" && (
              <div className="space-y-6">
                <div>
                  <h2 className="font-serif text-2xl font-bold text-stone-900">
                    Jadwal &amp; Lokasi Acara
                  </h2>
                  <p className="text-xs text-stone-500 mt-1">
                    Countdown timer dan tautan Simpan ke Google Calendar akan
                    menyesuaikan otomatis dengan tanggal acara.
                  </p>
                </div>

                {(
                  [
                    { key: "akad", badge: "Acara Pertama (Akad / Pemberkatan)" },
                    {
                      key: "resepsi",
                      badge: "Acara Kedua (Resepsi / Walimatul 'Ursy)",
                    },
                  ] as const
                ).map((item) => {
                  const ev = formData[item.key];
                  return (
                    <div
                      key={item.key}
                      className="rounded-2xl p-5 bg-stone-50/80 border border-stone-200 space-y-3.5"
                    >
                      <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-900/10 px-2.5 py-1 rounded-lg">
                        {item.badge}
                      </span>

                      <div>
                        <label className="block text-xs font-medium text-stone-600 mb-1">
                          Judul Acara
                        </label>
                        <input
                          type="text"
                          value={ev.title}
                          onChange={(e) =>
                            updateForm((prev) => ({
                              ...prev,
                              [item.key]: {
                                ...prev[item.key],
                                title: e.target.value,
                              },
                            }))
                          }
                          className="w-full px-3.5 py-2 rounded-xl border border-stone-300 bg-white text-xs focus:outline-none"
                        />
                      </div>

                      <div className="grid sm:grid-cols-2 gap-3.5">
                        <div>
                          <label className="block text-xs font-medium text-stone-600 mb-1">
                            Tanggal Acara
                          </label>
                          <input
                            type="date"
                            value={ev.date}
                            onChange={(e) =>
                              updateForm((prev) => ({
                                ...prev,
                                [item.key]: {
                                  ...prev[item.key],
                                  date: e.target.value,
                                },
                              }))
                            }
                            className="w-full px-3.5 py-2 rounded-xl border border-stone-300 bg-white text-xs focus:outline-none"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-stone-600 mb-1">
                            Waktu / Jam
                          </label>
                          <input
                            type="text"
                            value={ev.time}
                            onChange={(e) =>
                              updateForm((prev) => ({
                                ...prev,
                                [item.key]: {
                                  ...prev[item.key],
                                  time: e.target.value,
                                },
                              }))
                            }
                            placeholder="08.00 - 10.00 WIB"
                            className="w-full px-3.5 py-2 rounded-xl border border-stone-300 bg-white text-xs focus:outline-none"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-stone-600 mb-1">
                          Nama Gedung / Masjid / Venue
                        </label>
                        <input
                          type="text"
                          value={ev.venue}
                          onChange={(e) =>
                            updateForm((prev) => ({
                              ...prev,
                              [item.key]: {
                                ...prev[item.key],
                                venue: e.target.value,
                              },
                            }))
                          }
                          placeholder="Contoh: Masjid Agung Al-Azhar"
                          className="w-full px-3.5 py-2 rounded-xl border border-stone-300 bg-white text-xs focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-stone-600 mb-1">
                          Alamat Lengkap
                        </label>
                        <textarea
                          rows={2}
                          value={ev.address}
                          onChange={(e) =>
                            updateForm((prev) => ({
                              ...prev,
                              [item.key]: {
                                ...prev[item.key],
                                address: e.target.value,
                              },
                            }))
                          }
                          className="w-full px-3.5 py-2 rounded-xl border border-stone-300 bg-white text-xs focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-stone-600 mb-1">
                          Link Google Maps
                        </label>
                        <input
                          type="url"
                          value={ev.mapsUrl}
                          onChange={(e) =>
                            updateForm((prev) => ({
                              ...prev,
                              [item.key]: {
                                ...prev[item.key],
                                mapsUrl: e.target.value,
                              },
                            }))
                          }
                          placeholder="https://maps.google.com/?q=..."
                          className="w-full px-3.5 py-2 rounded-xl border border-stone-300 bg-white text-xs focus:outline-none"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* ---------------------------------------------------------------
                TAB 4: GALERI FOTO & MUSIK LATAR
            --------------------------------------------------------------- */}
            {activeTab === "galeri" && (
              <div className="space-y-7">
                {/* Bagian Musik Latar */}
                <div className="space-y-3.5">
                  <div>
                    <h2 className="font-serif text-2xl font-bold text-stone-900">
                      Musik Latar Undangan
                    </h2>
                    <p className="text-xs text-stone-500 mt-1">
                      Musik akan otomatis mengalun saat tamu menekan tombol
                      &ldquo;Buka Undangan&rdquo;.
                    </p>
                  </div>

                  <div className="space-y-2.5">
                    {MUSIC_PRESETS.map((preset) => {
                      const selected =
                        !customMusicMode && formData.musicTrack === preset.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => {
                            setCustomMusicMode(false);
                            updateForm((prev) => ({
                              ...prev,
                              musicTrack: preset.id,
                            }));
                          }}
                          className={`w-full text-left rounded-2xl p-3.5 border flex items-center justify-between gap-3 transition ${
                            selected
                              ? "border-[#243B31] bg-emerald-50/50"
                              : "border-stone-200 hover:border-stone-300 bg-white"
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-xl bg-[#E9EFEA] text-[#243B31] flex items-center justify-center shrink-0">
                              <Music className="w-4 h-4" />
                            </div>
                            <div>
                              <p className="text-xs font-bold text-stone-900">
                                {preset.label}
                              </p>
                              <p className="text-[11px] text-stone-500">
                                {preset.description}
                              </p>
                            </div>
                          </div>
                          {selected && (
                            <CheckCircle2 className="w-5 h-5 text-[#243B31] shrink-0" />
                          )}
                        </button>
                      );
                    })}

                    {/* Opsi URL MP3 Eksternal */}
                    <div
                      className={`rounded-2xl p-3.5 border transition ${
                        customMusicMode
                          ? "border-[#243B31] bg-emerald-50/40"
                          : "border-stone-200 bg-stone-50/60"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setCustomMusicMode(true);
                          if (formData.musicTrack.startsWith("preset:")) {
                            updateForm((prev) => ({ ...prev, musicTrack: "" }));
                          }
                        }}
                        className="w-full text-left flex items-center justify-between text-xs font-bold text-stone-800"
                      >
                        <span>Gunakan Link Audio MP3 Kustom</span>
                        {customMusicMode && (
                          <CheckCircle2 className="w-4 h-4 text-[#243B31]" />
                        )}
                      </button>
                      {customMusicMode && (
                        <input
                          type="url"
                          value={
                            formData.musicTrack.startsWith("preset:")
                              ? ""
                              : formData.musicTrack
                          }
                          onChange={(e) =>
                            updateForm((prev) => ({
                              ...prev,
                              musicTrack: e.target.value,
                            }))
                          }
                          placeholder="https://contoh.com/lagu-pernikahan.mp3"
                          className="mt-2.5 w-full px-3.5 py-2 rounded-xl border border-stone-300 bg-white text-xs focus:outline-none"
                        />
                      )}
                    </div>
                  </div>
                </div>

                {/* Bagian Galeri Foto */}
                <div className="pt-6 border-t border-stone-200 space-y-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="font-serif text-2xl font-bold text-stone-900">
                        Galeri Foto
                      </h3>
                      <p className="text-xs text-stone-500 mt-0.5">
                        Jika galeri dikosongkan (khususnya pada tema Islami
                        Tanpa Foto), seksi Galeri otomatis disembunyikan dari
                        undangan.
                      </p>
                    </div>
                    {formData.gallery.length > 0 && (
                      <button
                        type="button"
                        onClick={() =>
                          updateForm((prev) => ({ ...prev, gallery: [] }))
                        }
                        className="text-xs text-rose-700 hover:underline font-medium shrink-0"
                      >
                        Kosongkan Semua
                      </button>
                    )}
                  </div>

                  {/* Tambah Foto Baru */}
                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <input
                      type="text"
                      value={newGalleryUrl}
                      onChange={(e) => setNewGalleryUrl(e.target.value)}
                      placeholder="Tempel URL foto galeri (https://...)"
                      className="flex-1 px-3.5 py-2.5 rounded-xl border border-stone-300 text-xs focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!newGalleryUrl.trim()) return;
                        updateForm((prev) => ({
                          ...prev,
                          gallery: [...prev.gallery, newGalleryUrl.trim()],
                        }));
                        setNewGalleryUrl("");
                      }}
                      className="px-4 py-2.5 rounded-xl bg-stone-800 hover:bg-stone-900 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 shrink-0"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Tambah URL</span>
                    </button>

                    <label className="px-4 py-2.5 rounded-xl bg-[#243B31] hover:bg-[#1A2C24] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0">
                      <Upload className="w-3.5 h-3.5 text-[#EAD092]" />
                      <span>Upload Foto</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          handleImageFileUpload(e, (b64) =>
                            updateForm((prev) => ({
                              ...prev,
                              gallery: [...prev.gallery, b64],
                            }))
                          )
                        }
                      />
                    </label>
                  </div>

                  {/* Grid Foto Galeri */}
                  {formData.gallery.length === 0 ? (
                    <div className="rounded-2xl border-2 border-dashed border-stone-200 p-8 text-center">
                      <ImageIcon className="w-8 h-8 text-stone-300 mx-auto mb-2" />
                      <p className="text-xs font-medium text-stone-500">
                        Galeri saat ini kosong (otomatis disembunyikan di
                        halaman undangan).
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {formData.gallery.map((url, idx) => (
                        <div
                          key={`${url.slice(0, 30)}-${idx}`}
                          className="group relative aspect-[4/5] rounded-2xl overflow-hidden border border-stone-200 bg-stone-100"
                        >
                          <img
                            src={url}
                            alt={`Galeri ${idx + 1}`}
                            className="w-full h-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              updateForm((prev) => ({
                                ...prev,
                                gallery: prev.gallery.filter(
                                  (_, i) => i !== idx
                                ),
                              }))
                            }
                            className="absolute top-2 right-2 w-7 h-7 rounded-full bg-rose-600 text-white shadow flex items-center justify-center opacity-95 hover:bg-rose-700"
                            title="Hapus Foto"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ---------------------------------------------------------------
                TAB 5: AMPLOP DIGITAL (REKENING BANK / E-WALLET)
            --------------------------------------------------------------- */}
            {activeTab === "amplop" && (
              <div className="space-y-5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h2 className="font-serif text-2xl font-bold text-stone-900">
                      Amplop Digital &amp; Rekening
                    </h2>
                    <p className="text-xs text-stone-500 mt-1">
                      Tambahkan nomor rekening Bank atau E-Wallet untuk fitur
                      salin rekening sekali klik.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      const newAcc: BankAccount = {
                        id: `acc-${Date.now()}`,
                        bankName: "Bank BCA",
                        accountNumber: "",
                        accountHolder: formData.groom.fullName || "",
                      };
                      updateForm((prev) => ({
                        ...prev,
                        bankAccounts: [...prev.bankAccounts, newAcc],
                      }));
                    }}
                    className="px-3.5 py-2 rounded-xl bg-[#243B31] hover:bg-[#192B23] text-white text-xs font-semibold inline-flex items-center gap-1.5 shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5 text-[#EAD092]" />
                    <span>Tambah Rekening</span>
                  </button>
                </div>

                {formData.bankAccounts.length === 0 ? (
                  <div className="rounded-2xl border-2 border-dashed border-stone-200 p-8 text-center text-xs text-stone-500">
                    Belum ada rekening Amplop Digital. Klik &ldquo;Tambah
                    Rekening&rdquo; di atas untuk menambahkan.
                  </div>
                ) : (
                  <div className="space-y-3.5">
                    {formData.bankAccounts.map((acc, index) => (
                      <div
                        key={acc.id}
                        className="rounded-2xl p-4 bg-stone-50 border border-stone-200 space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-stone-700">
                            Rekening / E-Wallet #{index + 1}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateForm((prev) => ({
                                ...prev,
                                bankAccounts: prev.bankAccounts.filter(
                                  (item) => item.id !== acc.id
                                ),
                              }))
                            }
                            className="text-xs text-rose-700 hover:underline inline-flex items-center gap-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Hapus</span>
                          </button>
                        </div>

                        <div className="grid sm:grid-cols-3 gap-3">
                          <div>
                            <label className="block text-[11px] font-medium text-stone-600 mb-1">
                              Nama Bank / E-Wallet
                            </label>
                            <input
                              list={`bank-list-${acc.id}`}
                              value={acc.bankName}
                              onChange={(e) =>
                                updateForm((prev) => ({
                                  ...prev,
                                  bankAccounts: prev.bankAccounts.map((item) =>
                                    item.id === acc.id
                                      ? { ...item, bankName: e.target.value }
                                      : item
                                  ),
                                }))
                              }
                              placeholder="Pilih / Ketik Bank"
                              className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-xs focus:outline-none"
                            />
                            <datalist id={`bank-list-${acc.id}`}>
                              {POPULAR_BANKS.map((b) => (
                                <option key={b} value={b} />
                              ))}
                            </datalist>
                          </div>

                          <div>
                            <label className="block text-[11px] font-medium text-stone-600 mb-1">
                              Nomor Rekening / No. HP
                            </label>
                            <input
                              type="text"
                              value={acc.accountNumber}
                              onChange={(e) =>
                                updateForm((prev) => ({
                                  ...prev,
                                  bankAccounts: prev.bankAccounts.map((item) =>
                                    item.id === acc.id
                                      ? {
                                          ...item,
                                          accountNumber: e.target.value,
                                        }
                                      : item
                                  ),
                                }))
                              }
                              placeholder="Contoh: 7140982311"
                              className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-xs font-mono focus:outline-none"
                            />
                          </div>

                          <div>
                            <label className="block text-[11px] font-medium text-stone-600 mb-1">
                              Atas Nama Pemilik
                            </label>
                            <input
                              type="text"
                              value={acc.accountHolder}
                              onChange={(e) =>
                                updateForm((prev) => ({
                                  ...prev,
                                  bankAccounts: prev.bankAccounts.map((item) =>
                                    item.id === acc.id
                                      ? {
                                          ...item,
                                          accountHolder: e.target.value,
                                        }
                                      : item
                                  ),
                                }))
                              }
                              placeholder="Nama lengkap pemilik"
                              className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-xs focus:outline-none"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* KIRIM KADO FISIK (OPSIONAL) */}
                <div className="rounded-2xl border border-stone-200 bg-white p-5 space-y-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-800 flex items-center justify-center shrink-0">
                        <Package className="w-4 h-4" />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-stone-900">
                          Kirim Kado Fisik
                        </h3>
                        <p className="text-xs text-stone-500 mt-0.5">
                          Tampilkan alamat pengiriman kado lengkap dengan tombol
                          &ldquo;Salin Alamat&rdquo; untuk tamu.
                        </p>
                      </div>
                    </div>
                    <ToggleSwitch
                      label="Aktifkan Kirim Kado Fisik"
                      checked={formData.physicalGift.enabled}
                      onChange={(val) =>
                        updateForm((prev) => ({
                          ...prev,
                          physicalGift: { ...prev.physicalGift, enabled: val },
                        }))
                      }
                    />
                  </div>

                  {formData.physicalGift.enabled && (
                    <div className="grid sm:grid-cols-2 gap-3 pt-3 border-t border-stone-100">
                      <div>
                        <label className="block text-[11px] font-medium text-stone-600 mb-1">
                          Nama Penerima
                        </label>
                        <input
                          type="text"
                          value={formData.physicalGift.recipientName}
                          onChange={(e) =>
                            updateForm((prev) => ({
                              ...prev,
                              physicalGift: {
                                ...prev.physicalGift,
                                recipientName: e.target.value,
                              },
                            }))
                          }
                          placeholder="Nama penerima paket"
                          className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-xs focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium text-stone-600 mb-1">
                          No. HP Penerima
                        </label>
                        <input
                          type="tel"
                          value={formData.physicalGift.phone}
                          onChange={(e) =>
                            updateForm((prev) => ({
                              ...prev,
                              physicalGift: {
                                ...prev.physicalGift,
                                phone: e.target.value,
                              },
                            }))
                          }
                          placeholder="08xxxxxxxxxx"
                          className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-xs focus:outline-none"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-[11px] font-medium text-stone-600 mb-1">
                          Alamat Lengkap
                        </label>
                        <textarea
                          rows={3}
                          value={formData.physicalGift.address}
                          onChange={(e) =>
                            updateForm((prev) => ({
                              ...prev,
                              physicalGift: {
                                ...prev.physicalGift,
                                address: e.target.value,
                              },
                            }))
                          }
                          placeholder="Jalan, RT/RW, Kelurahan, Kecamatan, Kota, Kode Pos"
                          className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-xs focus:outline-none"
                        />
                        {!formData.physicalGift.address.trim() && (
                          <p className="mt-1 text-[11px] text-amber-700">
                            Kartu kado baru tampil di undangan setelah alamat
                            diisi.
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ---------------------------------------------------------------
                TAB 3: LOVE STORY (OPSIONAL ON/OFF)
            --------------------------------------------------------------- */}
            {activeTab === "love-story" && (
              <div className="space-y-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="font-serif text-2xl font-bold text-stone-900">
                      Love Story
                    </h2>
                    <p className="text-xs text-stone-500 mt-1">
                      Timeline perjalanan cinta kedua mempelai. Aktifkan untuk
                      menampilkannya di undangan.
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs font-semibold text-stone-600">
                      {formData.loveStoryEnabled ? "Aktif" : "Nonaktif"}
                    </span>
                    <ToggleSwitch
                      label="Aktifkan Love Story"
                      checked={formData.loveStoryEnabled}
                      onChange={(val) =>
                        updateForm((prev) => ({
                          ...prev,
                          loveStoryEnabled: val,
                          loveStory:
                            val && prev.loveStory.length === 0
                              ? createDefaultLoveStory()
                              : prev.loveStory,
                        }))
                      }
                    />
                  </div>
                </div>

                {!formData.loveStoryEnabled ? (
                  <div className="rounded-2xl border-2 border-dashed border-stone-200 p-8 text-center">
                    <Heart className="w-8 h-8 text-stone-300 mx-auto mb-2" />
                    <p className="text-xs text-stone-500">
                      Love Story sedang nonaktif dan tidak tampil di undangan.
                      Data yang sudah diisi tetap tersimpan.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3.5">
                    {formData.loveStory.map((story, idx) => (
                      <div
                        key={story.id}
                        className="relative rounded-2xl p-4 bg-stone-50/80 border border-stone-200 space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <span className="inline-flex items-center gap-2 text-xs font-bold text-stone-700">
                            <span className="w-6 h-6 rounded-full bg-[#243B31] text-white text-[11px] flex items-center justify-center">
                              {idx + 1}
                            </span>
                            Momen #{idx + 1}
                          </span>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => moveStory(idx, -1)}
                              disabled={idx === 0}
                              className="p-1.5 rounded-lg text-stone-500 hover:bg-white disabled:opacity-30"
                              title="Pindah ke atas"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => moveStory(idx, 1)}
                              disabled={idx === formData.loveStory.length - 1}
                              className="p-1.5 rounded-lg text-stone-500 hover:bg-white disabled:opacity-30"
                              title="Pindah ke bawah"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                updateForm((prev) => ({
                                  ...prev,
                                  loveStory: prev.loveStory.filter(
                                    (s) => s.id !== story.id
                                  ),
                                }))
                              }
                              className="p-1.5 rounded-lg text-stone-400 hover:text-rose-600 hover:bg-rose-50"
                              title="Hapus momen"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <div className="grid sm:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[11px] font-medium text-stone-600 mb-1">
                              Judul Momen
                            </label>
                            <input
                              type="text"
                              value={story.title}
                              onChange={(e) =>
                                updateStory(story.id, { title: e.target.value })
                              }
                              placeholder="Contoh: Awal Bertemu"
                              className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-xs focus:outline-none"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-medium text-stone-600 mb-1">
                              Waktu
                            </label>
                            <input
                              type="text"
                              value={story.date}
                              onChange={(e) =>
                                updateStory(story.id, { date: e.target.value })
                              }
                              placeholder="Contoh: Maret 2020"
                              className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-xs focus:outline-none"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="block text-[11px] font-medium text-stone-600 mb-1">
                            Cerita Singkat
                          </label>
                          <textarea
                            rows={2}
                            value={story.description}
                            onChange={(e) =>
                              updateStory(story.id, {
                                description: e.target.value,
                              })
                            }
                            className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-xs leading-relaxed focus:outline-none"
                          />
                        </div>
                      </div>
                    ))}

                    <div className="flex flex-wrap gap-2.5">
                      <button
                        type="button"
                        onClick={() =>
                          updateForm((prev) => ({
                            ...prev,
                            loveStory: [
                              ...prev.loveStory,
                              {
                                id: `story-${Date.now()}`,
                                title: "",
                                date: "",
                                description: "",
                              },
                            ],
                          }))
                        }
                        className="px-4 py-2.5 rounded-xl bg-[#243B31] hover:bg-[#192B23] text-white text-xs font-semibold inline-flex items-center gap-1.5"
                      >
                        <Plus className="w-3.5 h-3.5 text-[#EAD092]" />
                        <span>Tambah Momen</span>
                      </button>
                      {formData.loveStory.length === 0 && (
                        <button
                          type="button"
                          onClick={() =>
                            updateForm((prev) => ({
                              ...prev,
                              loveStory: createDefaultLoveStory(),
                            }))
                          }
                          className="px-4 py-2.5 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 text-stone-700 text-xs font-semibold inline-flex items-center gap-1.5"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Isi Contoh 3 Momen</span>
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ---------------------------------------------------------------
                TAB 7: RSVP & STATISTIK KEHADIRAN
            --------------------------------------------------------------- */}
            {activeTab === "rsvp" && (
              <div className="space-y-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="font-serif text-2xl font-bold text-stone-900">
                      RSVP &amp; Statistik Kehadiran
                    </h2>
                    <p className="text-xs text-stone-500 mt-1">
                      Ringkasan otomatis dari konfirmasi tamu di{" "}
                      <code className="bg-stone-100 px-1.5 py-0.5 rounded">
                        /u/{currentCleanSlug}
                      </code>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setRsvpRefreshKey((k) => k + 1)}
                    disabled={isNewDraft}
                    className="px-3 py-2 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 text-xs font-semibold text-stone-700 inline-flex items-center gap-1.5 shrink-0 disabled:opacity-50"
                  >
                    <RefreshCw
                      className={`w-3.5 h-3.5 ${loadingRsvps ? "animate-spin" : ""}`}
                    />
                    <span>Muat Ulang</span>
                  </button>
                </div>

                {isNewDraft ? (
                  <div className="rounded-2xl p-4 bg-amber-50 border border-amber-200 flex items-start gap-2.5 text-xs text-amber-900">
                    <Info className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>
                      Undangan ini masih berupa draft. Klik{" "}
                      <strong>Simpan Perubahan</strong> agar tamu bisa mengirim
                      RSVP dan statistiknya muncul di sini.
                    </span>
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {[
                        {
                          label: "Total Ucapan",
                          value: rsvpStats.total,
                          icon: MessageSquareHeart,
                          cls: "bg-stone-900 text-white",
                          iconCls: "text-[#EAD092]",
                          sub: "semua konfirmasi",
                        },
                        {
                          label: "Hadir",
                          value: rsvpStats.hadir,
                          icon: UserCheck,
                          cls: "bg-emerald-50 text-emerald-950 border border-emerald-200",
                          iconCls: "text-emerald-600",
                          sub: `± ${rsvpStats.hadirPax} orang`,
                        },
                        {
                          label: "Ragu-ragu",
                          value: rsvpStats.ragu,
                          icon: HelpCircle,
                          cls: "bg-amber-50 text-amber-950 border border-amber-200",
                          iconCls: "text-amber-600",
                          sub: "belum pasti",
                        },
                        {
                          label: "Tidak Hadir",
                          value: rsvpStats.tidakHadir,
                          icon: UserX,
                          cls: "bg-rose-50 text-rose-950 border border-rose-200",
                          iconCls: "text-rose-600",
                          sub: "berhalangan",
                        },
                      ].map((stat) => {
                        const Icon = stat.icon;
                        return (
                          <div
                            key={stat.label}
                            className={`rounded-2xl p-4 ${stat.cls}`}
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-[11px] font-semibold uppercase tracking-wider opacity-80">
                                {stat.label}
                              </span>
                              <Icon className={`w-4 h-4 ${stat.iconCls}`} />
                            </div>
                            <p className="mt-2 font-serif text-3xl font-bold leading-none">
                              {stat.value}
                            </p>
                            <p className="mt-1 text-[11px] opacity-70">
                              {stat.sub}
                            </p>
                          </div>
                        );
                      })}
                    </div>

                    {/* Bar proporsi kehadiran */}
                    {rsvpStats.total > 0 && (
                      <div>
                        <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-stone-100">
                          <div
                            className="bg-emerald-500"
                            style={{
                              width: `${(rsvpStats.hadir / rsvpStats.total) * 100}%`,
                            }}
                          />
                          <div
                            className="bg-amber-400"
                            style={{
                              width: `${(rsvpStats.ragu / rsvpStats.total) * 100}%`,
                            }}
                          />
                          <div
                            className="bg-rose-400"
                            style={{
                              width: `${(rsvpStats.tidakHadir / rsvpStats.total) * 100}%`,
                            }}
                          />
                        </div>
                        <p className="mt-1.5 text-[11px] text-stone-500">
                          {Math.round((rsvpStats.hadir / rsvpStats.total) * 100)}%
                          tamu yang mengisi RSVP menyatakan hadir.
                        </p>
                      </div>
                    )}

                    <div className="space-y-2.5 pt-2 border-t border-stone-200">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-stone-700">
                        Ucapan Masuk ({editorRsvps.length})
                      </h3>
                      {editorRsvps.length === 0 ? (
                        <div className="rounded-2xl border-2 border-dashed border-stone-200 p-8 text-center text-xs text-stone-500">
                          Belum ada ucapan yang masuk. Bagikan link undangan
                          melalui tab &ldquo;Kirim WA&rdquo;.
                        </div>
                      ) : (
                        <div className="space-y-2.5 max-h-[480px] overflow-y-auto custom-scrollbar pr-1">
                          {editorRsvps.map((item) => (
                            <div
                              key={item.id}
                              className="rounded-2xl p-4 border border-stone-200 bg-white flex items-start gap-3"
                            >
                              <div className="w-9 h-9 rounded-full bg-stone-100 text-stone-700 font-serif font-bold flex items-center justify-center shrink-0">
                                {(item.guestName || "?").charAt(0).toUpperCase()}
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <p className="text-sm font-bold text-stone-900 truncate">
                                    {item.guestName}
                                  </p>
                                  <span
                                    className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                                      item.attendance === "hadir"
                                        ? "bg-emerald-100 text-emerald-800"
                                        : item.attendance === "tidak_hadir"
                                        ? "bg-rose-100 text-rose-800"
                                        : "bg-amber-100 text-amber-800"
                                    }`}
                                  >
                                    {item.attendance === "hadir"
                                      ? `Hadir • ${item.pax} org`
                                      : item.attendance === "tidak_hadir"
                                      ? "Tidak Hadir"
                                      : "Ragu-ragu"}
                                  </span>
                                  <span className="text-[10px] text-stone-400">
                                    {formatRelativeDate(item.createdAt)}
                                  </span>
                                </div>
                                <p className="mt-1 text-xs text-stone-600 leading-relaxed break-words">
                                  {item.message}
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleDeleteRsvp(item)}
                                className="p-2 rounded-xl text-stone-400 hover:text-rose-600 hover:bg-rose-50 shrink-0"
                                title="Hapus ucapan (spam)"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>
            )}

            {/* ---------------------------------------------------------------
                TAB 8: KIRIM WA (GENERATOR LINK TAMU MASSAL)
            --------------------------------------------------------------- */}
            {activeTab === "kirim-wa" && (
              <div className="space-y-6">
                <div>
                  <h2 className="font-serif text-2xl font-bold text-stone-900">
                    Generator Link Nama Tamu &amp; Kirim WhatsApp
                  </h2>
                  <p className="text-xs text-stone-500 mt-1">
                    Pastikan Anda sudah menekan{" "}
                    <strong>Simpan Perubahan</strong> agar link{" "}
                    <code className="bg-stone-100 px-1.5 py-0.5 rounded">
                      /u/{currentCleanSlug}
                    </code>{" "}
                    aktif ketika dibuka tamu.
                  </p>
                </div>

                {/* Langkah 1: Input Banyak Nama Tamu */}
                <div className="rounded-2xl p-4 bg-stone-50 border border-stone-200 space-y-3">
                  <label className="block text-xs font-bold text-stone-800">
                    1. Masukkan Daftar Nama Tamu (1 Nama per Baris)
                  </label>
                  <textarea
                    rows={4}
                    value={bulkGuestInput}
                    onChange={(e) => setBulkGuestInput(e.target.value)}
                    placeholder={`Bapak Drs. Hendra & Ibu\ndr. Nadia Kusuma\nKeluarga Besar Alumni SMA`}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-white text-xs leading-relaxed focus:outline-none focus:ring-2 focus:ring-emerald-800/20"
                  />
                  <button
                    type="button"
                    onClick={handleGenerateWaGuests}
                    className="px-4 py-2.5 rounded-xl bg-[#243B31] hover:bg-[#192B23] text-white text-xs font-semibold inline-flex items-center gap-2 transition"
                  >
                    <UserPlus className="w-4 h-4 text-[#EAD092]" />
                    <span>Buat Kartu Link Tamu</span>
                  </button>
                </div>

                {/* Langkah 2: Pilih 3 Gaya Bahasa Pengantar */}
                <div className="space-y-2.5">
                  <label className="block text-xs font-bold text-stone-800">
                    2. Pilih Gaya Bahasa Pengantar Pesan WhatsApp
                  </label>
                  <div className="grid grid-cols-3 gap-2.5">
                    {(
                      [
                        {
                          id: "islami",
                          label: "Islami",
                          sub: "Salam & Bismillah",
                        },
                        {
                          id: "formal",
                          label: "Formal Umum",
                          sub: "Sopan & Resmi",
                        },
                        {
                          id: "santai",
                          label: "Santai",
                          sub: "Hangat & Akrab",
                        },
                      ] as const
                    ).map((st) => (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => setWaStyle(st.id)}
                        className={`rounded-xl p-3 border text-left transition ${
                          waStyle === st.id
                            ? "border-[#243B31] bg-emerald-50/60 shadow-sm"
                            : "border-stone-200 bg-white hover:border-stone-300"
                        }`}
                      >
                        <p className="text-xs font-bold text-stone-900">
                          {st.label}
                        </p>
                        <p className="text-[10px] text-stone-500 mt-0.5">
                          {st.sub}
                        </p>
                      </button>
                    ))}
                  </div>

                  {/* Preview Teks Pesan */}
                  <details className="rounded-xl border border-stone-200 bg-stone-50/70 px-4 py-2.5 text-xs">
                    <summary className="cursor-pointer font-semibold text-stone-700 select-none">
                      Lihat Contoh Preview Teks Pengantar ({waStyle.toUpperCase()})
                    </summary>
                    <pre className="mt-2.5 whitespace-pre-wrap font-sans text-[11px] text-stone-600 bg-white p-3 rounded-xl border border-stone-200 leading-relaxed">
                      {samplePreviewMessage}
                    </pre>
                  </details>
                </div>

                {/* Langkah 3: Daftar Kartu Tamu */}
                <div className="space-y-3 pt-2 border-t border-stone-200">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-stone-700">
                      Daftar Kartu Tamu ({waGuests.length} Tamu •{" "}
                      {waGuests.filter((g) => g.sent).length} Terkirim)
                    </h3>
                  </div>

                  {waGuests.length === 0 ? (
                    <div className="rounded-2xl border-2 border-dashed border-stone-200 p-8 text-center text-xs text-stone-500">
                      Belum ada daftar tamu. Ketik nama tamu pada kotak di atas
                      lalu klik &ldquo;Buat Kartu Link Tamu&rdquo;.
                    </div>
                  ) : (
                    <div className="space-y-2.5 max-h-[460px] overflow-y-auto custom-scrollbar pr-1">
                      {waGuests.map((guest) => {
                        const personalUrl = `${originUrl}/u/${currentCleanSlug}?to=${encodeURIComponent(
                          guest.name
                        )}`;
                        const fullMessage = buildWhatsAppInvitationMessage({
                          style: waStyle,
                          guestName: guest.name,
                          invitation: formData,
                          inviteUrl: personalUrl,
                        });
                        const waHref = `https://wa.me/?text=${encodeURIComponent(
                          fullMessage
                        )}`;
                        const isCopied = copiedGuestId === guest.id;

                        return (
                          <div
                            key={guest.id}
                            className={`rounded-2xl p-4 border transition flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                              guest.sent
                                ? "bg-emerald-50/50 border-emerald-200"
                                : "bg-white border-stone-200"
                            }`}
                          >
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => toggleGuestSent(guest.id)}
                                  className="inline-flex items-center gap-1.5 text-left focus:outline-none"
                                  title="Tandai sudah/belum dikirim"
                                >
                                  {guest.sent ? (
                                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                                  ) : (
                                    <Circle className="w-4 h-4 text-stone-300 shrink-0" />
                                  )}
                                  <span
                                    className={`text-sm font-bold truncate ${
                                      guest.sent
                                        ? "text-emerald-950"
                                        : "text-stone-900"
                                    }`}
                                  >
                                    {guest.name}
                                  </span>
                                </button>
                                {guest.sent && (
                                  <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-semibold">
                                    Sudah Dikirim
                                  </span>
                                )}
                              </div>
                              <p className="mt-1 text-[11px] text-stone-400 font-mono truncate">
                                {personalUrl}
                              </p>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              <a
                                href={waHref}
                                target="_blank"
                                rel="noreferrer"
                                onClick={() => toggleGuestSent(guest.id, true)}
                                className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition"
                              >
                                <Send className="w-3.5 h-3.5" />
                                <span>Kirim WA</span>
                              </a>

                              <button
                                type="button"
                                onClick={async () => {
                                  try {
                                    await navigator.clipboard.writeText(
                                      fullMessage
                                    );
                                  } catch {
                                    const ta =
                                      document.createElement("textarea");
                                    ta.value = fullMessage;
                                    document.body.appendChild(ta);
                                    ta.select();
                                    document.execCommand("copy");
                                    document.body.removeChild(ta);
                                  }
                                  setCopiedGuestId(guest.id);
                                  notify(
                                    `Teks undangan untuk ${guest.name} disalin!`
                                  );
                                  window.setTimeout(() => {
                                    setCopiedGuestId((c) =>
                                      c === guest.id ? null : c
                                    );
                                  }, 2200);
                                }}
                                className="px-3 py-2 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 text-stone-700 text-xs font-semibold inline-flex items-center gap-1.5 transition"
                              >
                                {isCopied ? (
                                  <>
                                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                                    <span>Tersalin</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-3.5 h-3.5" />
                                    <span>Salin Teks</span>
                                  </>
                                )}
                              </button>

                              <button
                                type="button"
                                onClick={() => removeWaGuest(guest.id)}
                                className="p-2 rounded-xl text-stone-400 hover:text-rose-600 hover:bg-rose-50 transition"
                                title="Hapus tamu"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ===================================================================
            SISI KANAN DESKTOP: LIVE PREVIEW DALAM BINGKAI HP REAL-TIME
        =================================================================== */}
        <div className="hidden lg:flex lg:col-span-5 flex-col items-center sticky top-24">
          {/* Header Kontrol Live Preview */}
          <div className="w-[385px] mb-3 flex items-center justify-between px-2">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-xs font-bold uppercase tracking-wider text-stone-700">
                Live Preview HP
              </span>
            </div>

            <div className="inline-flex rounded-xl bg-stone-200/80 p-0.5 text-[11px] font-semibold">
              <button
                type="button"
                onClick={() => setPreviewOpened(false)}
                className={`px-2.5 py-1 rounded-lg transition ${
                  !previewOpened
                    ? "bg-white text-stone-900 shadow-sm"
                    : "text-stone-600"
                }`}
              >
                Cover Depan
              </button>
              <button
                type="button"
                onClick={() => setPreviewOpened(true)}
                className={`px-2.5 py-1 rounded-lg transition ${
                  previewOpened
                    ? "bg-white text-stone-900 shadow-sm"
                    : "text-stone-600"
                }`}
              >
                Isi Undangan
              </button>
            </div>
          </div>

          {/* Bingkai Smartphone Realistis */}
          <div className="w-[385px] h-[750px] rounded-[48px] p-3 bg-stone-900 shadow-2xl border-[4px] border-stone-800 flex flex-col">
            {/* Notch & URL Bar Simulasi */}
            <div className="bg-stone-950 text-stone-300 rounded-t-[36px] pt-2.5 pb-2 px-5 flex flex-col items-center gap-1.5 shrink-0">
              <div className="w-20 h-4 rounded-full bg-stone-800" />
              <div className="w-full rounded-full bg-stone-900 border border-stone-800 px-3 py-1 text-[10px] font-mono text-stone-400 truncate text-center">
                {BRAND.domainHost}/u/{currentCleanSlug}?to=Tamu+Spesial
              </div>
            </div>

            {/* Layar HP Scrollable */}
            <div className="flex-1 bg-white rounded-b-[36px] overflow-y-auto overflow-x-hidden custom-scrollbar relative">
              <InvitationRenderer
                invitation={formData}
                guestName={waGuests[0]?.name || "Bapak/Ibu Tamu Spesial"}
                forceMobileLayout={true}
              rsvpRefreshKey={rsvpRefreshKey}
                controlledOpened={previewOpened}
                onOpenChange={setPreviewOpened}
              />
            </div>
          </div>
        </div>
      </div>

      {/* TOMBOL MENGAMBANG "LIHAT PREVIEW" KHUSUS LAYAR HP (< 1024px) */}
      <button
        type="button"
        onClick={() => setMobilePreviewModal(true)}
        className="lg:hidden fixed bottom-5 right-5 z-40 px-5 py-3.5 rounded-full bg-[#243B31] text-white font-semibold text-xs shadow-2xl flex items-center gap-2 border border-white/15"
      >
        <Smartphone className="w-4 h-4 text-[#EAD092]" />
        <span>Lihat Preview</span>
      </button>

      {/* MODAL LIVE PREVIEW HP DI LAYAR MOBILE */}
      {mobilePreviewModal && (
        <div className="lg:hidden fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex flex-col">
          <div className="bg-stone-900 text-white px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Eye className="w-4 h-4 text-[#EAD092]" />
              <span className="text-xs font-bold">Live Preview Undangan</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPreviewOpened((p) => !p)}
                className="px-3 py-1 rounded-lg bg-white/15 text-[11px] font-semibold"
              >
                {previewOpened ? "Lihat Cover" : "Lihat Isi"}
              </button>
              <button
                type="button"
                onClick={() => setMobilePreviewModal(false)}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto bg-white">
            <InvitationRenderer
              invitation={formData}
              guestName={waGuests[0]?.name || "Bapak/Ibu Tamu Spesial"}
              forceMobileLayout={true}
              rsvpRefreshKey={rsvpRefreshKey}
              controlledOpened={previewOpened}
              onOpenChange={setPreviewOpened}
            />
          </div>
        </div>
      )}
      {/* MODAL PEMBAYARAN (QRIS DINAMIS & TRANSFER BANK/E-WALLET) */}
      <PaymentModal
        open={paymentModalOpen}
        onClose={() => setPaymentModalOpen(false)}
        slug={currentCleanSlug}
        eventTitle={`Pernikahan ${formData.groom.nickname} & ${formData.bride.nickname}`}
        themeName={themeDisplayName}
      />
    </div>
  );
}

export default function EditorPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F4F3EF] flex items-center justify-center">
          <Loader2 className="w-8 h-8 text-[#243B31] animate-spin" />
        </div>
      }
    >
      <EditorDashboardContent />
    </Suspense>
  );
}
