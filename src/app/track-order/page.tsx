import type { Metadata } from "next";
import { Suspense } from "react";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { Container } from "@/components/ui/Container";
import { TrackOrderClient } from "@/features/orders/TrackOrderClient";
import { getStorefrontConfig } from "@/lib/api";

export const metadata: Metadata = {
  title: "অর্ডার ট্র্যাক ও রিটার্ন | কৃষিসেবা",
  description:
    "অর্ডার নম্বর ও মোবাইল নম্বর দিয়ে আপনার কৃষিসেবা অর্ডারের সর্বশেষ অবস্থা জানুন অথবা রিটার্ন ও এক্সচেঞ্জ অনুরোধ করুন।",
};

export default async function TrackOrderPage() {
  const { categories, settings } = await getStorefrontConfig();

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1 py-8 sm:py-12">
        <Container className="space-y-6">
          <div className="max-w-2xl">
            <h1 className="text-2xl font-bold text-foreground sm:text-3xl">
              অর্ডার ট্র্যাক ও রিটার্ন
            </h1>
            <p className="mt-1.5 text-sm text-foreground-muted sm:text-base">
              আপনার অর্ডার নম্বর এবং অর্ডারে ব্যবহৃত মোবাইল নম্বর দিয়ে ডেলিভারির অবস্থা দেখুন ও প্রয়োজনে রিটার্ন/এক্সচেঞ্জ অনুরোধ করুন।
            </p>
          </div>

          <Suspense
            fallback={
              <div className="h-36 animate-pulse rounded-2xl border border-border bg-surface" />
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
