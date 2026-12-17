import React from "react";

/**
 * Bingkai HP reusable (tanpa state) untuk mockup di landing page.
 */
export default function PhoneFrame({
  children,
  size = "lg",
  className = "",
}: {
  children: React.ReactNode;
  size?: "sm" | "lg";
  className?: string;
}) {
  const isSm = size === "sm";
  return (
    <div
      className={`relative isolate mx-auto bg-stone-900 shadow-2xl ${
        isSm
          ? "w-[168px] h-[340px] rounded-[30px] p-[7px] border-[3px] border-stone-800"
          : "w-[300px] sm:w-[330px] h-[640px] rounded-[46px] p-3 border-4 border-stone-800"
      } ${className}`}
    >
      {/* Notch */}
      <div
        className={`absolute left-1/2 -translate-x-1/2 z-20 bg-stone-900 rounded-b-2xl ${
          isSm ? "top-[7px] w-16 h-3.5" : "top-3 w-28 h-6"
        }`}
      />
      <div
        className={`relative w-full h-full overflow-hidden bg-white ${
          isSm ? "rounded-[23px]" : "rounded-[34px]"
        }`}
      >
        {children}
      </div>
    </div>
  );
}
