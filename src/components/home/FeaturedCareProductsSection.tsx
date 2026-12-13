import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { ProductCard } from "@/components/ui/ProductCard";
import type { Product } from "@/types/content";

interface FeaturedCareProductsSectionProps {
  products: Product[];
}

/**
 * Second homepage product showcase highlighting top-rated bestsellers & care kits.
 */
export function FeaturedCareProductsSection({
  products,
}: FeaturedCareProductsSectionProps) {
  if (products.length === 0) {
    return null;
  }

  return (
    <section aria-labelledby="bestsellers-heading" className="py-8 sm:py-10">
      <Container>
        <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 id="bestsellers-heading" className="section-heading">
              সেরা রেটিং ও বাগান শুরু করার পণ্য
            </h2>
            <p className="mt-1 text-sm text-foreground-muted">
              ছাদবাগানিদের সবচেয়ে পছন্দের ও নিয়মিত ব্যবহৃত বাগান পণ্য
            </p>
          </div>
          <Link
            href="/shop"
            className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-primary hover:underline underline-offset-4 sm:text-base"
          >
            <span>দোকানে সব দেখুন</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </Container>
    </section>
  );
}
