import type { Metadata } from "next";
import { Suspense } from "react";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { Container } from "@/components/ui/Container";
import { ShopCatalog } from "@/features/shop/ShopCatalog";
import { getCategories, getProducts } from "@/lib/api";

export const metadata: Metadata = {
  title: "দোকান",
  description: "ছাদবাগান ও ঘরোয়া বাগানের প্রয়োজনীয় মাটির টব, প্রস্তুত মাটি ও পরিচর্যার সরঞ্জাম।",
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
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1 py-8 sm:py-10">
        <Container>
          <div className="mb-6 space-y-1.5">
            <h1 className="hero-heading">বাগানের প্রয়োজনীয় পণ্য</h1>
            <p className="text-base text-foreground-muted">
              ক্যাটাগরি ও দাম অনুযায়ী আপনার প্রয়োজনীয় বাগানের পণ্য বেছে নিন।
            </p>
          </div>
          <Suspense
            fallback={
              <div className="h-64 animate-pulse rounded-2xl bg-surface-muted" />
            }
          >
            <ShopCatalogLoader searchParams={searchParams} />
          </Suspense>
        </Container>
      </main>
      <SiteFooter />
    </div>
  );
}
