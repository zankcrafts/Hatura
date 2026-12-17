"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { BRAND } from "@/lib/brand";
import { formatRelativeDate } from "@/lib/dateUtils";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  ExternalLink,
  Heart,
  Loader2,
  Lock,
  LogOut,
  Power,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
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

export default function AdminPanelPage() {
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [envPasswordReady, setEnvPasswordReady] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);

  const [passwordInput, setPasswordInput] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);
  const [authError, setAuthError] = useState("");

  const [supabaseConfigured, setSupabaseConfigured] = useState(true);
  const [envDiagnostics, setEnvDiagnostics] = useState<{
    hasUrl: boolean;
    hasAnonKey: boolean;
    urlIsPlaceholder: boolean;
    keyIsPlaceholder: boolean;
  } | null>(null);
  const [apiError, setApiError] = useState("");
  const [invitations, setInvitations] = useState<AdminInvitationRow[]>([]);
  const [loadingList, setLoadingList] = useState(false);
  const [actionId, setActionId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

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

  useEffect(() => {
    fetch("/api/admin/auth", { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        setEnvPasswordReady(Boolean(data.configured));
        setAuthenticated(Boolean(data.authenticated));
        if (data.authenticated) {
          fetchInvitations();
        }
      })
      .finally(() => setCheckingAuth(false));
  }, [fetchInvitations]);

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
      fetchInvitations();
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
      }
    } finally {
      setActionId(null);
    }
  };

  const handleDelete = async (row: AdminInvitationRow) => {
    const ok = window.confirm(
      `Yakin hapus undangan "${row.title}" (/u/${row.slug}) secara permanen?`
    );
    if (!ok) return;
    setActionId(row.id);
    try {
      const res = await fetch("/api/admin/invitations", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: row.id, slug: row.slug }),
      });
      if (res.ok) {
        setInvitations((prev) => prev.filter((item) => item.id !== row.id));
      }
    } finally {
      setActionId(null);
    }
  };

  const filtered = invitations.filter((item) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      item.title.toLowerCase().includes(q) ||
      item.slug.toLowerCase().includes(q) ||
      item.theme.toLowerCase().includes(q)
    );
  });

  const activeCount = invitations.filter((i) => i.is_published).length;
  const draftCount = invitations.length - activeCount;

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center p-6">
        <Loader2 className="w-7 h-7 animate-spin text-[#243B31]" />
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-md rounded-3xl bg-white border border-stone-200 shadow-xl p-7 sm:p-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#243B31] text-[#EAD092] flex items-center justify-center">
                <Lock className="w-4 h-4" />
              </div>
              <div>
                <h1 className="font-serif text-xl font-bold text-stone-900">
                  Admin {BRAND.name}
                </h1>
                <p className="text-[11px] text-stone-500">
                  Akses Khusus Pengelola
                </p>
              </div>
            </div>
            <Link
              href="/"
              className="text-xs text-stone-500 hover:text-stone-900 inline-flex items-center gap-1"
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
                className="w-full px-4 py-3 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-800/25"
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
              className="w-full py-3.5 px-5 rounded-xl bg-[#243B31] hover:bg-[#192B23] text-white text-sm font-bold flex items-center justify-center gap-2 transition disabled:opacity-60"
            >
              {loggingIn ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <ShieldCheck className="w-4 h-4 text-[#EAD092]" />
              )}
              <span>Masuk Panel Admin</span>
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F3EF] text-stone-800">
      {/* Header Admin */}
      <header className="sticky top-0 z-30 bg-white border-b border-stone-200 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#243B31] text-[#EAD092] flex items-center justify-center">
              <Heart className="w-4 h-4 fill-current" />
            </div>
            <div>
              <h1 className="font-serif text-lg sm:text-xl font-bold text-stone-900 leading-tight">
                Panel Admin {BRAND.name}
              </h1>
              <p className="text-[11px] text-stone-500">
                Aktivasi &amp; Kelola Undangan Klien
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={fetchInvitations}
              disabled={loadingList}
              className="px-3 py-2 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${loadingList ? "animate-spin" : ""}`}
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
                Isi <code className="bg-amber-100 px-1 rounded">NEXT_PUBLIC_SUPABASE_URL</code> dan{" "}
                <code className="bg-amber-100 px-1 rounded">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> di{" "}
                <code className="bg-amber-100 px-1 rounded">.env.local</code> (atau Environment Variables Vercel + Redeploy) lalu jalankan{" "}
                <code className="bg-amber-100 px-1 rounded">supabase/schema.sql</code>.
              </p>
              {envDiagnostics && (
                <p className="mt-2 font-mono text-[11px] bg-amber-100/80 px-2.5 py-1.5 rounded-lg inline-block">
                  Status Server: URL={envDiagnostics.hasUrl ? "OK" : "KOSONG"} | ANON_KEY={envDiagnostics.hasAnonKey ? "OK" : "KOSONG"}
                  {envDiagnostics.urlIsPlaceholder ? " (URL masih placeholder)" : ""}
                  {envDiagnostics.keyIsPlaceholder ? " (KEY masih placeholder)" : ""}
                </p>
              )}
            </div>
          </div>
        )}

        {/* Ringkasan Statistik */}
        <div className="grid grid-cols-3 gap-3 sm:gap-4">
          <div className="rounded-2xl bg-white border border-stone-200 p-4">
            <p className="text-[11px] uppercase tracking-wider text-stone-500 font-semibold">
              Total Undangan
            </p>
            <p className="font-serif text-3xl font-bold text-stone-900 mt-1">
              {invitations.length}
            </p>
          </div>
          <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4">
            <p className="text-[11px] uppercase tracking-wider text-emerald-800 font-semibold">
              Aktif (Published)
            </p>
            <p className="font-serif text-3xl font-bold text-emerald-900 mt-1">
              {activeCount}
            </p>
          </div>
          <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4">
            <p className="text-[11px] uppercase tracking-wider text-amber-800 font-semibold">
              Draft / Preview
            </p>
            <p className="font-serif text-3xl font-bold text-amber-900 mt-1">
              {draftCount}
            </p>
          </div>
        </div>

        {/* Pencarian */}
        <div className="relative">
          <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari judul, slug (/u/...), atau tema..."
            className="w-full pl-10 pr-4 py-3 rounded-2xl bg-white border border-stone-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-800/20"
          />
        </div>

        {/* Daftar Undangan Responsif (Card di Mobile, Rapi di Desktop) */}
        {loadingList && invitations.length === 0 ? (
          <div className="rounded-3xl bg-white border border-stone-200 p-12 text-center">
            <Loader2 className="w-7 h-7 animate-spin text-[#243B31] mx-auto mb-2" />
            <p className="text-xs text-stone-500">Memuat daftar undangan...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-3xl bg-white border border-stone-200 p-10 text-center text-xs text-stone-500">
            Belum ada undangan tersimpan di database Supabase.
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((row) => {
              const busy = actionId === row.id;
              return (
                <div
                  key={row.id}
                  className="rounded-2xl bg-white border border-stone-200 p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-serif text-xl font-bold text-stone-900 truncate">
                        {row.title}
                      </h2>
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          row.is_published
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-amber-100 text-amber-800"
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
                    </div>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-stone-500">
                      <span className="font-mono font-semibold text-stone-700">
                        /u/{row.slug}
                      </span>
                      <span>•</span>
                      <span className="capitalize">{row.category}</span>
                      <span>•</span>
                      <span className="capitalize">Tema: {row.theme}</span>
                      <span>•</span>
                      <span>Dibuat {formatRelativeDate(row.created_at)}</span>
                    </div>
                  </div>

                  {/* Tombol Aksi */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <a
                      href={`/u/${row.slug}`}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3.5 py-2 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 text-stone-800 text-xs font-semibold inline-flex items-center gap-1.5 transition"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Buka Link</span>
                    </a>

                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleTogglePublish(row)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition disabled:opacity-50 ${
                        row.is_published
                          ? "bg-amber-100 hover:bg-amber-200 text-amber-950"
                          : "bg-[#243B31] hover:bg-[#192B23] text-white"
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

                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleDelete(row)}
                      className="p-2 rounded-xl border border-rose-200 text-rose-700 hover:bg-rose-50 transition disabled:opacity-50"
                      title="Hapus Undangan"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
