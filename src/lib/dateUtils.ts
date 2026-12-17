import { EventDetail } from "./invitationService";

const HARI = [
  "Minggu",
  "Senin",
  "Selasa",
  "Rabu",
  "Kamis",
  "Jumat",
  "Sabtu",
];

const BULAN = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

export function formatIndonesianDate(dateStr: string): string {
  if (!dateStr) return "Tanggal belum diatur";
  const parts = dateStr.split("-").map(Number);
  if (parts.length !== 3 || parts.some(isNaN)) return dateStr;
  const [year, month, day] = parts;
  const date = new Date(year, month - 1, day);
  if (isNaN(date.getTime())) return dateStr;
  return `${HARI[date.getDay()]}, ${day} ${BULAN[date.getMonth()]} ${year}`;
}

export interface EditorialDateParts {
  dayName: string;
  dayNumber: string;
  monthName: string;
  year: string;
}

export function getEditorialDateParts(dateStr: string): EditorialDateParts {
  const fallback: EditorialDateParts = {
    dayName: "Minggu",
    dayNumber: "14",
    monthName: "Februari",
    year: "2027",
  };
  if (!dateStr) return fallback;
  const parts = dateStr.split("-").map(Number);
  if (parts.length !== 3 || parts.some(isNaN)) return fallback;
  const [year, month, day] = parts;
  const date = new Date(year, month - 1, day);
  if (isNaN(date.getTime())) return fallback;
  return {
    dayName: HARI[date.getDay()],
    dayNumber: String(day).padStart(2, "0"),
    monthName: BULAN[date.getMonth()],
    year: String(year),
  };
}

export function formatShortDateDots(dateStr: string): string {
  if (!dateStr) return "00 . 00 . 0000";
  const parts = dateStr.split("-");
  if (parts.length !== 3) return dateStr;
  return `${parts[2]} . ${parts[1]} . ${parts[0]}`;
}

export function parseEventTargetDate(dateStr: string, timeStr?: string): Date {
  const parts = (dateStr || "").split("-").map(Number);
  const year = parts[0] || 2027;
  const month = (parts[1] || 1) - 1;
  const day = parts[2] || 1;

  let hour = 8;
  let minute = 0;
  if (timeStr) {
    const match = timeStr.match(/(\d{1,2})[:.](\d{2})/);
    if (match) {
      hour = Math.min(23, parseInt(match[1], 10));
      minute = Math.min(59, parseInt(match[2], 10));
    }
  }
  return new Date(year, month, day, hour, minute, 0);
}

export function buildGoogleCalendarUrl(
  coupleTitle: string,
  event: EventDetail
): string {
  const start = parseEventTargetDate(event.date, event.time);
  const end = new Date(start.getTime() + 2 * 60 * 60 * 1000); // default durasi 2 jam

  const toGCalTimestamp = (d: Date) =>
    d
      .toISOString()
      .replace(/[-:]/g, "")
      .replace(/\.\d{3}Z$/, "Z");

  const title = `${event.title} - Pernikahan ${coupleTitle}`;
  const details = `Undangan Pernikahan ${coupleTitle} (${event.title}) pukul ${event.time} bertempat di ${event.venue}, ${event.address}.`;
  const location = `${event.venue}, ${event.address}`;

  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: title,
    dates: `${toGCalTimestamp(start)}/${toGCalTimestamp(end)}`,
    details,
    location,
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function formatRelativeDate(isoStr: string): string {
  const d = new Date(isoStr);
  if (isNaN(d.getTime())) return "";
  return d.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
