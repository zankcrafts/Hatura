import jsQR from "jsqr";

/**
 * Hitung CRC16-CCITT (polynomial 0x1021, initial value 0xFFFF)
 * sesuai standar EMVCo QRIS Indonesia, mengembalikan 4 digit hex huruf besar.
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

export function isValidQrisString(qris: string): boolean {
  const clean = qris.trim();
  return (
    clean.startsWith("000201") &&
    clean.length >= 40 &&
    !clean.includes("PLACEHOLDER") &&
    !clean.includes("0000000000")
  );
}

/**
 * Konversi QRIS Statis menjadi QRIS Dinamis dengan nominal otomatis (standar EMVCo Indonesia):
 * 1. Hapus 4 karakter CRC lama di akhir setelah "6304"
 * 2. Ubah indikator statis "010211" menjadi dinamis "010212"
 * 3. Hapus tag nominal "54" lama jika ada, lalu sisipkan tag "54" + panjang 2 digit + nominal
 *    tepat sebelum tag "5802ID"
 * 4. Hitung ulang 4 digit hex huruf besar CRC16-CCITT dan tempelkan setelah "6304"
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

  // 1. Hapus 4 karakter CRC lama di akhir setelah "6304"
  const crcIdx = raw.lastIndexOf("6304");
  const bodyWithoutCrc = crcIdx !== -1 ? raw.slice(0, crcIdx) : raw;

  // Parsing TLV top-level agar aman & akurat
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
        // 2. Ubah indikator statis -> dinamis
        rebuilt += "010212";
        continue;
      }
      if (item.tag === "58" && !inserted54 && cleanAmount !== "0") {
        // 3. Sisipkan tag 54 tepat sebelum 5802ID
        rebuilt += tag54;
        inserted54 = true;
      }
      rebuilt += item.rawSegment;
    }
    if (!inserted54 && cleanAmount !== "0") {
      rebuilt += tag54;
    }
  } else {
    // Fallback string manipulation jika ada karakter non-standar
    let fallbackBody = bodyWithoutCrc.replace("010211", "010212");
    fallbackBody = fallbackBody.replace(/54\d{2}\d+/, "");
    const countryIdx = fallbackBody.indexOf("5802ID");
    if (countryIdx !== -1 && cleanAmount !== "0") {
      rebuilt =
        fallbackBody.slice(0, countryIdx) +
        tag54 +
        fallbackBody.slice(countryIdx);
    } else {
      rebuilt = fallbackBody + (cleanAmount !== "0" ? tag54 : "");
    }
  }

  // 4. Hitung ulang 4 digit hex huruf besar CRC16-CCITT setelah "6304"
  const payloadWithCrcTag = `${rebuilt}6304`;
  const newCrc = computeCrc16Ccitt(payloadWithCrcTag);
  return `${payloadWithCrcTag}${newCrc}`;
}

function loadImageElement(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new window.Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("File gambar tidak dapat dibaca. Pastikan format PNG/JPG/WebP valid."));
    };
    img.src = objectUrl;
  });
}

function scanAtScale(
  img: HTMLImageElement,
  targetMaxDim: number
): string | null {
  const naturalW = img.naturalWidth || img.width;
  const naturalH = img.naturalHeight || img.height;
  if (!naturalW || !naturalH) return null;

  const maxSide = Math.max(naturalW, naturalH);
  const scale = maxSide > targetMaxDim ? targetMaxDim / maxSide : 1;
  const width = Math.max(1, Math.round(naturalW * scale));
  const height = Math.max(1, Math.round(naturalH * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;

  // Isi latar putih agar QRIS PNG transparan tetap kontras terbaca
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(img, 0, 0, width, height);

  const imageData = ctx.getImageData(0, 0, width, height);
  const decoded = jsQR(imageData.data, width, height, {
    inversionAttempts: "attemptBoth",
  });

  return decoded?.data ? decoded.data.trim() : null;
}

/**
 * Decode string QRIS dari file gambar (PNG/JPG/WebP) menggunakan HTML5 Canvas + jsQR.
 * Mencoba beberapa skala agar foto stiker QRIS maupun screenshot HP mudah terbaca,
 * lalu memvalidasi awalan standar EMVCo QRIS ("000201").
 */
export async function decodeQrisFromImage(file: File): Promise<string> {
  if (typeof window === "undefined") {
    throw new Error("Pembacaan gambar QRIS hanya dapat dijalankan di browser.");
  }

  const img = await loadImageElement(file);
  const candidateMaxDims = [1200, 900, 600, 1600, 420];
  let detectedRaw: string | null = null;

  for (const maxDim of candidateMaxDims) {
    const result = scanAtScale(img, maxDim);
    if (result) {
      detectedRaw = result;
      break;
    }
  }

  if (!detectedRaw) {
    throw new Error(
      "QR Code tidak terdeteksi pada gambar. Pastikan gambar QRIS jelas, tidak buram, dan tidak terpotong."
    );
  }

  if (!detectedRaw.startsWith("000201")) {
    throw new Error(
      "QR Code terbaca, tetapi bukan format standar QRIS Indonesia (harus diawali 000201)."
    );
  }

  return detectedRaw;
}
