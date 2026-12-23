import { Sprout } from "lucide-react";
import { SITE_CONFIG } from "@/lib/site-config";

interface BrandLogoProps {
  inverted?: boolean;
}

/**
 * ChashGhor brand mark and wordmark.
 */
export function BrandLogo({ inverted = false }: BrandLogoProps) {
  return (
    <span className="inline-flex items-center gap-2 font-bold tracking-tight">
      <span
        className={`inline-flex h-8 w-8 items-center justify-center rounded-full ${
          inverted ? "bg-on-primary/15 text-on-primary" : "bg-primary/10 text-primary"
        }`}
        aria-hidden="true"
      >
        <Sprout className="h-5 w-5" strokeWidth={2.2} />
      </span>
      <span className={`text-xl font-extrabold ${inverted ? "text-on-primary" : "text-primary"}`}>
        {SITE_CONFIG.brandName}
      </span>
    </span>
  );
}
