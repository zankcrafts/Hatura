"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ExternalLink, MousePointerClick } from "lucide-react";
import InvitationRenderer from "@/components/InvitationRenderer";
import PhoneFrame from "./PhoneFrame";
import {
  DEMO_INVITATIONS,
  InvitationData,
  invitationService,
} from "@/lib/invitationService";

const DEMO_TABS = [
  { slug: "andi-siti", label: "Minimalis" },
  { slug: "bima-ayu", label: "Klasik Jawa" },
  { slug: "fajar-zahra", label: "Islami" },
];

/**
 * Mockup HP interaktif di Hero: merender undangan demo SUNGGUHAN
 * (komponen yang sama dengan halaman /u/[slug]).
 */
export default function HeroPhoneMockup() {
  const [activeSlug, setActiveSlug] = useState(DEMO_TABS[0].slug);
  const [invitation, setInvitation] = useState<InvitationData>(
    DEMO_INVITATIONS[0]
  );

  useEffect(() => {
    let mounted = true;
    const fallback =
      DEMO_INVITATIONS.find((d) => d.slug === activeSlug) ||
      DEMO_INVITATIONS[0];
    setInvitation(fallback);
    invitationService.getInvitationBySlug(activeSlug).then((data) => {
      if (mounted && data) setInvitation(data);
    });
    return () => {
      mounted = false;
    };
  }, [activeSlug]);

  return (
    <div className="flex flex-col items-center">
      {/* Pemilih tema demo */}
      <div className="mb-4 inline-flex rounded-full bg-white border border-stone-200 p-1 shadow-sm">
        {DEMO_TABS.map((tab) => (
          <button
            key={tab.slug}
            type="button"
            onClick={() => setActiveSlug(tab.slug)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
              activeSlug === tab.slug
                ? "bg-[#243B31] text-white shadow"
                : "text-stone-600 hover:text-stone-900"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="relative">
        <PhoneFrame size="lg">
          <div className="absolute inset-0 overflow-y-auto overflow-x-hidden custom-scrollbar">
            <InvitationRenderer
              key={invitation.slug}
              invitation={invitation}
              guestName="Tamu Spesial"
              forceMobileLayout
            />
          </div>
        </PhoneFrame>

        {/* Hint interaksi — diposisikan di luar layar HP dengan z-30 agar tidak tertutup frame */}
        <div className="hidden xl:flex absolute -left-36 top-28 z-30 items-center gap-2 rounded-2xl bg-white/95 backdrop-blur border border-stone-200 shadow-lg px-3.5 py-2.5 animate-float pointer-events-none">
          <MousePointerClick className="w-4 h-4 text-emerald-700 shrink-0" />
          <span className="text-[11px] font-semibold text-stone-700 leading-tight">
            Klik &amp; scroll,
            <br />
            ini undangan asli!
          </span>
        </div>
      </div>

      <Link
        href={`/u/${activeSlug}?to=Tamu+Spesial`}
        className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 hover:underline"
      >
        Buka versi layar penuh
        <ExternalLink className="w-3.5 h-3.5" />
      </Link>
    </div>
  );
}
