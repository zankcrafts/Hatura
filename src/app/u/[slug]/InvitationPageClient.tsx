"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { InvitationData, invitationService } from "@/lib/invitationService";
import { BRAND } from "@/lib/brand";
import InvitationRenderer from "@/components/InvitationRenderer";
import PaymentModal from "@/components/PaymentModal";
import { ArrowLeft, Heart, Loader2, Wand2 } from "lucide-react";

function DynamicInvitationContent({ slug }: { slug: string }) {
  const searchParams = useSearchParams();
  const toParam = searchParams.get("to") || "";
  const guestName = toParam.trim() || "Tamu Undangan";

  const [invitation, setInvitation] = useState<InvitationData | null>(null);
  const [loading, setLoading] = useState(true);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    invitationService
      .getInvitationBySlug(slug)
      .then((res) => {
        if (mounted) {
          setInvitation(res);
          setLoading(false);
          if (res) {
            document.title = `The Wedding of ${res.groom.nickname} & ${res.bride.nickname} | ${BRAND.name}`;
          }
        }
      })
      .catch(() => {
        if (mounted) {
          setInvitation(null);
          setLoading(false);
        }
      });

    return () => {
      mounted = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] flex flex-col items-center justify-center p-6 text-center">
        <Loader2 className="w-8 h-8 text-[#243B31] animate-spin mb-3" />
        <p className="font-serif text-xl text-stone-700">
          Menyiapkan Undangan Spesial...
        </p>
      </div>
    );
  }

  if (!invitation) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] flex flex-col items-center justify-center p-6 text-center">
        <div className="max-w-md w-full bg-white rounded-3xl p-8 border border-stone-200 shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-700 mx-auto flex items-center justify-center mb-4">
            <Heart className="w-6 h-6" />
          </div>
          <h1 className="font-serif text-3xl font-bold text-stone-900">
            Undangan Tidak Ditemukan
          </h1>
          <p className="mt-2 text-sm text-stone-600 leading-relaxed">
            Maaf, tautan undangan{" "}
            <code className="px-1.5 py-0.5 rounded bg-stone-100 text-stone-800 font-mono text-xs">
              /u/{slug}
            </code>{" "}
            belum terdaftar atau telah diganti.
          </p>
          <div className="mt-6 flex flex-col sm:flex-row gap-2.5 justify-center">
            <Link
              href="/"
              className="py-2.5 px-5 rounded-xl border border-stone-300 text-stone-800 text-xs font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-stone-50 transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Ke Katalog {BRAND.name}</span>
            </Link>
            <Link
              href={`/editor?slug=${encodeURIComponent(slug)}`}
              className="py-2.5 px-5 rounded-xl bg-[#243B31] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-[#1A2C24] transition"
            >
              <Wand2 className="w-3.5 h-3.5 text-[#EAD092]" />
              <span>Buat Undangan Sekarang</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const coupleTitle = `${invitation.groom.nickname} & ${invitation.bride.nickname}`;
  const isPreviewMode = invitation.isPublished === false;

  return (
    <div className="relative min-h-screen">
      {/* Banner Sticky Mode Preview jika belum diaktifkan */}
      {isPreviewMode && (
        <div className="sticky top-0 z-[65] bg-[#1F1F1D]/95 backdrop-blur-md text-[#FAF7F0] border-b border-[#C29542]/45 px-4 py-2.5 shadow-lg">
          <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2.5 text-center sm:text-left">
            <div className="flex items-center gap-2.5 text-xs leading-snug">
              <img
                src="/brand/logo-seal.png"
                alt="Hatura"
                className="w-6 h-6 rounded-full bg-white p-0.5 object-contain shrink-0 hidden sm:block"
              />
              <span>
                <strong className="text-[#E6C580]">Mode Preview</strong> — Aktifkan
                Undangan (Rp 50.000 All-In) untuk menghilangkan pesan ini dan
                mulai sebar ke tamu.
              </span>
            </div>
            <button
              type="button"
              onClick={() => setPaymentModalOpen(true)}
              className="px-4 py-1.5 rounded-full bg-[#C29542] hover:bg-[#A87E32] text-white text-xs font-bold shadow transition shrink-0"
            >
              Aktifkan Sekarang
            </button>
          </div>
        </div>
      )}

      <InvitationRenderer
        invitation={invitation}
        guestName={guestName}
        forceMobileLayout={false}
      />

      <PaymentModal
        open={paymentModalOpen}
        onClose={() => setPaymentModalOpen(false)}
        slug={invitation.slug}
        eventTitle={`Pernikahan ${coupleTitle}`}
      />
    </div>
  );
}

export default function InvitationPageClient({ slug }: { slug: string }) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center">
          <Loader2 className="w-8 h-8 text-[#243B31] animate-spin" />
        </div>
      }
    >
      <DynamicInvitationContent slug={slug} />
    </Suspense>
  );
}
