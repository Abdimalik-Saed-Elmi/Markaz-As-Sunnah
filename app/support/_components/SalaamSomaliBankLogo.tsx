"use client";

import Image from "next/image";

// Official Salaam Somali Bank logo – single source of truth
import officialLogo from "@/app/_components/image.png";

/**
 * Official Salaam Somali Bank logo from app/_components/image.png.
 * The image already includes the full name "SALAAM SOMALI BANK", Arabic, and slogan – no duplicate text.
 */
export default function SalaamSomaliBankLogo({
  className = "",
  height = 48,
  showText = false,
}: {
  className?: string;
  height?: number;
  /** Logo image already has full name; set true only if you need extra text next to it */
  showText?: boolean;
}) {
  // Official logo is wider than tall (emblem + text); use proportional width for readability
  const width = Math.round(height * 2.4);

  return (
    <div className={`inline-flex items-center ${className}`} style={{ height: `${height}px` }}>
      <div
        className="shrink-0 rounded-xl overflow-hidden bg-white flex items-center justify-center border-2 shadow-lg transition-shadow hover:shadow-xl"
        style={{ width, height, borderColor: "#BAE6FD", boxShadow: "0 4px 20px rgba(14, 165, 233, 0.15)" }}
      >
        <Image
          src={officialLogo}
          alt="Salaam Somali Bank"
          width={width}
          height={height}
          className="object-contain w-full h-full"
        />
      </div>
      {showText && (
        <div className="flex items-baseline gap-2 flex-wrap ml-3">
          <span className="font-bold text-lg uppercase tracking-tight" style={{ color: "#15803D" }}>
            SALAAM
          </span>
          <span className="font-bold text-lg uppercase tracking-tight" style={{ color: "#1D3B6C" }}>
            SOMALI BANK
          </span>
        </div>
      )}
    </div>
  );
}
