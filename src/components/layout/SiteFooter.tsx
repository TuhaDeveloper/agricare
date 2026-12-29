"use client";

import Link from "next/link";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { Container } from "@/components/ui/Container";
import { usePhotoScan } from "@/features/plant-check/PhotoScanProvider";
import { SITE_CONFIG } from "@/lib/site-config";
import type { ProductCategory } from "@/types/content";

interface SiteFooterProps {
  categories?: ProductCategory[];
  settings?: Record<string, string>;
}

/**
 * Compact deep forest-green footer matching the ChashGhor homepage design.
 * Accepts dynamic backend `settings.logo_url` when configured.
 */
export function SiteFooter({ categories, settings }: SiteFooterProps) {
  void categories;
  const { openScanModal } = usePhotoScan();
  const logoUrl = settings?.logo_url?.trim() || undefined;

  return (
    <footer className="mt-auto bg-[#163829] text-on-primary">
      <Container className="py-8 sm:py-10">
        <div className="flex flex-col items-center justify-between gap-6 text-center md:flex-row md:items-center md:text-left">
          {/* Left: Brand & Tagline */}
          <div className="space-y-1.5">
            <Link href="/" className="inline-block rounded-lg">
              <BrandLogo inverted logoUrl={logoUrl} />
            </Link>
            <p className="text-xs text-on-primary/75 sm:text-sm">
              চাষঘর - আপনার ছাদ বাগানের বিশ্বস্ত সহযোগী।
            </p>
          </div>

          {/* Center: Clean Horizontal Nav Links */}
          <nav
            aria-label="ফুটার নেভিগেশন"
            className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-medium text-on-primary/85 sm:text-sm"
          >
            <Link
              href="/support"
              className="transition-colors hover:text-on-primary hover:underline underline-offset-4"
            >
              আমাদের সম্পর্কে
            </Link>
            <Link
              href="/shop"
              className="transition-colors hover:text-on-primary hover:underline underline-offset-4"
            >
              পণ্যসমূহ
            </Link>
            <button
              type="button"
              onClick={(e) => openScanModal(e.currentTarget)}
              className="cursor-pointer transition-colors hover:text-on-primary hover:underline underline-offset-4"
            >
              রোগ নির্ণয়
            </button>
            <Link
              href="/support#contact"
              className="transition-colors hover:text-on-primary hover:underline underline-offset-4"
            >
              যোগাযোগ
            </Link>
          </nav>

          {/* Right: Truthful payment badge + Copyright */}
          <div className="flex flex-col items-center gap-2 md:items-end">
            <span className="inline-flex h-7 items-center rounded-full border border-white/20 bg-white/10 px-3 text-[11px] font-semibold text-white">
              ক্যাশ অন ডেলিভারি (COD)
            </span>
            <p className="text-[11px] text-on-primary/70 sm:text-xs">
              {SITE_CONFIG.copyright}
            </p>
          </div>
        </div>
      </Container>
    </footer>
  );
}
