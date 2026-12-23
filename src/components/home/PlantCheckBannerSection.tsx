"use client";

import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { usePhotoScan } from "@/features/plant-check/PhotoScanProvider";

const SCAN_STEPS = [
  "পাতার ছবি তুলুন",
  "রোগ শনাক্ত করুন",
  "সমাধান ও সঠিক ওষুধ জানুন",
] as const;

/**
 * Full-bleed dark forest-green AI Plant Disease Detection banner matching the design.
 */
export function PlantCheckBannerSection() {
  const { openScanModal } = usePhotoScan();

  return (
    <section
      id="plant-check-banner"
      aria-labelledby="plant-check-banner-heading"
      className="relative w-full overflow-hidden bg-[#143728] text-white"
    >
      {/* Subtle botanical leaf texture backdrop */}
      <Image
        src="/images/hero-leaf-scan.jpg"
        alt=""
        fill
        aria-hidden="true"
        sizes="100vw"
        className="object-cover object-center opacity-20 mix-blend-luminosity"
      />
      <div
        className="absolute inset-0 bg-gradient-to-r from-[#0F2C1F]/95 via-[#143728]/88 to-[#0F2C1F]/80"
        aria-hidden="true"
      />

      <Container className="relative z-10 py-10 sm:py-12 lg:py-0">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left Copy & 3-Step List */}
          <div className="space-y-5 lg:col-span-6 lg:py-14">
            <h2
              id="plant-check-banner-heading"
              className="text-2xl font-extrabold leading-[1.28] text-white sm:text-3xl lg:text-[2.1rem]"
            >
              গাছের কোনো সমস্যা?
              <br />
              এখনই রোগ নির্ণয় করুন
            </h2>

            <ol className="space-y-2 text-sm text-white/85 sm:text-base">
              {SCAN_STEPS.map((step, index) => (
                <li key={step} className="flex items-center gap-2.5">
                  <span className="font-bold text-white/95">
                    {index === 0 ? "১." : index === 1 ? "২." : "৩."}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>

            <div className="pt-1">
              <button
                type="button"
                onClick={(e) => openScanModal(e.currentTarget)}
                className="group inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-[#FAF7F2] px-6 py-2.5 text-sm font-bold text-primary shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:bg-white active:scale-95 sm:text-[15px]"
              >
                <span>ফ্রি চেক করুন</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>

          {/* Right Realistic Smartphone Scan Mockup + Floating Diagnosis Card */}
          <div className="relative flex items-end justify-center pt-2 lg:col-span-6 lg:justify-end lg:pt-8">
            <div className="relative flex items-end">
              {/* Phone Frame */}
              <div className="relative z-10 h-[250px] w-[190px] overflow-hidden rounded-t-[2rem] border-x-[6px] border-t-[6px] border-[#0E1E16] bg-[#1F3F2E] shadow-2xl sm:h-[290px] sm:w-[225px]">
                {/* Notch bar */}
                <div className="absolute top-2 left-1/2 z-20 h-1.5 w-14 -translate-x-1/2 rounded-full bg-[#0E1E16]/80" />
                <Image
                  src="/images/guide-leaf-spot.jpg"
                  alt="ফোনের ক্যামেরায় গাছের পাতা স্ক্যান করার দৃশ্য"
                  fill
                  sizes="225px"
                  className="object-cover"
                />
                {/* Viewfinder scan corners */}
                <div
                  className="pointer-events-none absolute inset-x-7 top-12 bottom-10"
                  aria-hidden="true"
                >
                  <span className="absolute top-0 left-0 h-5 w-5 rounded-tl-md border-t-2 border-l-2 border-white/90" />
                  <span className="absolute top-0 right-0 h-5 w-5 rounded-tr-md border-t-2 border-r-2 border-white/90" />
                  <span className="absolute bottom-0 left-0 h-5 w-5 rounded-bl-md border-b-2 border-l-2 border-white/90" />
                  <span className="absolute right-0 bottom-0 h-5 w-5 rounded-br-md border-r-2 border-b-2 border-white/90" />
                  <div className="absolute top-1/2 right-0 left-0 h-[1.5px] bg-[#A8E6A3]/90 shadow-[0_0_8px_rgba(168,230,163,0.9)]" />
                </div>
              </div>

              {/* Floating Diagnosis Result Card */}
              <div className="relative z-20 -ml-10 mb-5 w-[165px] overflow-hidden rounded-2xl border border-white/30 bg-[#1B3B2B]/95 p-2 shadow-2xl backdrop-blur-md sm:-ml-12 sm:mb-7 sm:w-[195px] sm:p-2.5">
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-white">
                  <Image
                    src="/images/guide-leaf-spot.jpg"
                    alt="শনাক্তকৃত পাতার ছত্রাক রোগ"
                    fill
                    sizes="180px"
                    className="object-cover"
                  />
                </div>
                <div className="space-y-0.5 px-1 pt-2 pb-1 text-left">
                  <p className="text-xs font-bold text-white sm:text-sm">
                    পাতার ছত্রাক রোগ
                  </p>
                  <p className="text-[11px] text-white/80 sm:text-xs">
                    সমাধান: নিম অয়েল স্প্রে
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
