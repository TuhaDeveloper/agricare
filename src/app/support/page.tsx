import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  ChevronRight,
  Clock,
  Mail,
  MapPin,
  Package,
  Phone,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { Container } from "@/components/ui/Container";
import { getShippingMethods, getStorefrontConfig } from "@/lib/api";
import { toBengaliNumber } from "@/lib/format";
import { normalizePhoneForTel } from "@/lib/seo";
import { SITE_CONFIG } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "সহায়তা ও যোগাযোগ",
  description: "ডেলিভারি, রিটার্ন নীতি এবং চাষঘর সহায়তা ও যোগাযোগের তথ্য।",
  alternates: {
    canonical: "/support",
  },
};

export default async function SupportPage() {
  const [storefront, shippingMethods] = await Promise.all([
    getStorefrontConfig(),
    getShippingMethods(),
  ]);

  const phoneDisplay =
    storefront.settings.support_phone?.trim() || SITE_CONFIG.contact.phoneDisplay;
  const phoneHref = normalizePhoneForTel(phoneDisplay);
  const email =
    storefront.settings.support_email?.trim() || SITE_CONFIG.contact.email;
  const address =
    storefront.settings.support_address?.trim() || SITE_CONFIG.contact.locationBn;
  const codEnabled = storefront.settings.cod_enabled !== "0";

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader announcementText={storefront.settings.announcement_text} />

      <main className="flex-1 pb-12">
        {/* Compact Clean Header */}
        <section className="border-b border-border/70 bg-[#FAF8F3] py-4 sm:py-6">
          <Container>
            <div className="flex items-center justify-between gap-4">
              <div className="space-y-0.5">
                <p className="text-xs font-semibold text-accent-warm">সাহায্য কেন্দ্র</p>
                <h1 className="text-xl font-extrabold tracking-tight text-foreground sm:text-2xl lg:text-[1.9rem]">
                  সহায়তা ও যোগাযোগ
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
                <span className="font-semibold text-foreground">সহায়তা</span>
              </nav>
            </div>
          </Container>
        </section>

        <Container className="space-y-6 pt-6 sm:space-y-8 sm:pt-8">
          {/* 3 Quick Contact Cards */}
          <section
            id="contact"
            aria-label="যোগাযোগের মাধ্যম"
            className="grid grid-cols-1 gap-4 sm:grid-cols-3"
          >
            <a
              href={`tel:${phoneHref}`}
              className="group flex items-start gap-3.5 rounded-2xl border border-border bg-surface p-5 shadow-[0_2px_10px_rgba(24,44,34,0.03)] transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
            >
              <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#FBF1DF] text-[#9A6A1F] transition-colors group-hover:bg-primary group-hover:text-on-primary">
                <Phone className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0 space-y-0.5">
                <p className="text-xs font-semibold text-foreground-muted">ফোন হেল্পলাইন</p>
                <p className="truncate text-base font-extrabold text-foreground group-hover:text-primary">
                  {phoneDisplay}
                </p>
                <p className="text-[11px] text-foreground-muted">
                  সরাসরি কল করতে ক্লিক করুন
                </p>
              </div>
            </a>

            <a
              href={`mailto:${email}`}
              className="group flex items-start gap-3.5 rounded-2xl border border-border bg-surface p-5 shadow-[0_2px_10px_rgba(24,44,34,0.03)] transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
            >
              <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#FBF1DF] text-[#9A6A1F] transition-colors group-hover:bg-primary group-hover:text-on-primary">
                <Mail className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0 space-y-0.5">
                <p className="text-xs font-semibold text-foreground-muted">ইমেইল সাপোর্ট</p>
                <p className="truncate text-sm font-extrabold text-foreground group-hover:text-primary sm:text-base">
                  {email}
                </p>
                <p className="text-[11px] text-foreground-muted">
                  ২৪ ঘণ্টার মধ্যে উত্তর
                </p>
              </div>
            </a>

            <div className="flex items-start gap-3.5 rounded-2xl border border-border bg-surface p-5 shadow-[0_2px_10px_rgba(24,44,34,0.03)]">
              <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#FBF1DF] text-[#9A6A1F]">
                <MapPin className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0 space-y-0.5">
                <p className="text-xs font-semibold text-foreground-muted">অফিস ও অবস্থান</p>
                <p className="text-base font-extrabold text-foreground">
                  {address}
                </p>
                <p className="text-[11px] text-foreground-muted">
                  বাংলাদেশ
                </p>
              </div>
            </div>
          </section>

          {/* Delivery & Returns 2-Column Section */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {/* Delivery Card */}
            <section
              id="delivery"
              className="space-y-4 rounded-2xl border border-border bg-surface p-5 shadow-[0_2px_10px_rgba(24,44,34,0.03)] sm:p-6"
            >
              <div className="flex items-center gap-3">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#EAF4ED] text-primary">
                  <Truck className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-lg font-extrabold text-foreground">
                    ডেলিভারি তথ্য
                  </h2>
                  <p className="text-xs text-foreground-muted">
                    সারা দেশে নিরাপদ ও দ্রুত হোম ডেলিভারি
                  </p>
                </div>
              </div>

              <div className="space-y-2.5 text-sm">
                {shippingMethods.length > 0 ? (
                  shippingMethods.map((method, idx) => (
                    <div
                      key={method.id}
                      className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-4 py-3 ${
                        idx === 0
                          ? "border-[#EDE3CE] bg-[#FBF7EE]"
                          : "border-border bg-surface-tint"
                      }`}
                    >
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2 text-foreground">
                          {idx === 0 ? (
                            <Clock
                              className="h-4 w-4 text-[#B88424]"
                              aria-hidden="true"
                            />
                          ) : (
                            <Package
                              className="h-4 w-4 text-primary"
                              aria-hidden="true"
                            />
                          )}
                          <span className="font-semibold">{method.name_bn}</span>
                        </div>
                        {method.free_shipping_min_bdt ? (
                          <p className="pl-6 text-[11px] text-foreground-muted">
                            ৳ {toBengaliNumber(method.free_shipping_min_bdt)}+ অর্ডারে ফ্রি ডেলিভারি
                          </p>
                        ) : null}
                      </div>
                      <span className="font-bold text-primary">
                        {method.estimated_days_text} · ৳{" "}
                        {toBengaliNumber(method.base_fee_bdt)}
                      </span>
                    </div>
                  ))
                ) : (
                  <>
                    <div className="flex items-center justify-between rounded-xl border border-[#EDE3CE] bg-[#FBF7EE] px-4 py-3">
                      <div className="flex items-center gap-2 text-foreground">
                        <Clock className="h-4 w-4 text-[#B88424]" aria-hidden="true" />
                        <span className="font-semibold">ঢাকা সিটির ভেতরে</span>
                      </div>
                      <span className="font-bold text-primary">২৪–৪৮ ঘণ্টা · ৳ ৬০</span>
                    </div>

                    <div className="flex items-center justify-between rounded-xl border border-border bg-surface-tint px-4 py-3">
                      <div className="flex items-center gap-2 text-foreground">
                        <Package className="h-4 w-4 text-primary" aria-hidden="true" />
                        <span className="font-semibold">ঢাকার বাইরে সারা দেশ</span>
                      </div>
                      <span className="font-bold text-primary">২–৪ দিন · ৳ ১২০</span>
                    </div>
                  </>
                )}
              </div>

              <p className="flex items-center gap-2 text-xs text-foreground-muted">
                <ShieldCheck className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                <span>
                  {codEnabled
                    ? "সকল অর্ডারেই ক্যাশ অন ডেলিভারি (COD) সুবিধা উপলব্ধ।"
                    : "পেমেন্ট সংক্রান্ত তথ্যের জন্য আমাদের সাপোর্টে যোগাযোগ করুন।"}
                </span>
              </p>
            </section>

            {/* Returns Card */}
            <section
              id="returns"
              className="space-y-4 rounded-2xl border border-border bg-surface p-5 shadow-[0_2px_10px_rgba(24,44,34,0.03)] sm:p-6"
            >
              <div className="flex items-center gap-3">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#EAF4ED] text-primary">
                  <RotateCcw className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-lg font-extrabold text-foreground">
                    রিটার্ন ও এক্সচেঞ্জ নীতি
                  </h2>
                  <p className="text-xs text-foreground-muted">
                    ৭ দিনের সহজ ও ঝামেলামুক্ত রিটার্ন
                  </p>
                </div>
              </div>

              <ul className="space-y-2.5 text-sm leading-relaxed text-foreground/90">
                <li className="flex items-start gap-2.5">
                  <span
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary"
                    aria-hidden="true"
                  />
                  <span>
                    ডেলিভারির সময় কোনো পণ্য ক্ষতিগ্রস্ত বা ভুল হলে <strong>৭ দিনের মধ্যে</strong> ছবি সহ আমাদের জানান।
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary"
                    aria-hidden="true"
                  />
                  <span>
                    যাচাই শেষে সম্পূর্ণ বিনামূল্যে নতুন পণ্য পরিবর্তন করে দেওয়া হবে।
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary"
                    aria-hidden="true"
                  />
                  <span>
                    অর্ডারের বর্তমান অবস্থা জানতে{" "}
                    <Link
                      href="/track-order"
                      className="font-bold text-primary underline underline-offset-4"
                    >
                      অর্ডার ট্র্যাক করুন
                    </Link>
                    ।
                  </span>
                </li>
              </ul>
            </section>
          </div>

          {/* Dark Forest Green Helper CTA */}
          <section className="flex flex-col items-start justify-between gap-4 rounded-2xl bg-[#163829] p-6 text-white sm:flex-row sm:items-center sm:p-8">
            <div className="space-y-1">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#A8E6A3]">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>ফ্রি AI সহায়তা</span>
              </span>
              <h2 className="text-xl font-extrabold text-white sm:text-2xl">
                গাছের রোগ বা যত্ন নিয়ে দ্রুত উত্তর চান?
              </h2>
              <p className="text-sm text-white/80">
                পাতার ছবি তুলেই কয়েক সেকেন্ডে সম্ভাব্য সমস্যা ও করণীয় জানুন।
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <Link
                href="/track-order"
                className="inline-flex min-h-10.5 items-center rounded-full border border-white/30 bg-white/10 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-white/20"
              >
                অর্ডার ট্র্যাক
              </Link>
              <Link
                href="/#plant-check-banner"
                className="group inline-flex min-h-10.5 items-center gap-2 rounded-full bg-[#FAF7F2] px-5 py-2 text-sm font-bold text-primary transition-all hover:bg-white"
              >
                <span>ফ্রি রোগ নির্ণয়</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </section>
        </Container>
      </main>

      <SiteFooter
        categories={storefront.categories}
        settings={storefront.settings}
      />
    </div>
  );
}
