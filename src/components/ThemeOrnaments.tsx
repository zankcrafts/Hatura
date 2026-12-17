import React from "react";

/**
 * Ornamen Daun Sage / Olive untuk Tema Minimalis Elegan
 */
export function MinimalisLeafDivider({ className = "w-28 h-7 text-[#5B7065]" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 180 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <path
        d="M15 18H72M108 18H165"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinecap="round"
        opacity="0.45"
      />
      <path
        d="M90 6C85 12 85 24 90 30C95 24 95 12 90 6Z"
        stroke="currentColor"
        strokeWidth="1.2"
        fill="currentColor"
        fillOpacity="0.14"
      />
      <path
        d="M82 18C76 13 69 13 64 18C69 23 76 23 82 18Z"
        stroke="currentColor"
        strokeWidth="1.1"
        fill="currentColor"
        fillOpacity="0.1"
      />
      <path
        d="M98 18C104 13 111 13 116 18C111 23 104 23 98 18Z"
        stroke="currentColor"
        strokeWidth="1.1"
        fill="currentColor"
        fillOpacity="0.1"
      />
    </svg>
  );
}

/**
 * Ornamen Sudut Ukiran Emas & Gunungan Klasik Adat Jawa
 */
export function KlasikCornerOrnament({
  position,
}: {
  position: "tl" | "tr" | "bl" | "br";
}) {
  const rotateMap = {
    tl: "rotate-0",
    tr: "rotate-90",
    br: "rotate-180",
    bl: "-rotate-90",
  };

  return (
    <svg
      viewBox="0 0 72 72"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`w-12 h-12 text-[#C9A24D] pointer-events-none select-none ${rotateMap[position]}`}
    >
      <path
        d="M4 68V16C4 9.37258 9.37258 4 16 4H68"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path
        d="M10 56V20C10 14.4772 14.4772 10 20 10H56"
        stroke="currentColor"
        strokeWidth="1"
        opacity="0.65"
      />
      <path
        d="M16 26C16 20.4772 20.4772 16 26 16C26 22 22 26 16 26Z"
        fill="currentColor"
        fillOpacity="0.45"
      />
      <circle cx="16" cy="16" r="3" fill="currentColor" />
      <circle cx="34" cy="10" r="1.8" fill="currentColor" opacity="0.8" />
      <circle cx="10" cy="34" r="1.8" fill="currentColor" opacity="0.8" />
    </svg>
  );
}

export function KlasikGununganEmblem({ className = "w-16 h-20 text-[#C9A24D]" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 80 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <path
        d="M40 6C28 24 12 42 12 64C12 79 25 90 40 92C55 90 68 79 68 64C68 42 52 24 40 6Z"
        stroke="currentColor"
        strokeWidth="1.6"
        fill="currentColor"
        fillOpacity="0.1"
      />
      <path
        d="M40 16C31 30 20 45 20 63C20 74 29 82 40 84C51 82 60 74 60 63C60 45 49 30 40 16Z"
        stroke="currentColor"
        strokeWidth="1"
        strokeDasharray="2 2"
        opacity="0.75"
      />
      <path d="M40 24V84" stroke="currentColor" strokeWidth="1.2" opacity="0.7" />
      <path
        d="M40 46C33 42 28 46 28 52M40 46C47 42 52 46 52 52M40 60C32 56 26 60 26 67M40 60C48 56 54 60 54 67"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinecap="round"
      />
      <path d="M24 95H56" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Ornamen Geometris Bintang 8 Sudut & Monogram Kaligrafi untuk Tema Islami Modern (Tanpa Foto)
 */
export function IslamiMonogramCrest({
  groomInitial,
  brideInitial,
  size = "md",
}: {
  groomInitial: string;
  brideInitial: string;
  size?: "sm" | "md" | "lg";
}) {
  const dim =
    size === "lg"
      ? "w-44 h-44"
      : size === "sm"
      ? "w-24 h-24"
      : "w-36 h-36";
  const textClass =
    size === "lg"
      ? "text-4xl"
      : size === "sm"
      ? "text-xl"
      : "text-3xl";

  return (
    <div className={`relative mx-auto flex items-center justify-center ${dim}`}>
      {/* Bintang Geometris Islami (Rub el Hizb) */}
      <svg
        viewBox="0 0 160 160"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="absolute inset-0 w-full h-full text-emerald-700"
      >
        <rect
          x="28"
          y="28"
          width="104"
          height="104"
          rx="6"
          stroke="currentColor"
          strokeWidth="1.4"
          fill="#ECF7F1"
          fillOpacity="0.6"
        />
        <rect
          x="28"
          y="28"
          width="104"
          height="104"
          rx="6"
          transform="rotate(45 80 80)"
          stroke="#B79246"
          strokeWidth="1.4"
          fill="#FFFFFF"
          fillOpacity="0.75"
        />
        <circle
          cx="80"
          cy="80"
          r="46"
          stroke="currentColor"
          strokeWidth="1.1"
          strokeDasharray="3 3"
          opacity="0.65"
        />
        <circle
          cx="80"
          cy="80"
          r="40"
          fill="#FFFFFF"
          stroke="#B79246"
          strokeWidth="1"
          opacity="0.9"
        />
      </svg>
      <div
        className={`relative z-10 font-serif font-semibold tracking-wider text-emerald-900 flex items-center gap-1.5 ${textClass}`}
      >
        <span>{groomInitial}</span>
        {brideInitial && (
          <>
            <span className="text-[#B79246] italic text-[0.75em] font-normal">
              &amp;
            </span>
            <span>{brideInitial}</span>
          </>
        )}
      </div>
    </div>
  );
}

export function IslamiPersonInitialAvatar({
  initial,
  genderLabel,
}: {
  initial: string;
  genderLabel: string;
}) {
  return (
    <div className="relative w-28 h-28 mx-auto flex items-center justify-center">
      <div className="absolute inset-0 rounded-full border-2 border-emerald-700/30 bg-gradient-to-br from-emerald-50 via-white to-emerald-100/70 shadow-sm" />
      <div className="absolute inset-2 rounded-full border border-dashed border-[#B79246]/60" />
      <div className="relative text-center">
        <span className="block font-serif text-4xl font-semibold text-emerald-900 leading-none">
          {initial}
        </span>
        <span className="block mt-1 text-[10px] uppercase tracking-[0.2em] text-[#9A7832] font-medium">
          {genderLabel}
        </span>
      </div>
    </div>
  );
}
