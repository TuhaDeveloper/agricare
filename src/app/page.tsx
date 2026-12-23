import { CategoryGridSection } from "@/components/home/CategoryGridSection";
import { ComboPacksSection } from "@/components/home/ComboPacksSection";
import { FaqSection } from "@/components/home/FaqSection";
import { PlantCheckBannerSection } from "@/components/home/PlantCheckBannerSection";
import { ProductsPreviewSection } from "@/components/home/ProductsPreviewSection";
import { TestimonialsSection } from "@/components/home/TestimonialsSection";
import { TrustStrip } from "@/components/home/TrustStrip";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { GuidesPreviewSection } from "@/features/guides/GuidesPreviewSection";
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

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader announcementText={storefront.settings.announcement_text} />

      <main className="flex-1">
        <HeroSection banner={storefront.banners.hero} />
        <TrustStrip />
        <CategoryGridSection categories={storefront.categories} />
        <ProductsPreviewSection
          products={productsResult.items}
          categories={storefront.categories}
        />
        <PlantCheckBannerSection />
        <ComboPacksSection products={productsResult.items} />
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
