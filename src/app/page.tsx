import { BalconyBannerSection } from "@/components/home/BalconyBannerSection";
import { CategoryGridSection } from "@/components/home/CategoryGridSection";
import { FaqSection } from "@/components/home/FaqSection";
import { FeaturedCareProductsSection } from "@/components/home/FeaturedCareProductsSection";
import { ProductsPreviewSection } from "@/components/home/ProductsPreviewSection";
import { ShopByGardenTypeSection } from "@/components/home/ShopByGardenTypeSection";
import { TestimonialsSection } from "@/components/home/TestimonialsSection";
import { TrustStrip } from "@/components/home/TrustStrip";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { GuidesPreviewSection } from "@/features/guides/GuidesPreviewSection";
import { CommonProblemsSection } from "@/features/plant-check/CommonProblemsSection";
import { HeroSection } from "@/features/plant-check/HeroSection";
import {
  getProducts,
  getPublishedGuides,
  getStorefrontConfig,
} from "@/lib/api";

export default async function HomePage() {
  const [storefront, productsResult, guidesResult] = await Promise.all([
    getStorefrontConfig(),
    getProducts(),
    getPublishedGuides(),
  ]);

  const primaryIds = new Set(productsResult.items.slice(0, 4).map((p) => p.id));
  const distinctCareOrBestsellers = [...productsResult.items]
    .filter((p) => !primaryIds.has(p.id) || p.categorySlug === "care-kits")
    .sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0) || (b.reviewCount ?? 0) - (a.reviewCount ?? 0))
    .slice(0, 4);

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader announcementText={storefront.settings.announcement_text} />

      <main className="flex-1">
        <HeroSection banner={storefront.banners.hero} />
        <TrustStrip />
        <CategoryGridSection categories={storefront.categories} />
        <ProductsPreviewSection
          products={productsResult.items}
          categories={storefront.categories}
        />
        <ShopByGardenTypeSection />
        <CommonProblemsSection />
        <BalconyBannerSection banner={storefront.banners.balcony_promo} />
        {distinctCareOrBestsellers.length >= 2 ? (
          <FeaturedCareProductsSection products={distinctCareOrBestsellers} />
        ) : null}
        <GuidesPreviewSection guides={guidesResult.items} />
        <TestimonialsSection testimonials={storefront.testimonials} />
        <FaqSection faqs={storefront.faqs} />
      </main>

      <SiteFooter
        categories={storefront.categories}
        settings={storefront.settings}
      />
    </div>
  );
}
