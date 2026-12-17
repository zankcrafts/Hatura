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

/**
 * Hitung CRC16-CCITT (polynomial 0x1021, initial value 0xFFFF)
 * sesuai standar EMVCo QRIS Indonesia, mengembalikan 4 digit hex uppercase.
 */
export function computeCrc16Ccitt(payload: string): string {
  let crc = 0xffff;
  for (let i = 0; i < payload.length; i += 1) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let bit = 0; bit < 8; bit += 1) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ 0x1021) & 0xffff;
      } else {
        crc = (crc << 1) & 0xffff;
      }
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

/**
 * Konversi QRIS Statis menjadi QRIS Dinamis dengan nominal otomatis (standar EMVCo Indonesia):
 * 1. Ubah tag 010211 -> 010212 (Dynamic QRIS)
 * 2. Hapus tag 54 lama jika ada
 * 3. Sisipkan tag 54 + panjang 2 digit + nominal tepat sebelum tag 5802ID
 * 4. Hitung ulang 4 digit hex CRC16-CCITT setelah tag 6304
 */
export function generateDynamicQris(
  staticQris: string,
  amount: number
): string {
  const raw = staticQris.trim();
  if (!raw) return "";

  const cleanAmount = String(Math.max(0, Math.round(amount)));
  const amountLen = String(cleanAmount.length).padStart(2, "0");
  const tag54 = `54${amountLen}${cleanAmount}`;

  // Hapus CRC lama (4 karakter terakhir setelah "6304") jika ada
  const crcIdx = raw.lastIndexOf("6304");
  const bodyWithoutCrc = crcIdx !== -1 ? raw.slice(0, crcIdx) : raw;

  // Parsing TLV top-level agar aman dan tidak merusak isi merchant ID
  const tags: { tag: string; rawSegment: string }[] = [];
  let cursor = 0;
  let validTlv = true;

  while (cursor + 4 <= bodyWithoutCrc.length) {
    const tag = bodyWithoutCrc.slice(cursor, cursor + 2);
    const lenStr = bodyWithoutCrc.slice(cursor + 2, cursor + 4);
    const len = parseInt(lenStr, 10);

    if (isNaN(len) || len < 0 || cursor + 4 + len > bodyWithoutCrc.length) {
      validTlv = false;
      break;
    }

    const value = bodyWithoutCrc.slice(cursor + 4, cursor + 4 + len);
    tags.push({ tag, rawSegment: `${tag}${lenStr}${value}` });
    cursor += 4 + len;
  }

  let rebuilt = "";

  if (validTlv && cursor === bodyWithoutCrc.length && tags.length > 0) {
    let inserted54 = false;
    for (const item of tags) {
      if (item.tag === "54") {
        // Hapus tag 54 lama
        continue;
      }
      if (item.tag === "01" && item.rawSegment === "010211") {
        rebuilt += "010212";
        continue;
      }
      if (item.tag === "58" && !inserted54 && cleanAmount !== "0") {
        rebuilt += tag54;
        inserted54 = true;
      }
      rebuilt += item.rawSegment;
    }
    if (!inserted54 && cleanAmount !== "0") {
      rebuilt += tag54;
    }
  } else {
    // Fallback manipulasi string langsung jika input non-standar
    let step = bodyWithoutCrc.replace("010211", "010212");
    step = step.replace(/54\d{2}\d+(?=5802ID)/, "");
    if (cleanAmount !== "0" && step.includes("5802ID")) {
      step = step.replace("5802ID", `${tag54}5802ID`);
    } else if (cleanAmount !== "0") {
      step += tag54;
    }
    rebuilt = step;
  }

  const payloadWith6304 = `${rebuilt}6304`;
  const crc = computeCrc16Ccitt(payloadWith6304);
  return `${payloadWith6304}${crc}`;
}
