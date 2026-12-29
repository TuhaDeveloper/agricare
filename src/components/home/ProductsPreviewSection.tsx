"use client";

import { useMemo, useState } from "react";
import { Container } from "@/components/ui/Container";
import { ProductCard } from "@/components/ui/ProductCard";
import type { Product, ProductCategory } from "@/types/content";

interface ProductsPreviewSectionProps {
  products: Product[];
  categories: ProductCategory[];
}

/**
 * Tabbed popular garden supplies grid driven strictly by live backend products & categories.
 */
export function ProductsPreviewSection({
  products,
  categories,
}: ProductsPreviewSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const availableCategories = useMemo(
    () =>
      categories
        .filter((cat) =>
          products.some((product) => product.categorySlug === cat.slug)
        )
        .slice(0, 4),
    [categories, products]
  );

  const visibleProducts = useMemo(() => {
    const list =
      selectedCategory === "all"
        ? products
        : products.filter((product) => product.categorySlug === selectedCategory);
    return list.slice(0, 8);
  }, [products, selectedCategory]);

  return (
    <section
      aria-labelledby="products-heading"
      className="bg-background py-10 sm:py-12 lg:py-14"
    >
      <Container>
        <div className="mb-6 flex flex-col gap-4 sm:mb-8 md:flex-row md:items-end md:justify-between">
          <div className="space-y-0.5">
            <p className="text-xs font-semibold text-accent-warm sm:text-[13px]">
              নির্বাচিত সংগ্রহ
            </p>
            <h2
              id="products-heading"
              className="text-2xl font-extrabold tracking-tight text-foreground sm:text-[1.75rem]"
            >
              জনপ্রিয় বাগান সামগ্রী
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="পণ্যের ক্যাটাগরি ফিল্টার"
            className="flex items-center gap-4 overflow-x-auto border-b border-border pb-1.5 [scrollbar-width:none] sm:gap-6 md:border-b-0 md:pb-0 [&::-webkit-scrollbar]:hidden"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedCategory === "all"}
              onClick={() => setSelectedCategory("all")}
              className={`relative shrink-0 cursor-pointer pb-1 text-xs font-semibold whitespace-nowrap transition-colors sm:text-sm ${
                selectedCategory === "all"
                  ? "text-primary after:absolute after:right-0 after:bottom-0 after:left-0 after:h-[2px] after:rounded-full after:bg-primary"
                  : "text-foreground-muted hover:text-primary"
              }`}
            >
              সব পণ্য
            </button>
            {availableCategories.map((cat) => {
              const active = selectedCategory === cat.slug;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(cat.slug)}
                  className={`relative shrink-0 cursor-pointer pb-1 text-xs font-semibold whitespace-nowrap transition-colors sm:text-sm ${
                    active
                      ? "text-primary after:absolute after:right-0 after:bottom-0 after:left-0 after:h-[2px] after:rounded-full after:bg-primary"
                      : "text-foreground-muted hover:text-primary"
                  }`}
                >
                  {cat.name}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-5">
          {visibleProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </Container>
    </section>
  );
}
