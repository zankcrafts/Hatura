/**
 * Utilitas kompresi gambar di sisi browser menggunakan HTML5 Canvas API.
 * - Resize otomatis maksimal lebar 1280px (proporsi aspect ratio terjaga).
 * - Konversi ke WebP (fallback JPEG jika browser tidak mendukung WebP).
 * - Kualitas awal 0.78, otomatis menyesuaikan jika masih di atas 300 KB.
 */

export interface CompressedImageResult {
  blob: Blob;
  dataUrl: string;
  mimeType: "image/webp" | "image/jpeg";
  extension: "webp" | "jpg";
}

function canvasToBlobAsync(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality: number
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mimeType, quality);
  });
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Gagal membaca hasil kompresi"));
    reader.onload = () => resolve(String(reader.result || ""));
    reader.readAsDataURL(blob);
  });
}

export async function compressImageInBrowser(
  file: File,
  options: { maxWidth?: number; quality?: number; maxTargetBytes?: number } = {}
): Promise<CompressedImageResult> {
  const maxWidth = options.maxWidth ?? 1280;
  const initialQuality = options.quality ?? 0.78;
  const maxTargetBytes = options.maxTargetBytes ?? 300 * 1024; // ~300 KB

  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Gagal membaca file gambar"));
    reader.onload = () => resolve(String(reader.result || ""));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new window.Image();
    el.onerror = () => reject(new Error("File gambar tidak valid"));
    el.onload = () => resolve(el);
    el.src = rawDataUrl;
  });

  const scale = img.width > maxWidth ? maxWidth / img.width : 1;
  const targetW = Math.max(1, Math.round(img.width * scale));
  const targetH = Math.max(1, Math.round(img.height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = targetW;
  canvas.height = targetH;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return {
      blob: file,
      dataUrl: rawDataUrl,
      mimeType: "image/jpeg",
      extension: "jpg",
    };
  }

  ctx.drawImage(img, 0, 0, targetW, targetH);

  // Coba WebP dulu, fallback ke JPEG jika browser tidak menghasilkan WebP
  let mimeType: "image/webp" | "image/jpeg" = "image/webp";
  let extension: "webp" | "jpg" = "webp";
  let blob = await canvasToBlobAsync(canvas, "image/webp", initialQuality);

  if (!blob || blob.type !== "image/webp") {
    mimeType = "image/jpeg";
    extension = "jpg";
    blob = await canvasToBlobAsync(canvas, "image/jpeg", initialQuality);
  }

  // Jika masih > 300 KB, turunkan kualitas sedikit demi sedikit agar tetap tajam
  if (blob && blob.size > maxTargetBytes) {
    for (const q of [0.68, 0.58]) {
      const smaller = await canvasToBlobAsync(canvas, mimeType, q);
      if (smaller) {
        blob = smaller;
        if (smaller.size <= maxTargetBytes) break;
      }
    }
  }

  if (!blob) {
    return {
      blob: file,
      dataUrl: rawDataUrl,
      mimeType: "image/jpeg",
      extension: "jpg",
    };
  }

  const dataUrl = await blobToDataUrl(blob);
  return { blob, dataUrl, mimeType, extension };
}
