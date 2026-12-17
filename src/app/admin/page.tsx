"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import { BRAND } from "@/lib/brand";
import { formatRelativeDate } from "@/lib/dateUtils";
import { decodeQrisFromImage, generateDynamicQris, isValidQrisString } from "@/lib/qris";
import {
  DEFAULT_SITE_SETTINGS,
  SiteBankAccount,
  SitePaymentSettings,
} from "@/lib/siteSettings";
import {
  AlertTriangle,
  ArrowLeft,
  Banknote,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Copy,
  Edit3,
  ExternalLink,
  ImagePlus,
  LayoutList,
  Loader2,
  Lock,
  LogOut,
  MessageSquareHeart,
  Plus,
  Power,
  QrCode,
  RefreshCw,
  Save,
  Search,
  Settings,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";

interface AdminInvitationRow {
  id: string;
  slug: string;
  category: string;
  theme: string;
  title: string;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

interface AdminRsvpRow {
  id: string;
  invitation_slug: string;
  guest_name: string;
  attendance: string;
  pax: number;
  message: string;
  created_at: string;
}

type AdminTab = "invitations" | "rsvps" | "settings";
type StatusFilter = "all" | "active" | "draft";

export default function AdminPanelPage() {
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [envPasswordReady, setEnvPasswordReady] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);

  const [passwordInput, setPasswordInput] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);
  const [authError, setAuthError] = useState("");

  const [activeTab, setActiveTab] = useState<AdminTab>("invitations");
  const [supabaseConfigured, setSupabaseConfigured] = useState(true);
  const [envDiagnostics, setEnvDiagnostics] = useState<{
    hasUrl: boolean;
    hasAnonKey: boolean;
    urlIsPlaceholder: boolean;
    keyIsPlaceholder: boolean;
  } | null>(null);
  const [apiError, setApiError] = useState("");

  // Toast notif
  const [toast, setToast] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const showToast = useCallback(
    (text: string, type: "success" | "error" = "success") => {
      setToast({ type, text });
      window.setTimeout(() => {
        setToast((curr) => (curr?.text === text ? null : curr));
      }, 3200);
    },
    []
  );

  // Tab 1: Undangan
  const [invitations, setInvitations] = useState<AdminInvitationRow[]>([]);
  const [loadingList, setLoadingList] = useState(false);
  const [actionId, setActionId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [copiedWaSlug, setCopiedWaSlug] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminInvitationRow | null>(
    null
  );

  // Tab 2: Moderasi Ucapan
  const [rsvps, setRsvps] = useState<AdminRsvpRow[]>([]);
  const [loadingRsvps, setLoadingRsvps] = useState(false);
  const [rsvpSlugFilter, setRsvpSlugFilter] = useState<string>("");
  const [deletingRsvpId, setDeletingRsvpId] = useState<string | null>(null);

  // Tab 3: Pengaturan Pembayaran (`site_settings`)
  const [settings, setSettings] = useState<SitePaymentSettings>(
    DEFAULT_SITE_SETTINGS
  );
  const [settingsTableReady, setSettingsTableReady] = useState(true);
  const [loadingSettings, setLoadingSettings] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);
  const [decodingQris, setDecodingQris] = useState(false);
  const [qrisDetectMsg, setQrisDetectMsg] = useState<string>("");
  const [qrisDetectError, setQrisDetectError] = useState<string>("");
  const [manualQrisOpen, setManualQrisOpen] = useState(false);
  const [previewQrisDataUrl, setPreviewQrisDataUrl] = useState<string>("");

  const fetchInvitations = useCallback(async () => {
    setLoadingList(true);
    setApiError("");
    try {
      const res = await fetch("/api/admin/invitations", { cache: "no-store" });
      if (res.status === 401) {
        setAuthenticated(false);
        return;
      }
      const json = await res.json();
      if (!res.ok) {
        setApiError(json.error || "Gagal mengambil data dari Supabase.");
        return;
      }
      setSupabaseConfigured(Boolean(json.configured));
      setEnvDiagnostics(json.diagnostics || null);
      setInvitations(Array.isArray(json.invitations) ? json.invitations : []);
    } catch {
      setApiError("Gagal terhubung ke server admin.");
    } finally {
      setLoadingList(false);
    }
  }, []);

  const fetchRsvps = useCallback(async () => {
    setLoadingRsvps(true);
    try {
      const res = await fetch("/api/admin/rsvps", { cache: "no-store" });
      if (res.status === 401) {
        setAuthenticated(false);
        return;
      }
      const json = await res.json();
      if (res.ok && Array.isArray(json.rsvps)) {
        setRsvps(json.rsvps);
      }
    } finally {
      setLoadingRsvps(false);
    }
  }, []);

  const fetchSettings = useCallback(async () => {
    setLoadingSettings(true);
    try {
      const res = await fetch("/api/admin/settings", { cache: "no-store" });
      if (res.status === 401) {
        setAuthenticated(false);
        return;
      }
      const json = await res.json();
      if (res.ok && json.settings) {
        setSettings(json.settings as SitePaymentSettings);
        setSettingsTableReady(Boolean(json.tableReady));
      }
    } finally {
      setLoadingSettings(false);
    }
  }, []);

  const refreshAll = useCallback(() => {
    fetchInvitations();
    fetchRsvps();
    fetchSettings();
  }, [fetchInvitations, fetchRsvps, fetchSettings]);

  useEffect(() => {
    fetch("/api/admin/auth", { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        setEnvPasswordReady(Boolean(data.configured));
        setAuthenticated(Boolean(data.authenticated));
        if (data.authenticated) {
          refreshAll();
        }
      })
      .finally(() => setCheckingAuth(false));
  }, [refreshAll]);

  // Live QRIS Dynamic preview whenever static_qris or price_amount changes
  const dynamicQrisPreviewString = useMemo(() => {
    if (!isValidQrisString(settings.static_qris)) return "";
    return generateDynamicQris(settings.static_qris, settings.price_amount);
  }, [settings.static_qris, settings.price_amount]);

  useEffect(() => {
    if (!dynamicQrisPreviewString) {
      setPreviewQrisDataUrl("");
      return;
    }
    let mounted = true;
    QRCode.toDataURL(dynamicQrisPreviewString, {
      width: 440,
      margin: 2,
      color: { dark: "#1F1F1D", light: "#FFFFFF" },
    })
      .then((url) => {
        if (mounted) setPreviewQrisDataUrl(url);
      })
      .catch(() => {
        if (mounted) setPreviewQrisDataUrl("");
      });
    return () => {
      mounted = false;
    };
  }, [dynamicQrisPreviewString]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setLoggingIn(true);
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: passwordInput }),
      });
      const json = await res.json();
      if (!res.ok) {
        setAuthError(json.error || "Gagal masuk ke Panel Admin.");
        return;
      }
      setAuthenticated(true);
      setPasswordInput("");
      refreshAll();
    } catch {
      setAuthError("Terjadi kesalahan jaringan.");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" });
    setAuthenticated(false);
    setInvitations([]);
    setRsvps([]);
  };

  const handleTogglePublish = async (row: AdminInvitationRow) => {
    setActionId(row.id);
    try {
      const res = await fetch("/api/admin/invitations", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: row.id,
          is_published: !row.is_published,
        }),
      });
      const json = await res.json();
      if (res.ok && json.invitation) {
        setInvitations((prev) =>
          prev.map((item) =>
            item.id === row.id ? (json.invitation as AdminInvitationRow) : item
          )
        );
        showToast(
          json.invitation.is_published
            ? `Undangan "${row.title}" berhasil diaktifkan!`
            : `Undangan "${row.title}" dikembalikan ke Mode Preview.`
        );
      } else {
        showToast(json.error || "Gagal mengubah status undangan.", "error");
      }
    } finally {
      setActionId(null);
    }
  };

  const confirmDeleteInvitation = async () => {
    if (!deleteTarget) return;
    const target = deleteTarget;
    setActionId(target.id);
    try {
      const res = await fetch("/api/admin/invitations", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: target.id, slug: target.slug }),
      });
      if (res.ok) {
        setInvitations((prev) => prev.filter((item) => item.id !== target.id));
        setRsvps((prev) => prev.filter((r) => r.invitation_slug !== target.slug));
        showToast(`Undangan "${target.title}" berhasil dihapus.`);
        setDeleteTarget(null);
      } else {
        showToast("Gagal menghapus undangan.", "error");
      }
    } finally {
      setActionId(null);
    }
  };

  const handleCopyActiveWaMessage = async (row: AdminInvitationRow) => {
    const inviteLink = `${BRAND.domain}/u/${row.slug}`;
    const generatorLink = `${BRAND.domain}/editor?edit=${encodeURIComponent(
      row.slug
    )}`;
    const message = `Assalamu'alaikum / Halo Kak, terima kasih telah memesan undangan pernikahan digital di *${BRAND.name}*! 🤍✨

Pembayaran telah kami terima dan undangan untuk *${row.title}* sudah *AKTIF* (tanpa banner preview):

🔗 *Link Undangan Resmi:*
${inviteLink}

📝 *Panduan Kirim Nama Tamu Otomatis:*
1. Tambahkan \`?to=Nama+Tamu\` di akhir link, contoh:
   ${inviteLink}?to=Bapak+Hendra+%26+Ibu
2. Atau gunakan *Generator Link WA* praktis langsung di Dashboard Editor:
   ${generatorLink}

Jika ada revisi jadwal, foto, atau lokasi kapan saja, silakan hubungi kami kembali. Semoga lancar dan penuh berkah hingga hari H! 🌿`;

    try {
      await navigator.clipboard.writeText(message);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = message;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCopiedWaSlug(row.slug);
    showToast(`Pesan WA aktif untuk "${row.title}" disalin!`);
    window.setTimeout(() => {
      setCopiedWaSlug((curr) => (curr === row.slug ? null : curr));
    }, 2400);
  };

  const handleDeleteRsvp = async (rsvp: AdminRsvpRow) => {
    setDeletingRsvpId(rsvp.id);
    try {
      const res = await fetch("/api/admin/rsvps", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: rsvp.id }),
      });
      if (res.ok) {
        setRsvps((prev) => prev.filter((item) => item.id !== rsvp.id));
        showToast(`Ucapan dari "${rsvp.guest_name}" telah dihapus.`);
      } else {
        showToast("Gagal menghapus ucapan.", "error");
      }
    } finally {
      setDeletingRsvpId(null);
    }
  };

  const handleUploadQrisImage = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setDecodingQris(true);
    setQrisDetectMsg("");
    setQrisDetectError("");
    try {
      const decoded = await decodeQrisFromImage(file);
      setSettings((prev) => ({ ...prev, static_qris: decoded }));
      setQrisDetectMsg("QRIS Valid Terdeteksi!");
      showToast("QRIS Valid Terdeteksi! Preview dinamis siap di-scan.");
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "Gagal membaca QR Code dari gambar.";
      setQrisDetectError(msg);
      showToast(msg, "error");
    } finally {
      setDecodingQris(false);
      e.target.value = "";
    }
  };

  const handleAddBankAccount = () => {
    const newAcc: SiteBankAccount = {
      id: `bank-${Date.now()}`,
      bank_name: "Bank BCA",
      account_number: "",
      account_holder: "",
    };
    setSettings((prev) => ({
      ...prev,
      bank_accounts: [...prev.bank_accounts, newAcc],
    }));
  };

  const handleUpdateBankAccount = (
    id: string,
    patch: Partial<SiteBankAccount>
  ) => {
    setSettings((prev) => ({
      ...prev,
      bank_accounts: prev.bank_accounts.map((acc) =>
        acc.id === id ? { ...acc, ...patch } : acc
      ),
    }));
  };

  const handleDeleteBankAccount = (id: string) => {
    setSettings((prev) => ({
      ...prev,
      bank_accounts: prev.bank_accounts.filter((acc) => acc.id !== id),
    }));
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const json = await res.json();
      if (!res.ok) {
        showToast(
          json.error ||
            "Gagal menyimpan pengaturan. Pastikan SQL update-admin-payment.sql sudah dijalankan.",
          "error"
        );
        return;
      }
      if (json.settings) {
        setSettings(json.settings as SitePaymentSettings);
        setSettingsTableReady(true);
      }
      showToast("Pengaturan pembayaran berhasil disimpan ke Supabase!");
    } catch {
      showToast("Terjadi kesalahan saat menyimpan pengaturan.", "error");
    } finally {
      setSavingSettings(false);
    }
  };

  const filteredInvitations = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return invitations.filter((item) => {
      if (statusFilter === "active" && !item.is_published) return false;
      if (statusFilter === "draft" && item.is_published) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.slug.toLowerCase().includes(q) ||
        item.theme.toLowerCase().includes(q)
      );
    });
  }, [invitations, searchQuery, statusFilter]);

  const filteredRsvps = useMemo(() => {
    const q = rsvpSlugFilter.toLowerCase().trim();
    if (!q) return rsvps;
    return rsvps.filter((r) =>
      r.invitation_slug.toLowerCase().includes(q)
    );
  }, [rsvps, rsvpSlugFilter]);

  const uniqueRsvpSlugs = useMemo(() => {
    return Array.from(new Set(rsvps.map((r) => r.invitation_slug))).sort();
  }, [rsvps]);

  const activeCount = invitations.filter((i) => i.is_published).length;
  const draftCount = invitations.length - activeCount;
  const estimatedRevenue = activeCount * (settings.price_amount || 50000);

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-[#FAF7F0] flex items-center justify-center p-6">
        <Loader2 className="w-7 h-7 animate-spin text-[#C29542]" />
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="min-h-screen bg-[#FAF7F0] flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-md rounded-3xl bg-white border border-[#C29542]/40 shadow-xl p-7 sm:p-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#1F1F1D] text-[#C29542] flex items-center justify-center">
                <Lock className="w-4 h-4" />
              </div>
              <div>
                <h1 className="font-serif text-xl font-bold text-[#1F1F1D]">
                  Admin {BRAND.name}
                </h1>
                <p className="text-[11px] text-stone-500">
                  Akses Khusus Pengelola
                </p>
              </div>
            </div>
            <Link
              href="/"
              className="text-xs text-stone-500 hover:text-[#1F1F1D] inline-flex items-center gap-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Beranda</span>
            </Link>
          </div>

          {!envPasswordReady && (
            <div className="mb-4 rounded-2xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-900 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
              <span>
                <code className="font-mono bg-amber-100 px-1 rounded">
                  ADMIN_PASSWORD
                </code>{" "}
                belum diset di <code className="font-mono">.env.local</code>.
              </span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                Password Admin
              </label>
              <input
                type="password"
                required
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="Masukkan password admin..."
                className="w-full px-4 py-3 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#C29542]/40"
              />
            </div>

            {authError && (
              <p className="text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2.5">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full py-3.5 px-5 rounded-xl bg-[#1F1F1D] hover:bg-[#343430] text-white text-sm font-bold flex items-center justify-center gap-2 transition disabled:opacity-60"
            >
              {loggingIn ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <ShieldCheck className="w-4 h-4 text-[#C29542]" />
              )}
              <span>Masuk Panel Admin</span>
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF7F0] text-[#1F1F1D]">
      {/* Toast Notifikasi */}
      {toast && (
        <div
          className={`fixed bottom-5 left-1/2 -translate-x-1/2 z-[80] px-5 py-3 rounded-full shadow-xl text-xs font-semibold flex items-center gap-2 max-w-[92vw] ${
            toast.type === "error"
              ? "bg-rose-700 text-white"
              : "bg-[#1F1F1D] text-[#FAF7F0] border border-[#C29542]/50"
          }`}
        >
          <Check className="w-4 h-4 text-[#C29542] shrink-0" />
          <span className="truncate">{toast.text}</span>
        </div>
      )}

      {/* Modal Konfirmasi Hapus Undangan */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-[75] bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setDeleteTarget(null)}
        >
          <div
            className="w-full max-w-sm rounded-3xl bg-white border border-stone-200 p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="w-10 h-10 rounded-2xl bg-rose-50 text-rose-700 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div>
              <h3 className="font-serif text-xl font-bold text-[#1F1F1D]">
                Hapus Undangan Permanen?
              </h3>
              <p className="mt-1.5 text-xs text-stone-600 leading-relaxed">
                Undangan <strong>{deleteTarget.title}</strong> (
                <code className="font-mono">/u/{deleteTarget.slug}</code>) beserta
                seluruh ucapan tamunya akan dihapus permanen.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="py-2.5 px-4 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 text-xs font-semibold text-stone-700"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={confirmDeleteInvitation}
                disabled={actionId === deleteTarget.id}
                className="py-2.5 px-4 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 disabled:opacity-50"
              >
                {actionId === deleteTarget.id ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Trash2 className="w-3.5 h-3.5" />
                )}
                <span>Ya, Hapus</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header Admin */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#E5DEC9] shadow-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src="/brand/logo-monogram.png"
              alt={BRAND.name}
              className="w-9 h-9 rounded-xl object-contain bg-[#FAF7F0] border border-[#E5DEC9] p-1 shrink-0"
            />
            <div className="min-w-0">
              <h1 className="font-serif text-base sm:text-xl font-bold text-[#1F1F1D] leading-tight truncate">
                Panel Admin {BRAND.name}
              </h1>
              <p className="text-[11px] text-stone-500 truncate">
                Operasional, Moderasi &amp; Pembayaran
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={refreshAll}
              disabled={loadingList || loadingRsvps || loadingSettings}
              className="px-3 py-2 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${
                  loadingList || loadingRsvps ? "animate-spin" : ""
                }`}
              />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="px-3 py-2 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-800 text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Keluar</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {apiError && (
          <div className="rounded-2xl border border-rose-300 bg-rose-50 p-4 text-xs text-rose-900 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-rose-700 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Error Database Supabase</p>
              <p className="mt-0.5">{apiError}</p>
            </div>
          </div>
        )}

        {!supabaseConfigured && (
          <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Supabase Belum Dikonfigurasi</p>
              <p className="mt-0.5 leading-relaxed">
                Isi{" "}
                <code className="bg-amber-100 px-1 rounded">
                  NEXT_PUBLIC_SUPABASE_URL
                </code>{" "}
                dan{" "}
                <code className="bg-amber-100 px-1 rounded">
                  NEXT_PUBLIC_SUPABASE_ANON_KEY
                </code>{" "}
                di <code className="bg-amber-100 px-1 rounded">.env.local</code>{" "}
                lalu jalankan{" "}
                <code className="bg-amber-100 px-1 rounded">
                  supabase/schema.sql
                </code>
                .
              </p>
              {envDiagnostics && (
                <p className="mt-2 font-mono text-[11px] bg-amber-100/80 px-2.5 py-1.5 rounded-lg inline-block">
                  Status Server: URL={envDiagnostics.hasUrl ? "OK" : "KOSONG"} |
                  ANON_KEY={envDiagnostics.hasAnonKey ? "OK" : "KOSONG"}
                </p>
              )}
            </div>
          </div>
        )}

        {/* 3 Kartu Ringkasan Statistik */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
          <div className="rounded-2xl bg-white border border-emerald-200 p-4 sm:p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-[11px] uppercase tracking-wider text-emerald-800 font-bold">
                Total Undangan Aktif
              </p>
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            </div>
            <p className="font-serif text-3xl font-bold text-emerald-900 mt-1.5">
              {activeCount}
            </p>
            <p className="text-[11px] text-stone-500 mt-0.5">
              Sudah terbit &amp; bebas banner preview
            </p>
          </div>

          <div className="rounded-2xl bg-white border border-amber-200 p-4 sm:p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-[11px] uppercase tracking-wider text-amber-800 font-bold">
                Draft / Menunggu Bayar
              </p>
              <Clock className="w-4 h-4 text-amber-600" />
            </div>
            <p className="font-serif text-3xl font-bold text-amber-900 mt-1.5">
              {draftCount}
            </p>
            <p className="text-[11px] text-stone-500 mt-0.5">
              Total tersimpan: {invitations.length} undangan
            </p>
          </div>

          <div className="rounded-2xl bg-[#1F1F1D] text-[#FAF7F0] border border-[#C29542]/50 p-4 sm:p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-[11px] uppercase tracking-wider text-[#E6C580] font-bold">
                Estimasi Omzet
              </p>
              <Banknote className="w-4 h-4 text-[#C29542]" />
            </div>
            <p className="font-serif text-3xl font-bold text-white mt-1.5">
              Rp {estimatedRevenue.toLocaleString("id-ID")}
            </p>
            <p className="text-[11px] text-stone-300 mt-0.5">
              {activeCount} aktif × Rp{" "}
              {(settings.price_amount || 50000).toLocaleString("id-ID")}
            </p>
          </div>
        </div>

        {/* 3 Tab Navigasi */}
        <div className="grid grid-cols-3 gap-1.5 sm:gap-2 p-1.5 rounded-2xl bg-white border border-[#E5DEC9] shadow-sm">
          {(
            [
              {
                id: "invitations",
                label: "Kelola Undangan",
                shortLabel: "Undangan",
                icon: LayoutList,
                count: invitations.length,
              },
              {
                id: "rsvps",
                label: "Moderasi Ucapan",
                shortLabel: "Ucapan",
                icon: MessageSquareHeart,
                count: rsvps.length,
              },
              {
                id: "settings",
                label: "Pengaturan Pembayaran",
                shortLabel: "Pembayaran",
                icon: Settings,
              },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`py-2.5 px-2 sm:px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition ${
                  active
                    ? "bg-[#1F1F1D] text-[#FAF7F0] shadow-sm"
                    : "text-stone-600 hover:bg-[#FAF7F0] hover:text-[#1F1F1D]"
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    active ? "text-[#C29542]" : "text-stone-500"
                  }`}
                />
                <span className="hidden sm:inline">{tab.label}</span>
                <span className="sm:hidden">{tab.shortLabel}</span>
                {"count" in tab && (
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                      active
                        ? "bg-[#C29542] text-[#1F1F1D]"
                        : "bg-stone-100 text-stone-600"
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* ===================================================================
            TAB 1: KELOLA UNDANGAN
        =================================================================== */}
        {activeTab === "invitations" && (
          <section className="space-y-4">
            {/* Search & Status Filter */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari nama mempelai, slug (/u/...), atau tema..."
                  className="w-full pl-10 pr-4 py-3 rounded-2xl bg-white border border-[#E5DEC9] text-sm focus:outline-none focus:ring-2 focus:ring-[#C29542]/40"
                />
              </div>

              <div className="inline-flex rounded-2xl bg-white border border-[#E5DEC9] p-1 shrink-0">
                {(
                  [
                    { id: "all", label: "Semua" },
                    { id: "active", label: "Aktif" },
                    { id: "draft", label: "Draft" },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setStatusFilter(f.id)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                      statusFilter === f.id
                        ? "bg-[#1F1F1D] text-white"
                        : "text-stone-600 hover:text-[#1F1F1D]"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Daftar Undangan */}
            <div className="space-y-3">
              {loadingList && invitations.length === 0 ? (
                <div className="rounded-2xl bg-white border border-[#E5DEC9] p-10 flex items-center justify-center text-stone-500 text-sm">
                  <Loader2 className="w-5 h-5 animate-spin mr-2 text-[#C29542]" />
                  <span>Memuat daftar undangan...</span>
                </div>
              ) : filteredInvitations.length === 0 ? (
                <div className="rounded-2xl bg-white border border-[#E5DEC9] p-10 text-center text-sm text-stone-500">
                  Belum ada undangan yang cocok dengan filter Anda.
                </div>
              ) : (
                filteredInvitations.map((row) => {
                  const busy = actionId === row.id;
                  const waCopied = copiedWaSlug === row.slug;
                  return (
                    <div
                      key={row.id}
                      className="rounded-2xl bg-white border border-[#E5DEC9] p-4 sm:p-5 flex flex-col gap-4 shadow-sm"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-serif text-lg sm:text-xl font-bold text-[#1F1F1D] truncate">
                              {row.title || row.slug}
                            </h3>
                            <span
                              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                                row.is_published
                                  ? "bg-emerald-100 text-emerald-900"
                                  : "bg-amber-100 text-amber-900"
                              }`}
                            >
                              {row.is_published ? (
                                <>
                                  <CheckCircle2 className="w-3 h-3" />
                                  <span>Aktif</span>
                                </>
                              ) : (
                                <>
                                  <Clock className="w-3 h-3" />
                                  <span>Draft</span>
                                </>
                              )}
                            </span>
                            <span className="px-2 py-0.5 rounded-full bg-[#FAF7F0] border border-[#E5DEC9] text-[10px] font-semibold text-stone-700 capitalize">
                              {row.theme}
                            </span>
                          </div>

                          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-stone-500">
                            <span className="font-mono text-[#1F1F1D] font-semibold">
                              /u/{row.slug}
                            </span>
                            <span>•</span>
                            <span>
                              Dibuat {formatRelativeDate(row.created_at)}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* 5 Tombol Aksi */}
                      <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-stone-100">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleTogglePublish(row)}
                          className={`py-2 px-3.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition disabled:opacity-50 ${
                            row.is_published
                              ? "bg-amber-100 hover:bg-amber-200 text-amber-950"
                              : "bg-[#1FAF5B] hover:bg-[#18944C] text-white"
                          }`}
                        >
                          {busy ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Power className="w-3.5 h-3.5" />
                          )}
                          <span>
                            {row.is_published ? "Nonaktifkan" : "Aktifkan"}
                          </span>
                        </button>

                        <Link
                          href={`/editor?edit=${encodeURIComponent(row.slug)}`}
                          className="py-2 px-3.5 rounded-xl border border-[#C29542]/50 bg-[#FAF7F0] hover:bg-[#F1EAD8] text-[#1F1F1D] text-xs font-semibold inline-flex items-center gap-1.5 transition"
                        >
                          <Edit3 className="w-3.5 h-3.5 text-[#C29542]" />
                          <span>Edit Data</span>
                        </Link>

                        <button
                          type="button"
                          onClick={() => handleCopyActiveWaMessage(row)}
                          className={`py-2 px-3.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition ${
                            waCopied
                              ? "bg-emerald-600 border-emerald-600 text-white"
                              : "border-stone-300 bg-white hover:bg-stone-50 text-stone-700"
                          }`}
                        >
                          {waCopied ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              <span>Tersalin!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5 text-emerald-700" />
                              <span>Salin Pesan WA Aktif</span>
                            </>
                          )}
                        </button>

                        <Link
                          href={`/u/${row.slug}`}
                          target="_blank"
                          className="py-2 px-3.5 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 text-xs font-semibold text-stone-700 inline-flex items-center gap-1.5 transition"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>Buka Link</span>
                        </Link>

                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => setDeleteTarget(row)}
                          title="Hapus Undangan"
                          className="ml-auto py-2 px-3 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold inline-flex items-center gap-1 transition disabled:opacity-50"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">Hapus</span>
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </section>
        )}

        {/* ===================================================================
            TAB 2: MODERASI UCAPAN
        =================================================================== */}
        {activeTab === "rsvps" && (
          <section className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={rsvpSlugFilter}
                  onChange={(e) => setRsvpSlugFilter(e.target.value)}
                  placeholder="Filter berdasarkan slug undangan (misal: andi-siti)..."
                  className="w-full pl-10 pr-4 py-3 rounded-2xl bg-white border border-[#E5DEC9] text-sm focus:outline-none focus:ring-2 focus:ring-[#C29542]/40"
                />
              </div>

              <select
                value={rsvpSlugFilter}
                onChange={(e) => setRsvpSlugFilter(e.target.value)}
                className="px-4 py-3 rounded-2xl bg-white border border-[#E5DEC9] text-xs sm:text-sm font-medium text-[#1F1F1D] focus:outline-none"
              >
                <option value="">Semua Undangan ({rsvps.length})</option>
                {uniqueRsvpSlugs.map((slug) => (
                  <option key={slug} value={slug}>
                    /u/{slug}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-3">
              {loadingRsvps && rsvps.length === 0 ? (
                <div className="rounded-2xl bg-white border border-[#E5DEC9] p-10 flex items-center justify-center text-stone-500 text-sm">
                  <Loader2 className="w-5 h-5 animate-spin mr-2 text-[#C29542]" />
                  <span>Memuat daftar ucapan tamu...</span>
                </div>
              ) : filteredRsvps.length === 0 ? (
                <div className="rounded-2xl bg-white border border-[#E5DEC9] p-10 text-center text-sm text-stone-500">
                  Belum ada ucapan tamu yang masuk di database.
                </div>
              ) : (
                filteredRsvps.map((rsvp) => (
                  <div
                    key={rsvp.id}
                    className="rounded-2xl bg-white border border-[#E5DEC9] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4 shadow-sm"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-serif text-lg font-bold text-[#1F1F1D]">
                          {rsvp.guest_name}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-[#FAF7F0] border border-[#E5DEC9] font-mono text-[10px] font-semibold text-stone-700">
                          /u/{rsvp.invitation_slug}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            rsvp.attendance === "hadir"
                              ? "bg-emerald-100 text-emerald-900"
                              : rsvp.attendance === "tidak_hadir"
                              ? "bg-rose-100 text-rose-800"
                              : "bg-amber-100 text-amber-900"
                          }`}
                        >
                          {rsvp.attendance === "hadir"
                            ? `Hadir (${rsvp.pax})`
                            : rsvp.attendance === "tidak_hadir"
                            ? "Berhalangan"
                            : "Ragu"}
                        </span>
                      </div>
                      <p className="mt-2 text-xs sm:text-sm text-stone-700 leading-relaxed">
                        &ldquo;{rsvp.message}&rdquo;
                      </p>
                      <p className="mt-1.5 text-[11px] text-stone-400">
                        {formatRelativeDate(rsvp.created_at)}
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={deletingRsvpId === rsvp.id}
                      onClick={() => handleDeleteRsvp(rsvp)}
                      className="py-2 px-3.5 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold inline-flex items-center justify-center gap-1.5 transition shrink-0 disabled:opacity-50"
                    >
                      {deletingRsvpId === rsvp.id ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="w-3.5 h-3.5" />
                      )}
                      <span>Hapus Ucapan</span>
                    </button>
                  </div>
                ))
              )}
            </div>
          </section>
        )}

        {/* ===================================================================
            TAB 3: PENGATURAN PEMBAYARAN (`site_settings`)
        =================================================================== */}
        {activeTab === "settings" && (
          <form onSubmit={handleSaveSettings} className="space-y-6">
            {!settingsTableReady && (
              <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950 flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">
                    Tabel <code className="font-mono">site_settings</code> Belum
                    Ditemukan di Supabase
                  </p>
                  <p className="mt-0.5 leading-relaxed">
                    Jalankan SQL dari file{" "}
                    <code className="bg-amber-100 px-1 rounded">
                      supabase/update-admin-payment.sql
                    </code>{" "}
                    di Supabase SQL Editor terlebih dahulu sebelum menyimpan
                    pengaturan pembayaran.
                  </p>
                </div>
              </div>
            )}

            {/* 1. Upload Gambar QRIS Otomatis + Live Preview Dinamis */}
            <div className="rounded-3xl bg-white border border-[#E5DEC9] p-5 sm:p-6 shadow-sm space-y-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-serif text-xl font-bold text-[#1F1F1D] flex items-center gap-2">
                    <QrCode className="w-5 h-5 text-[#C29542]" />
                    <span>Upload Gambar QRIS Merchant</span>
                  </h2>
                  <p className="text-xs text-stone-500 mt-1">
                    Upload foto/stiker QRIS statis Anda (PNG/JPG/WebP). Sistem
                    otomatis membaca string EMVCo dan membuat QRIS Dinamis sesuai
                    harga paket.
                  </p>
                </div>
                {isValidQrisString(settings.static_qris) && (
                  <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 text-[11px] font-bold inline-flex items-center gap-1 shrink-0">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>QRIS Aktif</span>
                  </span>
                )}
              </div>

              <div className="grid md:grid-cols-12 gap-5 items-center">
                {/* Area Upload */}
                <div className="md:col-span-7 space-y-3">
                  <label className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#C29542]/60 bg-[#FAF7F0] hover:bg-[#F5EFE1] p-6 text-center cursor-pointer transition">
                    {decodingQris ? (
                      <>
                        <Loader2 className="w-7 h-7 animate-spin text-[#C29542] mb-2" />
                        <span className="text-xs font-bold text-[#1F1F1D]">
                          Membaca QR Code dari gambar...
                        </span>
                      </>
                    ) : (
                      <>
                        <ImagePlus className="w-7 h-7 text-[#C29542] mb-2" />
                        <span className="text-xs sm:text-sm font-bold text-[#1F1F1D]">
                          Pilih / Upload Gambar QRIS (PNG, JPG, WebP)
                        </span>
                        <span className="text-[11px] text-stone-500 mt-1">
                          Mendukung screenshot aplikasi maupun foto stiker QRIS
                        </span>
                      </>
                    )}
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/*"
                      className="hidden"
                      onChange={handleUploadQrisImage}
                    />
                  </label>

                  {qrisDetectMsg && (
                    <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs font-bold text-emerald-900 flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                      <span>{qrisDetectMsg}</span>
                    </div>
                  )}

                  {qrisDetectError && (
                    <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-semibold text-rose-800 flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 text-rose-700 shrink-0" />
                      <span>{qrisDetectError}</span>
                    </div>
                  )}

                  {/* Input Teks Lipat (Opsional Cadangan Manual) */}
                  <div className="rounded-2xl border border-stone-200 bg-stone-50">
                    <button
                      type="button"
                      onClick={() => setManualQrisOpen((v) => !v)}
                      className="w-full px-4 py-2.5 text-left text-xs font-semibold text-stone-700 flex items-center justify-between"
                    >
                      <span>Input / Lihat String QRIS Manual (Opsional)</span>
                      <ChevronDown
                        className={`w-4 h-4 transition-transform ${
                          manualQrisOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    {manualQrisOpen && (
                      <div className="px-4 pb-3">
                        <textarea
                          rows={3}
                          value={settings.static_qris}
                          onChange={(e) =>
                            setSettings((prev) => ({
                              ...prev,
                              static_qris: e.target.value,
                            }))
                          }
                          placeholder="000201010211..."
                          className="w-full rounded-xl border border-stone-300 bg-white p-2.5 font-mono text-[11px] focus:outline-none focus:ring-2 focus:ring-[#C29542]/40"
                        />
                      </div>
                    )}
                  </div>
                </div>

                {/* Live Preview QRIS Dinamis */}
                <div className="md:col-span-5 flex flex-col items-center justify-center rounded-2xl border border-[#E5DEC9] bg-[#FAF7F0] p-5 text-center">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-[#8F6B27] font-bold mb-2">
                    Preview QRIS Dinamis
                  </p>
                  {previewQrisDataUrl ? (
                    <>
                      <img
                        src={previewQrisDataUrl}
                        alt="Preview QRIS Dinamis"
                        className="w-44 h-44 object-contain rounded-2xl bg-white p-2 border border-stone-200 shadow-sm"
                      />
                      <p className="mt-2.5 text-xs font-bold text-[#1F1F1D]">
                        Nominal: Rp{" "}
                        {settings.price_amount.toLocaleString("id-ID")}
                      </p>
                      <p className="text-[10px] text-stone-500 mt-0.5">
                        Silakan tes scan langsung dari layar HP Anda
                      </p>
                    </>
                  ) : (
                    <div className="w-44 h-44 rounded-2xl bg-white border border-dashed border-stone-300 flex flex-col items-center justify-center p-4 text-stone-400">
                      <QrCode className="w-8 h-8 mb-1.5 opacity-40" />
                      <span className="text-[11px]">
                        Upload gambar QRIS untuk melihat preview dinamis
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* 2. Pengaturan Harga & WhatsApp Admin */}
            <div className="rounded-3xl bg-white border border-[#E5DEC9] p-5 sm:p-6 shadow-sm space-y-4">
              <h2 className="font-serif text-xl font-bold text-[#1F1F1D]">
                Harga Paket &amp; Kontak Konfirmasi
              </h2>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                    Harga Paket All-In (Rupiah)
                  </label>
                  <input
                    type="number"
                    min={1000}
                    step={500}
                    required
                    value={settings.price_amount}
                    onChange={(e) =>
                      setSettings((prev) => ({
                        ...prev,
                        price_amount: Number(e.target.value) || 0,
                      }))
                    }
                    className="w-full px-4 py-2.5 rounded-xl border border-stone-300 text-sm font-bold text-[#1F1F1D] focus:outline-none focus:ring-2 focus:ring-[#C29542]/40"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                    Nomor WhatsApp Admin (Format 628...)
                  </label>
                  <input
                    type="text"
                    required
                    value={settings.admin_whatsapp}
                    onChange={(e) =>
                      setSettings((prev) => ({
                        ...prev,
                        admin_whatsapp: e.target.value,
                      }))
                    }
                    placeholder="62882006744363"
                    className="w-full px-4 py-2.5 rounded-xl border border-stone-300 font-mono text-sm text-[#1F1F1D] focus:outline-none focus:ring-2 focus:ring-[#C29542]/40"
                  />
                </div>
              </div>
            </div>

            {/* 3. Kelola Daftar Rekening Bank & E-Wallet */}
            <div className="rounded-3xl bg-white border border-[#E5DEC9] p-5 sm:p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="font-serif text-xl font-bold text-[#1F1F1D] flex items-center gap-2">
                    <Building2 className="w-5 h-5 text-[#C29542]" />
                    <span>Daftar Rekening Bank &amp; E-Wallet</span>
                  </h2>
                  <p className="text-xs text-stone-500 mt-0.5">
                    Tampil pada tab Transfer Bank di Modal Pembayaran klien.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleAddBankAccount}
                  className="px-3.5 py-2 rounded-xl bg-[#FAF7F0] hover:bg-[#F0E9D8] border border-[#C29542]/50 text-xs font-bold text-[#1F1F1D] inline-flex items-center gap-1.5 shrink-0"
                >
                  <Plus className="w-3.5 h-3.5 text-[#C29542]" />
                  <span>Tambah Rekening</span>
                </button>
              </div>

              {settings.bank_accounts.length === 0 ? (
                <p className="py-6 text-center text-xs text-stone-500 border border-dashed border-stone-200 rounded-2xl">
                  Belum ada rekening. Klik &ldquo;Tambah Rekening&rdquo; di atas.
                </p>
              ) : (
                <div className="space-y-3">
                  {settings.bank_accounts.map((acc) => (
                    <div
                      key={acc.id}
                      className="rounded-2xl border border-[#E5DEC9] bg-[#FAF7F0]/60 p-4 grid sm:grid-cols-12 gap-3 items-end"
                    >
                      <div className="sm:col-span-3">
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-stone-500 mb-1">
                          Bank / E-Wallet
                        </label>
                        <input
                          type="text"
                          value={acc.bank_name}
                          onChange={(e) =>
                            handleUpdateBankAccount(acc.id, {
                              bank_name: e.target.value,
                            })
                          }
                          placeholder="Bank BCA / DANA"
                          className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-xs font-semibold focus:outline-none"
                        />
                      </div>
                      <div className="sm:col-span-4">
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-stone-500 mb-1">
                          Nomor Rekening / HP
                        </label>
                        <input
                          type="text"
                          value={acc.account_number}
                          onChange={(e) =>
                            handleUpdateBankAccount(acc.id, {
                              account_number: e.target.value,
                            })
                          }
                          placeholder="7140982311"
                          className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white font-mono text-xs font-bold focus:outline-none"
                        />
                      </div>
                      <div className="sm:col-span-4">
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-stone-500 mb-1">
                          Atas Nama
                        </label>
                        <input
                          type="text"
                          value={acc.account_holder}
                          onChange={(e) =>
                            handleUpdateBankAccount(acc.id, {
                              account_holder: e.target.value,
                            })
                          }
                          placeholder="Admin Hatura Digital"
                          className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-xs focus:outline-none"
                        />
                      </div>
                      <div className="sm:col-span-1 flex justify-end">
                        <button
                          type="button"
                          onClick={() => handleDeleteBankAccount(acc.id)}
                          title="Hapus Rekening"
                          className="p-2 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Tombol Simpan Pengaturan */}
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={savingSettings}
                className="w-full sm:w-auto px-7 py-3.5 rounded-2xl bg-[#1F1F1D] hover:bg-[#C29542] text-white text-sm font-bold inline-flex items-center justify-center gap-2 shadow-lg transition disabled:opacity-60"
              >
                {savingSettings ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Save className="w-4 h-4 text-[#C29542]" />
                )}
                <span>Simpan Pengaturan</span>
              </button>
            </div>
          </form>
        )}
      </main>
    </div>
  );
}
