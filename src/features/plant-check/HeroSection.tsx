"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Camera, Leaf, ShieldCheck, Sparkles } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { usePhotoScan } from "@/features/plant-check/PhotoScanProvider";
import type { StorefrontBanner } from "@/lib/api";

interface HeroSectionProps {
  banner?: StorefrontBanner;
}

/**
 * Full-bleed editorial hero driven by dynamic banner config from Laravel.
 */
export function HeroSection({ banner }: HeroSectionProps) {
  const { openScanModal } = usePhotoScan();

  const badge = banner?.badge_text ?? "আপনার শখের বাগানের যত্নে, সবকিছু এক জায়গায়";
  const title = banner?.title_bn ?? "আপনার ছাদেই গড়ে উঠুক সবুজের পৃথিবী।";
  const subtitle =
    banner?.subtitle_bn ??
    "টব, বীজ, মাটি থেকে শুরু করে গাছের পরিচর্যার প্রয়োজনীয় সবকিছু এখন এক জায়গায়।";
  const primaryLabel = banner?.primary_cta_label ?? "কেনাকাটা করুন";
  const primaryHref = banner?.primary_cta_href ?? "/shop";
  const secondaryLabel = banner?.secondary_cta_label ?? "গাছের সমস্যা জানুন";
  const secondaryHref = banner?.secondary_cta_href ?? "#plant-check";
  const imageUrl = banner?.image_url ?? "/images/hero-leaf-scan.jpg";

  return (
    <section id="plant-check" className="pt-3 pb-6 sm:pt-5 sm:pb-8">
      <Container>
        <div className="relative min-h-[340px] overflow-hidden rounded-2xl border border-border bg-primary shadow-sm sm:min-h-[440px] lg:min-h-[480px]">
          <Image
            src={imageUrl}
            alt="হাতে ধরা স্মার্টফোনের ক্যামেরায় মরিচ গাছের পাতার রোগ পরীক্ষার দৃশ্য"
            fill
            priority
            sizes="(max-width: 1200px) 100vw, 1200px"
            className="object-cover object-center"
          />

          <div
            className="absolute inset-0 bg-gradient-to-r from-[#13281D]/92 via-[#1A3828]/78 to-[#1A3828]/30"
            aria-hidden="true"
          />

          <div className="relative z-10 grid h-full min-h-[340px] grid-cols-1 items-center gap-6 px-4 py-7 sm:min-h-[440px] sm:gap-8 sm:px-10 sm:py-10 lg:min-h-[480px] lg:grid-cols-12 lg:px-12">
            <div className="space-y-5 lg:col-span-7">
              {badge ? (
                <span className="glass-card-dark inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-xs font-medium text-on-primary sm:text-sm">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{badge}</span>
                </span>
              ) : null}

              <h1 className="text-3xl font-bold leading-[1.2] tracking-tight text-on-primary sm:text-4xl lg:text-[2.75rem]">
                {title}
              </h1>

              <p className="max-w-lg text-sm leading-relaxed text-on-primary/85 sm:text-base">
                {subtitle}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                {primaryHref === "#plant-check" ? (
                  <button
                    type="button"
                    onClick={(e) => openScanModal(e.currentTarget)}
                    className="group inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-surface px-6 py-2.5 text-sm font-bold text-primary shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:bg-surface-muted active:scale-95 sm:text-base"
                  >
                    <Camera className="h-4 w-4" aria-hidden="true" />
                    <span>{primaryLabel}</span>
                    <ArrowRight
                      className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </button>
                ) : (
                  <Link
                    href={primaryHref}
                    className="group inline-flex min-h-11 items-center gap-2 rounded-full bg-surface px-6 py-2.5 text-sm font-bold text-primary shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:bg-surface-muted active:scale-95 sm:text-base"
                  >
                    <span>{primaryLabel}</span>
                    <ArrowRight
                      className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </Link>
                )}

                {secondaryLabel ? (
                  secondaryHref === "#plant-check" ? (
                    <button
                      type="button"
                      onClick={(e) => openScanModal(e.currentTarget)}
                      className="glass-card-dark group inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-on-primary transition-all duration-200 hover:-translate-y-0.5 hover:bg-on-primary/20 active:scale-95 sm:text-base"
                    >
                      <Camera className="h-4 w-4" aria-hidden="true" />
                      <span>{secondaryLabel}</span>
                    </button>
                  ) : (
                    <Link
                      href={secondaryHref}
                      className="glass-card-dark group inline-flex min-h-11 items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-on-primary transition-all duration-200 hover:-translate-y-0.5 hover:bg-on-primary/20 active:scale-95 sm:text-base"
                    >
                      <span>{secondaryLabel}</span>
                      <ArrowRight
                        className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </Link>
                  )
                ) : null}
              </div>
            </div>

            <div className="hidden flex-col items-end justify-end gap-3 lg:col-span-5 lg:flex">
              <div className="glass-card-dark flex w-64 items-center gap-3 rounded-xl p-3.5 text-on-primary shadow-md">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-on-primary/15">
                  <Leaf className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-bold">তাৎক্ষণিক পাতার স্ক্যান</p>
                  <p className="text-xs text-on-primary/80">সম্ভাব্য কারণ ও প্রাথমিক করণীয়</p>
                </div>
              </div>

              <div className="glass-card-dark flex w-64 items-center gap-3 rounded-xl p-3.5 text-on-primary shadow-md">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-on-primary/15">
                  <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-bold">পরীক্ষিত বাগান পণ্য</p>
                  <p className="text-xs text-on-primary/80">নিরাপদ ক্যাশ অন ডেলিভারি</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
