import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ChevronRight, RotateCcw, ShieldCheck, Star, Truck } from "lucide-react";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { Container } from "@/components/ui/Container";
import { ProductCard } from "@/components/ui/ProductCard";
import { ProductDetailActions } from "@/features/shop/ProductDetailActions";
import { ProductGallery } from "@/features/shop/ProductGallery";
import { ProductReviewsSection } from "@/features/shop/ProductReviewsSection";
import {
  getCategories,
  getProductBySlug,
  getProducts,
  getPublishedGuides,
} from "@/lib/api";
import { toBengaliNumber } from "@/lib/format";

interface ProductDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const { items } = await getProducts();
  return items.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({
  params,
}: ProductDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const { product } = await getProductBySlug(slug);
  if (!product) {
    return { title: "পণ্য পাওয়া যায়নি" };
  }
  return {
    title: product.name,
    description: product.shortDescription,
  };
}

async function ProductDetailContent({ params }: ProductDetailPageProps) {
  const { slug } = await params;
  const [{ product }, { items: allProducts }, { items: categories }, { items: guides }] =
    await Promise.all([
      getProductBySlug(slug),
      getProducts(),
      getCategories(),
      getPublishedGuides(),
    ]);

  if (!product) {
    notFound();
  }

  const category = categories.find((c) => c.slug === product.categorySlug);
  const relatedProducts = allProducts
    .filter((item) => item.id !== product.id)
    .slice(0, 4);

  const gallery =
    product.galleryImages.length > 0
      ? product.galleryImages
      : [{ url: product.imageUrl, alt: product.imageAlt }];

  return (
    <Container className="space-y-10">
      {/* Breadcrumb */}
      <nav
        aria-label="ব্রেডক্রাম্ব"
        className="flex flex-wrap items-center gap-1.5 text-xs text-foreground-muted sm:text-sm"
      >
        <Link href="/" className="hover:text-primary">
          হোম
        </Link>
        <ChevronRight className="h-4 w-4" aria-hidden="true" />
        <Link href="/shop" className="hover:text-primary">
          দোকান
        </Link>
        {category ? (
          <>
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
            <Link
              href={`/shop?category=${category.slug}`}
              className="hover:text-primary"
            >
              {category.name}
            </Link>
          </>
        ) : null}
        <ChevronRight className="h-4 w-4" aria-hidden="true" />
        <span className="font-medium text-foreground">{product.name}</span>
      </nav>

      {/* Main PDP Grid */}
      <div className="grid grid-cols-1 gap-8 rounded-lg border border-border bg-surface p-4 sm:p-6 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-6">
          <ProductGallery images={gallery} />
        </div>

        <div className="space-y-5 lg:col-span-6">
          <div className="space-y-2 border-b border-border pb-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-foreground-muted">
              <span>ব্র্যান্ড: {product.brand}</span>
              <span>কোড: {product.sku}</span>
            </div>

            <h1 className="text-2xl font-bold leading-snug text-foreground sm:text-3xl">
              {product.name}
            </h1>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1 text-sm text-foreground-muted">
                <Star className="h-4 w-4 fill-amber-500 text-amber-500" aria-hidden="true" />
                <span className="font-semibold text-foreground">
                  {toBengaliNumber(product.rating)}
                </span>
                <span>({toBengaliNumber(product.reviewCount)}টি রিভিউ)</span>
              </div>
              <span className="text-border">|</span>
              <span
                className={`text-xs font-semibold ${
                  product.stockCount > 0 ? "text-primary" : "text-danger"
                }`}
              >
                {product.stockCount > 0 ? "স্টকে আছে" : "স্টক শেষ"}
              </span>
            </div>

            <p className="pt-1 text-sm text-foreground-muted sm:text-base">
              {product.shortDescription}
            </p>
          </div>

          <ProductDetailActions product={product} />

          {/* Delivery & Assurance Box */}
          <div className="grid grid-cols-1 gap-2.5 rounded-lg border border-border bg-background p-3.5 text-xs text-foreground-muted sm:grid-cols-3 sm:text-xs">
            <div className="flex items-center gap-2">
              <Truck className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
              <span>ঢাকায় ২৪–৪৮ ঘণ্টা, সারা দেশে ২–৪ দিনে ডেলিভারি</span>
            </div>
            <div className="flex items-center gap-2">
              <RotateCcw className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
              <span>ক্ষতিগ্রস্ত পণ্যে ৭ দিনের সহজ রিটার্ন</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
              <span>পণ্য হাতে পেয়ে টাকা পরিশোধ (COD)</span>
            </div>
          </div>
        </div>
      </div>

      {/* Product Specifications & Suitability */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded-lg border border-border bg-surface p-5 lg:col-span-8">
          <h2 className="mb-3 text-lg font-bold text-foreground">
            পণ্যের বিবরণ ও ব্যবহারবিধি
          </h2>
          <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-foreground-muted sm:text-base">
            {product.details.map((detail) => (
              <li key={detail}>{detail}</li>
            ))}
          </ul>
        </section>

        <section className="rounded-lg border border-border bg-surface p-5 lg:col-span-4">
          <h2 className="mb-3 text-lg font-bold text-foreground">উপযোগী বাগান</h2>
          <div className="flex flex-wrap gap-2">
            {product.cropTypes.map((crop) => (
              <span
                key={crop}
                className="rounded-md border border-border bg-background px-3 py-1 text-xs font-medium text-foreground"
              >
                {crop}
              </span>
            ))}
          </div>

          {guides.length > 0 ? (
            <div className="mt-5 border-t border-border pt-4">
              <h3 className="mb-2 text-sm font-bold text-foreground">
                সংশ্লিষ্ট বাগান গাইড
              </h3>
              <ul className="space-y-1.5">
                {guides.slice(0, 2).map((guide) => (
                  <li key={guide.id}>
                    <Link
                      href={`/guides/${guide.slug}`}
                      className="text-xs font-medium text-primary hover:underline underline-offset-4"
                    >
                      {guide.title} →
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </section>
      </div>

      {/* Customer Reviews */}
      <ProductReviewsSection slug={product.slug} initialReviews={product.reviews} />

      {/* Related Products */}
      {relatedProducts.length > 0 ? (
        <section aria-labelledby="related-products-heading" className="pt-2">
          <h2 id="related-products-heading" className="section-heading mb-4">
            আরও প্রয়োজনীয় পণ্য
          </h2>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
            {relatedProducts.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      ) : null}
    </Container>
  );
}

export default function ProductDetailPage({ params }: ProductDetailPageProps) {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      <main className="flex-1 py-6 sm:py-8">
        <Suspense
          fallback={
            <Container className="py-8">
              <div className="h-80 animate-pulse rounded-lg bg-surface-muted" />
            </Container>
          }
        >
          <ProductDetailContent params={params} />
        </Suspense>
      </main>

      <SiteFooter />
    </div>
  );
}
