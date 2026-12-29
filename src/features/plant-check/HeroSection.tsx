"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { usePhotoScan } from "@/features/plant-check/PhotoScanProvider";
import type { StorefrontBanner } from "@/lib/api";

interface HeroSectionProps {
  banner?: StorefrontBanner;
}

/**
 * Full-bleed editorial rooftop hero driven strictly by the dynamic backend hero banner.
 */
export function HeroSection({ banner }: HeroSectionProps) {
  const { openScanModal } = usePhotoScan();

  const badge = banner?.badge_text ?? "ছাদ বাগানের নির্ভরযোগ্য অনলাইন শপ";
  const title = banner?.title_bn ?? "আপনার ছাদেই গড়ে উঠুক সবুজের পৃথিবী";
  const subtitle =
    banner?.subtitle_bn ?? "খাঁটি মাটি, জৈব সার ও গাছের যত্নে আপনার বিশ্বস্ত সঙ্গী";
  const imageUrl =
    banner?.image_url && !banner.image_url.includes("hero-leaf-scan")
      ? banner.image_url
      : "/images/hero-rooftop-garden-v2.jpg";
  const primaryLabel = banner?.primary_cta_label ?? "শপ দেখুন";
  const primaryHref = banner?.primary_cta_href ?? "/shop";

  return (
    <section
      id="plant-check"
      aria-label="প্রধান ব্যানার"
      className="relative w-full overflow-hidden bg-[#123123]"
    >
      <div className="relative min-h-[410px] w-full sm:min-h-[470px] lg:min-h-[540px]">
        <Image
          src={imageUrl}
          alt={title}
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />

        {/* Deep forest-green directional scrim for crisp text legibility */}
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#0E2C1E]/92 via-[#143927]/72 to-[#143927]/15 max-sm:bg-gradient-to-t max-sm:from-[#0E2C1E]/94 max-sm:via-[#143927]/78 max-sm:to-[#143927]/40"
          aria-hidden="true"
        />

        <Container className="relative z-10 flex min-h-[410px] flex-col justify-center py-12 sm:min-h-[470px] sm:py-16 lg:min-h-[540px]">
          <div className="max-w-xl space-y-4 sm:space-y-5">
            {badge ? (
              <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/12 px-3.5 py-1 text-xs font-medium text-white backdrop-blur-sm sm:text-[13px]">
                <span className="h-2 w-2 rounded-full bg-[#A8E6A3]" aria-hidden="true" />
                <span>{badge}</span>
              </span>
            ) : null}

            <h1 className="text-[2rem] font-extrabold leading-[1.18] tracking-tight text-white sm:text-5xl lg:text-[3.5rem]">
              {title}
            </h1>

            <p className="max-w-md text-sm leading-relaxed text-white/85 sm:text-base lg:text-[17px]">
              {subtitle}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href={primaryHref}
                className="group inline-flex min-h-11 items-center gap-2 rounded-full bg-[#FAF7F2] px-6 py-2.5 text-sm font-bold text-primary shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:bg-white active:scale-95 sm:text-[15px]"
              >
                <span>{primaryLabel}</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>

              <button
                type="button"
                onClick={(e) => openScanModal(e.currentTarget)}
                className="inline-flex min-h-11 cursor-pointer items-center gap-2.5 rounded-full border border-white/40 bg-[#1B4332]/55 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#1B4332]/80 active:scale-95 sm:text-[15px]"
              >
                <span>রোগ নির্ণয় করুন</span>
                <span
                  className="h-2.5 w-2.5 rounded-full bg-[#F5D061] shadow-[0_0_8px_rgba(245,208,97,0.8)]"
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>
        </Container>
      </div>
    </section>
  );
}
