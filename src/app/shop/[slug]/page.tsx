import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft, ArrowRight, MessageSquare, Star } from "lucide-react";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { JsonLd } from "@/components/seo/JsonLd";
import { Container } from "@/components/ui/Container";
import { ProductCard } from "@/components/ui/ProductCard";
import { ProductDetailActions } from "@/features/shop/ProductDetailActions";
import { ProductDetailTabs } from "@/features/shop/ProductDetailTabs";
import { ProductGallery } from "@/features/shop/ProductGallery";
import {
  getCategories,
  getProductBySlug,
  getProducts,
  getPublishedGuides,
} from "@/lib/api";
import { toBengaliNumber } from "@/lib/format";
import {
  absoluteUrl,
  buildBreadcrumbSchema,
  buildProductSchema,
} from "@/lib/seo";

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
  const canonicalPath = `/shop/${product.slug}`;
  const ogImage = absoluteUrl(product.imageUrl);
  return {
    title: product.name,
    description: product.shortDescription,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      type: "website",
      url: absoluteUrl(canonicalPath),
      title: `${product.name} | চাষঘর`,
      description: product.shortDescription,
      images: [{ url: ogImage, alt: product.imageAlt }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${product.name} | চাষঘর`,
      description: product.shortDescription,
      images: [ogImage],
    },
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

  const hasDiscount =
    typeof product.originalPriceBdt === "number" &&
    product.originalPriceBdt > product.priceBdt;
  const discountPercent = hasDiscount
    ? Math.round(
        ((product.originalPriceBdt! - product.priceBdt) / product.originalPriceBdt!) * 100
      )
    : 0;

  const breadcrumbItems = [
    { name: "হোম", path: "/" },
    { name: "শপ", path: "/shop" },
    ...(category
      ? [{ name: category.name, path: `/shop?category=${category.slug}` }]
      : []),
    { name: product.name, path: `/shop/${product.slug}` },
  ];

  return (
    <Container className="space-y-6 py-5 sm:space-y-8 sm:py-7">
      <JsonLd data={buildProductSchema(product)} />
      <JsonLd data={buildBreadcrumbSchema(breadcrumbItems)} />
      {/* Top Back Link matching reference */}
      <Link
        href="/shop"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground-muted transition-colors hover:text-primary sm:text-sm"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>শপে ফিরে যান</span>
      </Link>

      {/* Main White Product Showcase Card */}
      <div className="flex flex-col gap-6 rounded-2xl border border-border bg-surface p-4 shadow-[0_2px_12px_rgba(24,44,34,0.03)] sm:p-6 lg:flex-row lg:items-start lg:gap-10 lg:p-8">
        <div className="w-full lg:w-1/2 lg:shrink-0">
          <ProductGallery
            images={gallery}
            discountPercent={discountPercent}
            organicBadge="১০০% অর্গানিক"
          />
        </div>

        <div className="min-w-0 flex-1 space-y-4">
          <div className="space-y-2.5">
            {/* Warm Amber Category Pill */}
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FBF1DF] px-3 py-1 text-[11px] font-bold text-[#9A6A1F] sm:text-xs">
              {product.brand}
              {category ? ` • ${category.name}` : ""}
            </span>

            <h1 className="text-2xl font-extrabold leading-snug tracking-tight text-foreground sm:text-3xl lg:text-[2.1rem]">
              {product.name}
            </h1>

            <p className="text-sm leading-relaxed text-foreground-muted sm:text-[15px]">
              {product.shortDescription}
            </p>

            {/* Rating + Q&A Row */}
            <div className="flex flex-wrap items-center gap-4 pt-0.5 text-xs text-foreground-muted sm:text-sm">
              <div className="flex items-center gap-1">
                <Star
                  className="h-4 w-4 fill-amber-400 text-amber-400"
                  aria-hidden="true"
                />
                <span className="font-bold text-foreground">
                  {toBengaliNumber(product.rating)}
                </span>
                <span>({toBengaliNumber(product.reviewCount)}টি রিভিউ)</span>
              </div>

              <span className="inline-flex items-center gap-1">
                <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                <span>২টি প্রশ্নোত্তর</span>
              </span>
            </div>
          </div>

          <ProductDetailActions product={product} />
        </div>
      </div>

      {/* Bottom 4-Tab Information Card */}
      <ProductDetailTabs product={product} guides={guides} />

      {/* Related Products */}
      {relatedProducts.length > 0 ? (
        <section aria-labelledby="related-products-heading" className="pt-2 pb-4">
          <div className="mb-6 flex items-end justify-between gap-4">
            <div className="space-y-0.5">
              <p className="text-xs font-semibold text-accent-warm sm:text-[13px]">
                আপনার পছন্দ হতে পারে
              </p>
              <h2
                id="related-products-heading"
                className="text-2xl font-extrabold tracking-tight text-foreground sm:text-[1.75rem]"
              >
                আরও প্রয়োজনীয় পণ্য
              </h2>
            </div>

            <Link
              href="/shop"
              className="group inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-primary hover:underline underline-offset-4 sm:text-sm"
            >
              <span>সব পণ্য দেখুন</span>
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1"
                aria-hidden="true"
              />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4 lg:gap-5">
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
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />

      <main className="flex-1 pb-10">
        <Suspense
          fallback={
            <Container className="py-10">
              <div className="h-96 animate-pulse rounded-2xl border border-border bg-surface/70" />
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
