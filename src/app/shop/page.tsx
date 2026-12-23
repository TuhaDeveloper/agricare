import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Suspense } from "react";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { Container } from "@/components/ui/Container";
import { ShopCatalog } from "@/features/shop/ShopCatalog";
import { getCategories, getProducts } from "@/lib/api";

export const metadata: Metadata = {
  title: "শপ — বাগানের প্রয়োজনীয় পণ্য",
  description:
    "ছাদবাগান ও ঘরোয়া বাগানের প্রয়োজনীয় মাটির টব, খাঁটি জৈব সার, বীজ, চারা ও পরিচর্যার সরঞ্জাম।",
};

interface ShopPageProps {
  searchParams: Promise<{ category?: string; q?: string; garden?: string }>;
}

async function ShopCatalogLoader({ searchParams }: ShopPageProps) {
  const [{ category, q, garden }, productsResult, categoriesResult] = await Promise.all([
    searchParams,
    getProducts(),
    getCategories(),
  ]);

  return (
    <ShopCatalog
      key={`${category ?? "all"}-${q ?? ""}-${garden ?? ""}`}
      products={productsResult.items}
      categories={categoriesResult.items}
      initialCategory={category}
      initialQuery={q}
      initialGarden={garden}
    />
  );
}

export default function ShopPage({ searchParams }: ShopPageProps) {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />

      <main className="flex-1">
        {/* Ultra-clean Compact Header (Desktop & Mobile) */}
        <section className="border-b border-border/70 bg-[#FAF8F3] py-3.5 sm:py-5">
          <Container>
            <div className="flex items-center justify-between gap-4">
              <h1 className="text-xl font-extrabold tracking-tight text-foreground sm:text-2xl lg:text-[1.75rem]">
                বাগান সামগ্রী
              </h1>

              <nav
                aria-label="ব্রেডক্রাম্ব"
                className="hidden items-center gap-1.5 text-xs text-foreground-muted sm:flex"
              >
                <Link href="/" className="transition-colors hover:text-primary">
                  হোম
                </Link>
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="font-semibold text-foreground">শপ</span>
              </nav>
            </div>
          </Container>
        </section>

        {/* Main Catalog */}
        <section className="py-4 sm:py-6 lg:py-8">
          <Container>
            <Suspense
              fallback={
                <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
                  {Array.from({ length: 8 }).map((_, idx) => (
                    <div
                      key={idx}
                      className="h-72 animate-pulse rounded-2xl border border-border bg-surface/70"
                    />
                  ))}
                </div>
              }
            >
              <ShopCatalogLoader searchParams={searchParams} />
            </Suspense>
          </Container>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
