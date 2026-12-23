import Image from "next/image";
import { SITE_CONFIG } from "@/lib/site-config";

interface BrandLogoProps {
  inverted?: boolean;
  /** Optional dynamic logo URL from backend settings (defaults to /images/chashghorlogo.png). */
  logoUrl?: string;
}

const DEFAULT_LOGO_URL = "/images/chashghorlogo.png";

/**
 * ChashGhor official logo mark and wordmark.
 */
export function BrandLogo({ inverted = false, logoUrl }: BrandLogoProps) {
  const src = logoUrl || DEFAULT_LOGO_URL;

  return (
    <span className="inline-flex items-center gap-2 font-bold tracking-tight">
      <span
        className={`relative inline-flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full ${
          inverted ? "bg-white p-0.5 shadow-xs" : "bg-transparent"
        }`}
        aria-hidden="true"
      >
        <Image
          src={src}
          alt=""
          width={36}
          height={36}
          priority
          className="h-full w-full scale-115 object-contain"
        />
      </span>
      <span
        className={`text-xl font-extrabold ${
          inverted ? "text-on-primary" : "text-primary"
        }`}
      >
        {SITE_CONFIG.brandName}
      </span>
    </span>
  );
}
