import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Suspense } from "react";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { Container } from "@/components/ui/Container";
import { TrackOrderClient } from "@/features/orders/TrackOrderClient";
import { getStorefrontConfig } from "@/lib/api";

export const metadata: Metadata = {
  title: "অর্ডার ট্র্যাক ও রিটার্ন",
  description:
    "অর্ডার নম্বর ও মোবাইল নম্বর দিয়ে আপনার চাষঘর অর্ডারের সর্বশেষ অবস্থা জানুন অথবা রিটার্ন ও এক্সচেঞ্জ অনুরোধ করুন।",
  alternates: {
    canonical: "/track-order",
  },
};

export default async function TrackOrderPage() {
  const { categories, settings } = await getStorefrontConfig();

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />

      <main className="flex-1 pb-12">
        {/* Compact Clean Header */}
        <section className="border-b border-border/70 bg-[#FAF8F3] py-4 sm:py-6">
          <Container>
            <div className="flex items-center justify-between gap-4">
              <div className="space-y-0.5">
                <p className="text-xs font-semibold text-accent-warm">ডেলিভারি অবস্থা</p>
                <h1 className="text-xl font-extrabold tracking-tight text-foreground sm:text-2xl lg:text-[1.9rem]">
                  অর্ডার ট্র্যাক ও রিটার্ন
                </h1>
              </div>

              <nav
                aria-label="ব্রেডক্রাম্ব"
                className="hidden items-center gap-1.5 text-xs text-foreground-muted sm:flex"
              >
                <Link href="/" className="transition-colors hover:text-primary">
                  হোম
                </Link>
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="font-semibold text-foreground">অর্ডার ট্র্যাক</span>
              </nav>
            </div>
          </Container>
        </section>

        <Container className="pt-6 sm:pt-8">
          <Suspense
            fallback={
              <div className="h-44 animate-pulse rounded-2xl border border-border bg-surface/70" />
            }
          >
            <TrackOrderClient />
          </Suspense>
        </Container>
      </main>

      <SiteFooter categories={categories} settings={settings} />
    </div>
  );
}
