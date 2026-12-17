"use client";

import React, { useEffect, useMemo, useState } from "react";
import QRCode from "qrcode";
import {
  ADMIN_WHATSAPP,
  BANK_ACCOUNTS,
  PRICE_AMOUNT,
  STATIC_QRIS_STRING,
  generateDynamicQris,
  isPlaceholderQris,
} from "@/lib/payment-config";
import { BRAND } from "@/lib/brand";
import {
  AlertTriangle,
  Building2,
  Check,
  Copy,
  Download,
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
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [originUrl, setOriginUrl] = useState<string>(BRAND.domain);

  useEffect(() => {
    if (typeof window !== "undefined" && window.location.origin) {
      setOriginUrl(window.location.origin);
    }
  }, []);

  const dynamicQrisString = useMemo(
    () => generateDynamicQris(STATIC_QRIS_STRING, PRICE_AMOUNT),
    []
  );

  const isPlaceholder = useMemo(
    () => isPlaceholderQris(STATIC_QRIS_STRING),
    []
  );

  useEffect(() => {
    if (!open || !dynamicQrisString) return;
    let mounted = true;
    QRCode.toDataURL(dynamicQrisString, {
      width: 600,
      margin: 2,
      color: {
        dark: "#1A2E26",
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

  const formattedPrice = `Rp ${PRICE_AMOUNT.toLocaleString("id-ID")}`;
  const invitationUrl = `${originUrl}/u/${slug}`;

  const waMessage = `Assalamu'alaikum / Halo Admin ${BRAND.name}, saya sudah melakukan pembayaran untuk aktivasi undangan berikut:

• Acara / Mempelai: *${eventTitle}*
${themeName ? `• Tema: ${themeName}\n` : ""}• Link Undangan: ${invitationUrl}
• Paket: *Paket All-In Rp 50.000*

Mohon bantu aktivasi undangan kami agar segera bisa disebar ke tamu. Terima kasih!`;

  const waConfirmHref = `https://wa.me/${ADMIN_WHATSAPP}?text=${encodeURIComponent(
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
    link.download = `qris-${BRAND.name.toLowerCase()}-${slug || "undangan"}-50rb.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div
      className="fixed inset-0 z-[70] bg-black/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg rounded-3xl bg-white text-stone-800 shadow-2xl border border-stone-200 overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Modal */}
        <div className="bg-[#1E352B] text-white px-6 py-5 flex items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.2em] text-[#EAD092] font-semibold">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Aktivasi Undangan {BRAND.name}</span>
            </span>
            <h3 className="font-serif text-2xl font-bold mt-1">
              Paket All-In — {formattedPrice}
            </h3>
            <p className="text-xs text-emerald-100/80 mt-0.5 truncate max-w-xs sm:max-w-sm">
              {eventTitle} • <span className="font-mono">/u/{slug}</span>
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
        <div className="p-2 bg-stone-100 border-b border-stone-200 grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => setActiveTab("qris")}
            className={`py-2.5 px-3 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 transition ${
              activeTab === "qris"
                ? "bg-white text-[#1E352B] shadow-sm"
                : "text-stone-600 hover:text-stone-900"
            }`}
          >
            <QrCode className="w-4 h-4" />
            <span>QRIS (Otomatis Rp 50.000)</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("bank")}
            className={`py-2.5 px-3 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 transition ${
              activeTab === "bank"
                ? "bg-white text-[#1E352B] shadow-sm"
                : "text-stone-600 hover:text-stone-900"
            }`}
          >
            <Building2 className="w-4 h-4" />
            <span>Transfer Bank &amp; E-Wallet</span>
          </button>
        </div>

        {/* Isi Modal */}
        <div className="p-5 sm:p-6 max-h-[65vh] overflow-y-auto custom-scrollbar">
          {activeTab === "qris" ? (
            <div className="flex flex-col items-center text-center">
              {isPlaceholder && (
                <div className="w-full mb-4 rounded-2xl border border-amber-300 bg-amber-50 p-3.5 text-left flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                  <p className="text-[11px] text-amber-900 leading-relaxed">
                    <strong>Catatan Admin:</strong>{" "}
                    <code className="bg-amber-100 px-1 rounded">
                      STATIC_QRIS_STRING
                    </code>{" "}
                    di{" "}
                    <code className="bg-amber-100 px-1 rounded">
                      src/lib/payment-config.ts
                    </code>{" "}
                    masih menggunakan contoh placeholder. Ganti dengan string
                    QRIS merchant asli Anda sebelum menerima pembayaran.
                  </p>
                </div>
              )}

              <div className="rounded-3xl border border-stone-200 bg-[#FAF8F5] p-4 shadow-inner">
                {qrDataUrl ? (
                  <img
                    src={qrDataUrl}
                    alt="QRIS Pembayaran Hatura Rp 50.000"
                    className="w-56 h-56 sm:w-60 sm:h-60 object-contain rounded-2xl bg-white p-2 border border-stone-200"
                  />
                ) : (
                  <div className="w-56 h-56 flex items-center justify-center text-xs text-stone-400">
                    Membuat QRIS...
                  </div>
                )}
              </div>

              <p className="mt-3 text-xs font-bold text-stone-800">
                Nominal Otomatis: {formattedPrice}
              </p>
              <p className="mt-1 text-[11px] text-stone-500 max-w-xs leading-relaxed">
                Scan langsung menggunakan GoPay, OVO, DANA, ShopeePay, atau
                M-Banking apa saja, atau download gambarnya lalu upload di
                aplikasi pembayaran Anda.
              </p>

              <button
                type="button"
                onClick={handleDownloadQris}
                disabled={!qrDataUrl}
                className="mt-4 w-full sm:w-auto px-5 py-2.5 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 text-stone-800 text-xs font-bold inline-flex items-center justify-center gap-2 transition disabled:opacity-50"
              >
                <Download className="w-4 h-4 text-[#243B31]" />
                <span>Download Gambar QRIS</span>
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="rounded-2xl bg-emerald-50/70 border border-emerald-200 px-4 py-3 text-xs text-emerald-950 flex items-center justify-between">
                <span>Total Transfer:</span>
                <strong className="text-sm font-bold text-emerald-900">
                  {formattedPrice}
                </strong>
              </div>

              {BANK_ACCOUNTS.map((acc) => {
                const isCopied = copiedId === acc.id;
                return (
                  <div
                    key={acc.id}
                    className="rounded-2xl border border-stone-200 bg-[#FAF8F5] p-4 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-900/10 text-emerald-900">
                        {acc.bankName}
                      </span>
                      <p className="mt-1.5 font-mono text-base sm:text-lg font-bold text-stone-900 tracking-wide">
                        {acc.accountNumber}
                      </p>
                      <p className="text-[11px] text-stone-500">
                        a.n. {acc.accountHolder}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleCopy(acc.id, acc.accountNumber)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition shrink-0 ${
                        isCopied
                          ? "bg-emerald-600 text-white"
                          : "bg-white border border-stone-300 text-stone-800 hover:bg-stone-100"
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
              })}
            </div>
          )}
        </div>

        {/* Footer CTA Konfirmasi WA */}
        <div className="p-5 bg-stone-50 border-t border-stone-200">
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
