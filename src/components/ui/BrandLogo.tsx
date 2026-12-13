import { Sprout } from "lucide-react";
import { SITE_CONFIG } from "@/lib/site-config";

interface BrandLogoProps {
  inverted?: boolean;
}

/**
 * KrishiSheva brand mark and wordmark.
 */
export function BrandLogo({ inverted = false }: BrandLogoProps) {
  return (
    <span className="inline-flex items-center gap-2 font-bold tracking-tight">
      <span
        className={`inline-flex h-8 w-8 items-center justify-center rounded-lg ${
          inverted ? "bg-on-primary/15 text-on-primary" : "bg-surface-muted text-primary"
        }`}
        aria-hidden="true"
      >
        <Sprout className="h-5 w-5" strokeWidth={2.2} />
      </span>
      <span className={`text-xl ${inverted ? "text-on-primary" : "text-foreground"}`}>
        {SITE_CONFIG.brandName}
      </span>
    </span>
  );
}
