import React from "react";
import type { Metadata } from "next";
import { invitationService, sanitizeSlug } from "@/lib/invitationService";
import { formatIndonesianDate } from "@/lib/dateUtils";
import { BRAND } from "@/lib/brand";
import InvitationPageClient from "./InvitationPageClient";

interface PageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

function humanizeSlugAsCouple(slug: string): string {
  const parts = sanitizeSlug(slug)
    .split("-")
    .filter((p) => p && !/^\d+$/.test(p))
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1));

  if (parts.length === 2) {
    return `${parts[0]} & ${parts[1]}`;
  }
  if (parts.length > 2) {
    return parts.join(" ");
  }
  return parts[0] || "Mempelai";
}

export async function generateMetadata({
  params,
  searchParams,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const resolvedSearch = await searchParams;
  const rawTo =
    typeof resolvedSearch?.to === "string" ? resolvedSearch.to.trim() : "";

  const found = await invitationService.getInvitationBySlug(slug);
  const canonicalUrl = `${BRAND.domain}/u/${encodeURIComponent(
    sanitizeSlug(slug) || slug
  )}`;

  if (found) {
    const coupleName = `${found.groom.nickname} & ${found.bride.nickname}`;
    const dateStr = formatIndonesianDate(found.akad.date);
    const venueStr = found.resepsi.venue || found.akad.venue;

    const title = `The Wedding of ${coupleName}`;
    const ogTitle = `The Wedding of ${coupleName} — ${BRAND.name}`;
    const guestGreeting = rawTo ? `Kepada Yth. ${rawTo} — ` : "";
    const description = `${guestGreeting}Tanpa mengurangi rasa hormat, kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri acara pernikahan ${coupleName} pada ${dateStr} bertempat di ${venueStr}.`;

    const hasRemoteCover =
      Boolean(found.coverPhotoUrl) &&
      found.coverPhotoUrl.startsWith("http");

    return {
      title,
      description,
      alternates: {
        canonical: canonicalUrl,
      },
      openGraph: {
        type: "website",
        locale: "id_ID",
        url: canonicalUrl,
        siteName: BRAND.name,
        title: ogTitle,
        description,
        ...(hasRemoteCover
          ? {
              images: [
                {
                  url: found.coverPhotoUrl,
                  alt: `Undangan Pernikahan ${coupleName}`,
                },
              ],
            }
          : {}),
      },
      twitter: {
        card: hasRemoteCover ? "summary_large_image" : "summary",
        title: ogTitle,
        description,
        ...(hasRemoteCover ? { images: [found.coverPhotoUrl] } : {}),
      },
    };
  }

  // Fallback rapi untuk slug custom (Fase 1 localStorage / sebelum migrasi DB)
  const fallbackCouple = humanizeSlugAsCouple(slug);
  const fallbackTitle = `The Wedding of ${fallbackCouple}`;
  const fallbackOgTitle = `The Wedding of ${fallbackCouple} — ${BRAND.name}`;
  const guestGreeting = rawTo ? `Kepada Yth. ${rawTo} — ` : "";
  const fallbackDescription = `${guestGreeting}${BRAND.shortTagline}. Tanpa mengurangi rasa hormat, buka tautan undangan digital ini untuk melihat detail rangkaian acara pernikahan dan konfirmasi kehadiran.`;

  return {
    title: fallbackTitle,
    description: fallbackDescription,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      type: "website",
      locale: "id_ID",
      url: canonicalUrl,
      siteName: BRAND.name,
      title: fallbackOgTitle,
      description: fallbackDescription,
    },
    twitter: {
      card: "summary",
      title: fallbackOgTitle,
      description: fallbackDescription,
    },
  };
}

export default async function DynamicInvitationPage({ params }: PageProps) {
  const { slug } = await params;
  return <InvitationPageClient slug={slug} />;
}
