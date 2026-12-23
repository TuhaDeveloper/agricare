import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronRight } from "lucide-react";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { Container } from "@/components/ui/Container";
import { getCategories, getProducts } from "@/lib/api";
import { toBengaliNumber } from "@/lib/format";

export const metadata: Metadata = {
  title: "ক্যাটাগরি — চাষঘর",
  description:
    "মাটির টব, জৈব সার, বাগানের সরঞ্জাম, জৈব কীটনাশক, চারা ও বীজ এবং ইনডোর প্ল্যান্ট — সব ক্যাটাগরি এক জায়গায়।",
};

const CATEGORY_DESCRIPTIONS: Record<string, string> = {
  pots: "ছাদবাগান ও ইনডোর গাছের জন্য টেকসই পোড়ামাটি ও আধুনিক সিরামিক টব।",
  soil: "খাঁটি ভার্মি কম্পোস্ট, কোকোপিট ও ঝরঝরে রেডি জৈব পটিং মিক্স।",
  tools: "বাগান পরিচর্যায় মরিচারোধী কাঁচি, ট্রাওয়েল ও প্রয়োজনীয় সরঞ্জাম।",
  "care-kits": "পাতার ছত্রাক ও পোকা দমনে ১০০% জৈব নিম অয়েল ও কেয়ার কীট।",
  seeds: "উচ্চ অঙ্কুরোদগম ক্ষমতাযুক্ত সবজি, ফুলের বীজ ও সতেজ নার্সারি চারা।",
  indoor: "ঘর ও ডেস্কের সৌন্দর্য বাড়াতে কম যত্নের আকর্ষণীয় ইনডোর প্ল্যান্ট।",
};

export default async function CategoriesPage() {
  const [{ items: categories }, { items: products }] = await Promise.all([
    getCategories(),
    getProducts(),
  ]);

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />

      <main className="flex-1">
        {/* Clean Editorial Header */}
        <section className="border-b border-border/80 bg-[#FAF8F3] py-6 sm:py-8">
          <Container>
            <nav
              aria-label="ব্রেডক্রাম্ব"
              className="mb-3 flex items-center gap-1.5 text-xs text-foreground-muted"
            >
              <Link href="/" className="transition-colors hover:text-primary">
                হোম
              </Link>
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="font-semibold text-foreground">ক্যাটাগরি</span>
            </nav>

            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-accent-warm sm:text-[13px]">
                  চাষঘরের সংগ্রহ
                </p>
                <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl lg:text-[2.2rem]">
                  ক্যাটাগরি অনুযায়ী খুঁজুন
                </h1>
                <p className="max-w-xl text-sm text-foreground-muted sm:text-[15px]">
                  আপনার ছাদ বা বারান্দা বাগানের প্রয়োজন অনুযায়ী ক্যাটাগরি বেছে নিয়ে সরাসরি পণ্য দেখুন।
                </p>
              </div>

              <Link
                href="/shop"
                className="group inline-flex min-h-10 w-fit shrink-0 items-center gap-2 rounded-full bg-primary px-5 py-2 text-xs font-semibold text-on-primary shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:bg-primary-hover sm:text-sm"
              >
                <span>সব পণ্য দেখুন</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </Container>
        </section>

        {/* Circular Category Grid + Rich Cards */}
        <section className="py-8 sm:py-10 lg:py-12">
          <Container className="space-y-10">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
              {categories.map((category) => {
                const catCount = products.filter(
                  (p) => p.categorySlug === category.slug
                ).length;
                const description =
                  category.description ||
                  CATEGORY_DESCRIPTIONS[category.slug] ||
                  "বাগানের প্রয়োজনীয় ও পরীক্ষিত পণ্যের সংগ্রহ।";

                return (
                  <Link
                    key={category.id}
                    href={`/shop?category=${category.slug}`}
                    className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface p-3 shadow-[0_2px_10px_rgba(24,44,34,0.03)] transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md sm:p-4"
                  >
                    <div className="flex items-center gap-4">
                      <div
                        className="relative h-24 w-24 shrink-0 overflow-hidden rounded-full border border-border/80 bg-surface-tint sm:h-26 sm:w-26"
                      >
                        <Image
                          src={category.imageUrl}
                          alt={category.imageAlt}
                          fill
                          sizes="104px"
                          className="object-cover transition-transform duration-300 group-hover:scale-108"
                        />
                      </div>

                      <div className="min-w-0 flex-1 space-y-1.5">
                        <span className="inline-block rounded-full border border-border/80 bg-surface-tint px-2.5 py-0.5 text-[11px] font-semibold text-primary">
                          {toBengaliNumber(catCount)}টি পণ্য
                        </span>
                        <h2 className="truncate text-lg font-extrabold text-foreground transition-colors group-hover:text-primary sm:text-xl">
                          {category.name}
                        </h2>
                      </div>
                    </div>

                    <p className="mt-3.5 flex-1 text-xs leading-relaxed text-foreground-muted sm:text-sm">
                      {description}
                    </p>

                    <div className="mt-4 flex items-center justify-between border-t border-border/80 pt-3 text-xs font-bold text-primary sm:text-sm">
                      <span>পণ্যগুলো দেখুন</span>
                      <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-surface-tint transition-colors group-hover:bg-primary group-hover:text-on-primary">
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>

            {/* Subtle Bottom CTA Card */}
            <div className="flex flex-col items-start justify-between gap-4 rounded-2xl bg-[#163829] p-6 text-white sm:flex-row sm:items-center sm:p-8">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-[#A8E6A3]">
                  ফ্রি AI সহায়তা
                </p>
                <h2 className="text-xl font-extrabold text-white sm:text-2xl">
                  গাছের কোন পণ্যটি দরকার বুঝতে পারছেন না?
                </h2>
                <p className="text-sm text-white/80">
                  পাতার ছবি আপলোড করে তাৎক্ষণিক রোগ নির্ণয় ও সঠিক সমাধান জানুন।
                </p>
              </div>
              <Link
                href="/#plant-check-banner"
                className="group inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full bg-[#FAF7F2] px-6 py-2.5 text-sm font-bold text-primary transition-all duration-200 hover:-translate-y-0.5 hover:bg-white"
              >
                <span>ফ্রি রোগ নির্ণয় করুন</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </Container>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
