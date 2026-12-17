import { getSupabaseClient } from "./supabase";
import { BRAND } from "./brand";
import {
  ADMIN_WHATSAPP,
  BANK_ACCOUNTS,
  PRICE_AMOUNT,
  STATIC_QRIS_STRING,
  isPlaceholderQris,
} from "./payment-config";

export interface SiteBankAccount {
  id: string;
  bank_name: string;
  account_number: string;
  account_holder: string;
}

export interface SitePaymentSettings {
  id: number;
  price_amount: number;
  static_qris: string;
  admin_whatsapp: string;
  bank_accounts: SiteBankAccount[];
  updated_at?: string;
}

export const DEFAULT_SITE_SETTINGS: SitePaymentSettings = {
  id: 1,
  price_amount: PRICE_AMOUNT,
  static_qris: isPlaceholderQris(STATIC_QRIS_STRING) ? "" : STATIC_QRIS_STRING,
  admin_whatsapp: ADMIN_WHATSAPP || BRAND.whatsappAdmin,
  bank_accounts: BANK_ACCOUNTS.map((b) => ({
    id: b.id,
    bank_name: b.bankName,
    account_number: b.accountNumber,
    account_holder: b.accountHolder,
  })),
};

export function normalizeSiteSettings(
  raw: Partial<SitePaymentSettings> | null | undefined
): SitePaymentSettings {
  const bankList = Array.isArray(raw?.bank_accounts)
    ? raw.bank_accounts
        .filter((b) => b && (b.bank_name || b.account_number))
        .map((b, idx) => ({
          id: String(b.id || `bank-${idx + 1}`),
          bank_name: String(b.bank_name || "").trim(),
          account_number: String(b.account_number || "").trim(),
          account_holder: String(b.account_holder || "").trim(),
        }))
    : DEFAULT_SITE_SETTINGS.bank_accounts;

  const parsedPrice = Number(raw?.price_amount);
  const priceAmount =
    Number.isFinite(parsedPrice) && parsedPrice > 0
      ? Math.round(parsedPrice)
      : DEFAULT_SITE_SETTINGS.price_amount;

  const rawWa = String(raw?.admin_whatsapp || "")
    .replace(/\D/g, "")
    .trim();
  const normalizedWa = rawWa
    ? rawWa.startsWith("0")
      ? `62${rawWa.slice(1)}`
      : rawWa
    : DEFAULT_SITE_SETTINGS.admin_whatsapp;

  return {
    id: 1,
    price_amount: priceAmount,
    static_qris: String(raw?.static_qris || "").trim(),
    admin_whatsapp: normalizedWa,
    bank_accounts: bankList,
    updated_at: raw?.updated_at,
  };
}

/**
 * Mengambil pengaturan pembayaran dari tabel `site_settings` (id = 1) di Supabase.
 * Jika tabel belum dibuat atau Supabase belum dikonfigurasi, otomatis fallback ke default lokal.
 */
export async function fetchSiteSettings(): Promise<{
  settings: SitePaymentSettings;
  fromDatabase: boolean;
}> {
  const sb = getSupabaseClient();
  if (!sb) {
    return { settings: DEFAULT_SITE_SETTINGS, fromDatabase: false };
  }

  try {
    const { data, error } = await sb
      .from("site_settings")
      .select("id, price_amount, static_qris, admin_whatsapp, bank_accounts, updated_at")
      .eq("id", 1)
      .maybeSingle();

    if (!error && data) {
      return {
        settings: normalizeSiteSettings(data as Partial<SitePaymentSettings>),
        fromDatabase: true,
      };
    }
  } catch {
    // Fallback ke default lokal
  }

  return { settings: DEFAULT_SITE_SETTINGS, fromDatabase: false };
}
