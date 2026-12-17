import { BRAND } from "./brand";

/**
 * ============================================================================
 * KONFIGURASI PEMBAYARAN TERPUSAT HATURA
 * ============================================================================
 * Isi data QRIS statis merchant & rekening bank asli Anda di file ini.
 */

export const PRICE_AMOUNT = 50000;

export const ADMIN_WHATSAPP = BRAND.whatsappAdmin; // "62882006744363"

/**
 * Tempelkan string QRIS Statis Merchant Anda di sini (biasanya diawali 000201010211...
 * dan diakhiri ...5802ID...6304XXXX).
 * Selama masih berisi placeholder ini, Modal Pembayaran akan menampilkan peringatan admin.
 */
export const STATIC_QRIS_STRING =
  "00020101021126570011ID.DANA.WWW011893600915000000000002090000000000303UMI51440014ID.CO.QRIS.WWW0215ID10200000000000303UMI5204599953033605802ID5912HATURA_STORE6007JAKARTA6105123406304PLACEHOLDER";

export interface PaymentBankAccount {
  id: string;
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  type: "bank" | "ewallet";
}

export const BANK_ACCOUNTS: PaymentBankAccount[] = [
  {
    id: "pay-bca",
    bankName: "Bank BCA",
    accountNumber: "7140982311",
    accountHolder: "Admin Hatura Digital",
    type: "bank",
  },
  {
    id: "pay-bri",
    bankName: "Bank BRI",
    accountNumber: "034101002938501",
    accountHolder: "Admin Hatura Digital",
    type: "bank",
  },
  {
    id: "pay-dana",
    bankName: "DANA",
    accountNumber: "0882006744363",
    accountHolder: "Hatura Digital",
    type: "ewallet",
  },
  {
    id: "pay-gopay",
    bankName: "GoPay",
    accountNumber: "0882006744363",
    accountHolder: "Hatura Digital",
    type: "ewallet",
  },
];

export function isPlaceholderQris(qris: string): boolean {
  return (
    !qris ||
    qris.includes("PLACEHOLDER") ||
    qris.includes("0000000000") ||
    qris.trim().length < 40
  );
}

export { computeCrc16Ccitt, generateDynamicQris } from "./qris";
