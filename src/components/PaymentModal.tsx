"use client";

import React, { useEffect, useMemo, useState } from "react";
import QRCode from "qrcode";
import { generateDynamicQris, isValidQrisString } from "@/lib/qris";
import {
  DEFAULT_SITE_SETTINGS,
  SitePaymentSettings,
  fetchSiteSettings,
} from "@/lib/siteSettings";
import { BRAND } from "@/lib/brand";
import {
  Building2,
  Check,
  Copy,
  Download,
  Info,
  Loader2,
  MessageCircle,
  QrCode,
  ShieldCheck,
  X,
} from "lucide-react";

interface PaymentModalProps {
  open: boolean;
  onClose: () => void;
  slug: string;
  eventTitle: string;
  themeName?: string;
}

export default function PaymentModal({
  open,
  onClose,
  slug,
  eventTitle,
  themeName,
}: PaymentModalProps) {
  const [activeTab, setActiveTab] = useState<"qris" | "bank">("qris");
  const [settings, setSettings] = useState<SitePaymentSettings>(
    DEFAULT_SITE_SETTINGS
  );
  const [loadingSettings, setLoadingSettings] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    let mounted = true;
    setLoadingSettings(true);
    fetchSiteSettings()
      .then(({ settings: loaded }) => {
        if (mounted) {
          setSettings(loaded);
          // Jika QRIS belum diisi di admin tetapi rekening bank ada, tetap tampilkan tab QRIS dengan info rapi
        }
      })
      .finally(() => {
        if (mounted) setLoadingSettings(false);
      });

    return () => {
      mounted = false;
    };
  }, [open]);

  const qrisReady = useMemo(
    () => isValidQrisString(settings.static_qris),
    [settings.static_qris]
  );

  const dynamicQrisString = useMemo(() => {
    if (!qrisReady) return "";
    return generateDynamicQris(settings.static_qris, settings.price_amount);
  }, [qrisReady, settings.static_qris, settings.price_amount]);

  useEffect(() => {
    if (!open || !dynamicQrisString) {
      setQrDataUrl("");
      return;
    }
    let mounted = true;
    QRCode.toDataURL(dynamicQrisString, {
      width: 600,
      margin: 2,
      color: {
        dark: "#1F1F1D",
        light: "#FFFFFF",
      },
    })
      .then((url) => {
        if (mounted) setQrDataUrl(url);
      })
      .catch(() => {
        if (mounted) setQrDataUrl("");
      });
    return () => {
      mounted = false;
    };
  }, [open, dynamicQrisString]);

  if (!open) return null;

  const formattedPrice = `Rp ${settings.price_amount.toLocaleString("id-ID")}`;
  const invitationUrl = `${BRAND.domain}/u/${slug}`;
  const waTarget = settings.admin_whatsapp || BRAND.whatsappAdmin;

  const waMessage = `Assalamu'alaikum / Halo Admin ${BRAND.name}, saya sudah melakukan pembayaran untuk aktivasi undangan berikut:

• Mempelai / Acara: *${eventTitle}*
${themeName ? `• Tema: ${themeName}\n` : ""}• Link Undangan: ${invitationUrl}
• Paket: *Paket All-In ${formattedPrice}*

Mohon bantu aktivasi undangan kami agar segera bisa disebar ke tamu. Terima kasih!`;

  const waConfirmHref = `https://wa.me/${waTarget}?text=${encodeURIComponent(
    waMessage
  )}`;

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCopiedId(id);
    window.setTimeout(() => {
      setCopiedId((curr) => (curr === id ? null : curr));
    }, 2200);
  };

  const handleDownloadQris = () => {
    if (!qrDataUrl) return;
    const link = document.createElement("a");
    link.href = qrDataUrl;
    link.download = `qris-${BRAND.name.toLowerCase()}-${slug || "undangan"}-${settings.price_amount}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div
      className="fixed inset-0 z-[70] bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg rounded-3xl bg-[#FAF7F0] text-[#1F1F1D] shadow-2xl border border-[#C29542]/45 overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Modal (Palet Resmi Hatura: Arang + Emas + Ivory) */}
        <div className="bg-[#1F1F1D] text-[#FAF7F0] px-6 py-5 flex items-start justify-between gap-3 border-b border-[#C29542]/40">
          <div className="min-w-0">
            <span className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.2em] text-[#E6C580] font-semibold">
              <ShieldCheck className="w-3.5 h-3.5 text-[#C29542]" />
              <span>Aktivasi Undangan Pernikahan {BRAND.name}</span>
            </span>
            <h3 className="font-serif text-2xl font-bold mt-1 text-white">
              Paket All-In {formattedPrice}
            </h3>
            <p className="text-xs text-stone-300 mt-0.5 truncate">
              {eventTitle}
            </p>
            <p className="text-[11px] font-mono text-[#E6C580] mt-0.5 truncate">
              {invitationUrl}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Modal Pembayaran"
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="p-2 bg-[#F1ECE0] border-b border-[#E5DEC9] grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => setActiveTab("qris")}
            className={`py-2.5 px-3 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 transition ${
              activeTab === "qris"
                ? "bg-[#1F1F1D] text-[#FAF7F0] shadow-sm"
                : "text-stone-600 hover:text-[#1F1F1D]"
            }`}
          >
            <QrCode className="w-4 h-4 text-[#C29542]" />
            <span>QRIS (Nominal Otomatis)</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("bank")}
            className={`py-2.5 px-3 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 transition ${
              activeTab === "bank"
                ? "bg-[#1F1F1D] text-[#FAF7F0] shadow-sm"
                : "text-stone-600 hover:text-[#1F1F1D]"
            }`}
          >
            <Building2 className="w-4 h-4 text-[#C29542]" />
            <span>Transfer Bank &amp; E-Wallet</span>
          </button>
        </div>

        {/* Isi Modal */}
        <div className="p-5 sm:p-6 max-h-[62vh] overflow-y-auto custom-scrollbar bg-[#FAF7F0]">
          {loadingSettings ? (
            <div className="py-12 flex flex-col items-center justify-center text-stone-500">
              <Loader2 className="w-6 h-6 animate-spin text-[#C29542] mb-2" />
              <p className="text-xs">Memuat metode pembayaran...</p>
            </div>
          ) : activeTab === "qris" ? (
            <div className="flex flex-col items-center text-center">
              {!qrisReady ? (
                <div className="w-full rounded-2xl border border-[#C29542]/45 bg-white p-6 text-center space-y-3 shadow-sm">
                  <div className="w-11 h-11 rounded-2xl bg-[#FAF7F0] border border-[#C29542]/35 text-[#C29542] mx-auto flex items-center justify-center">
                    <Info className="w-5 h-5" />
                  </div>
                  <h4 className="font-serif text-lg font-bold text-[#1F1F1D]">
                    QRIS Sedang Disiapkan Admin
                  </h4>
                  <p className="text-xs text-stone-600 leading-relaxed max-w-sm mx-auto">
                    Untuk saat ini, silakan lakukan pembayaran{" "}
                    <strong>{formattedPrice}</strong> melalui tab{" "}
                    <strong>Transfer Bank &amp; E-Wallet</strong> di sebelah.
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab("bank")}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#C29542] hover:bg-[#A87E32] text-white text-xs font-bold transition"
                  >
                    <Building2 className="w-3.5 h-3.5" />
                    <span>Buka Transfer Bank &amp; E-Wallet</span>
                  </button>
                </div>
              ) : (
                <>
                  <div className="rounded-3xl border border-[#C29542]/40 bg-white p-4 shadow-sm">
                    {qrDataUrl ? (
                      <img
                        src={qrDataUrl}
                        alt={`QRIS Pembayaran ${BRAND.name} ${formattedPrice}`}
                        className="w-56 h-56 sm:w-60 sm:h-60 object-contain rounded-2xl bg-white p-2 border border-stone-100"
                      />
                    ) : (
                      <div className="w-56 h-56 flex items-center justify-center text-xs text-stone-400">
                        Membuat gambar QRIS...
                      </div>
                    )}
                  </div>

                  <p className="mt-3 text-xs font-bold text-[#1F1F1D]">
                    Nominal Otomatis: {formattedPrice}
                  </p>
                  <p className="mt-1 text-[11px] text-stone-600 max-w-xs leading-relaxed">
                    Scan langsung menggunakan GoPay, OVO, DANA, ShopeePay, atau
                    M-Banking apa saja, atau download gambarnya lalu upload di
                    aplikasi pembayaran Anda.
                  </p>

                  <button
                    type="button"
                    onClick={handleDownloadQris}
                    disabled={!qrDataUrl}
                    className="mt-4 w-full sm:w-auto px-5 py-2.5 rounded-xl border border-[#1F1F1D]/20 bg-white hover:bg-stone-50 text-[#1F1F1D] text-xs font-bold inline-flex items-center justify-center gap-2 transition disabled:opacity-50"
                  >
                    <Download className="w-4 h-4 text-[#C29542]" />
                    <span>Download Gambar QRIS</span>
                  </button>
                </>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              <div className="rounded-2xl bg-white border border-[#C29542]/35 px-4 py-3 text-xs text-[#1F1F1D] flex items-center justify-between">
                <span className="text-stone-600">Total Transfer:</span>
                <strong className="text-sm font-bold text-[#1F1F1D]">
                  {formattedPrice}
                </strong>
              </div>

              {settings.bank_accounts.length === 0 ? (
                <p className="py-8 text-center text-xs text-stone-500">
                  Belum ada rekening yang ditambahkan. Silakan konfirmasi via
                  WhatsApp di bawah.
                </p>
              ) : (
                settings.bank_accounts.map((acc) => {
                  const isCopied = copiedId === acc.id;
                  return (
                    <div
                      key={acc.id}
                      className="rounded-2xl border border-[#E5DEC9] bg-white p-4 flex items-center justify-between gap-3 shadow-sm"
                    >
                      <div className="min-w-0">
                        <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#FAF7F0] border border-[#C29542]/40 text-[#8F6B27]">
                          {acc.bank_name}
                        </span>
                        <p className="mt-1.5 font-mono text-base sm:text-lg font-bold text-[#1F1F1D] tracking-wide">
                          {acc.account_number}
                        </p>
                        <p className="text-[11px] text-stone-500">
                          a.n. {acc.account_holder}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleCopy(acc.id, acc.account_number)}
                        className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition shrink-0 ${
                          isCopied
                            ? "bg-emerald-600 text-white"
                            : "bg-[#1F1F1D] hover:bg-[#C29542] text-white"
                        }`}
                      >
                        {isCopied ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>Tersalin!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Salin</span>
                          </>
                        )}
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>

        {/* Footer CTA Konfirmasi WA */}
        <div className="p-5 bg-white border-t border-[#E5DEC9]">
          <a
            href={waConfirmHref}
            target="_blank"
            rel="noreferrer"
            className="w-full py-3.5 px-5 rounded-xl bg-[#1FAF5B] hover:bg-[#19994E] text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 shadow-lg transition"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Saya Sudah Bayar (Konfirmasi via WA)</span>
          </a>
        </div>
      </div>
    </div>
  );
}
