"use client";

import Link from "next/link";
import { ArrowRight, Bug, Camera, Droplets, Leaf, Sparkles } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { usePhotoScan } from "@/features/plant-check/PhotoScanProvider";

const COMMON_PROBLEMS = [
  {
    icon: Leaf,
    tag: "পাতার রোগ",
    title: "পাতায় হলুদ বা বাদামি দাগ",
    description: "মরিচ, টমেটো বা লেবু গাছের পাতায় দাগ ছড়ালে দ্রুত ছবি তুলে কারণ যাচাই করুন।",
    guideHref: "/guides/lotar-patay-dag",
  },
  {
    icon: Sparkles,
    tag: "ভাইরাস / পোকা",
    title: "পাতা কুঁকড়ে যাওয়া",
    description: "নতুন কচি পাতা কোঁকড়ালে মাকড় বা রস-শোষক পোকার আক্রমণ হতে পারে।",
    guideHref: "/guides/chadbagane-morich-chash",
  },
  {
    icon: Droplets,
    tag: "মাটি ও পানি",
    title: "টবের গোড়া পচা ও ছত্রাক",
    description: "অতিরিক্ত পানি জমে মাটিতে সাদা ছত্রাক বা শিকড় পচার লক্ষণ দেখা দিলে।",
    guideHref: "/guides/tobe-gacher-mati",
  },
  {
    icon: Bug,
    tag: "পোকামাকড়",
    title: "সাদা পোকা ও মিলিবাগ",
    description: "ডাল ও পাতার নিচে সাদা তুলার মতো পোকা জমলে প্রাথমিক করণীয় জানুন।",
    guideHref: "/guides",
  },
] as const;

/**
 * Symptom quick-check cards with direct AI photo scan & guide links.
 */
export function CommonProblemsSection() {
  const { openScanModal } = usePhotoScan();

  return (
    <section aria-labelledby="common-problems-heading" className="py-8 sm:py-10">
      <Container>
        <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div className="space-y-1">
            <h2 id="common-problems-heading" className="section-heading">
              গাছের সাধারণ সমস্যা? ছবি দিয়ে যাচাই করুন
            </h2>
            <p className="text-sm text-foreground-muted sm:text-base">
              লক্ষণ মিলিয়ে গাইড পড়ুন অথবা সরাসরি পাতার ছবি স্ক্যান করুন।
            </p>
          </div>

          <button
            type="button"
            onClick={(e) => openScanModal(e.currentTarget)}
            className="group inline-flex min-h-10 shrink-0 cursor-pointer items-center gap-2 self-start rounded-full bg-primary px-4 py-2 text-sm font-semibold text-on-primary shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:bg-primary-hover active:scale-95 sm:self-auto"
          >
            <Camera className="h-4 w-4" aria-hidden="true" />
            <span>এখনই স্ক্যান করুন</span>
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {COMMON_PROBLEMS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="group flex flex-col justify-between rounded-xl border border-border bg-surface p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-xs sm:p-5"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-surface-muted text-primary">
                      <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                    </span>
                    <span className="rounded-full bg-background px-2.5 py-0.5 text-[11px] font-medium text-foreground-muted border border-border">
                      {item.tag}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-foreground">
                    {item.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-foreground-muted sm:text-sm">
                    {item.description}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={(e) => openScanModal(e.currentTarget)}
                    className="cursor-pointer text-primary hover:underline underline-offset-4"
                  >
                    ছবি দিন
                  </button>
                  <Link
                    href={item.guideHref}
                    className="inline-flex items-center gap-1 text-foreground-muted hover:text-primary"
                  >
                    <span>গাইড</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
