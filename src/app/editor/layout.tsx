import type { Metadata } from "next";
import { BRAND } from "@/lib/brand";

export const metadata: Metadata = {
  title: "Dashboard Live Editor",
  description: `Kustomisasi undangan pernikahan digital Anda secara real-time di ${BRAND.name} — ${BRAND.shortTagline}.`,
};

export default function EditorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
