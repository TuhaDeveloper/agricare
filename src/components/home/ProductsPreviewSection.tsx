"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useMemo, useState } from "react";
import { Container } from "@/components/ui/Container";
import { ProductCard } from "@/components/ui/ProductCard";
import type { Product, ProductCategory } from "@/types/content";

interface ProductsPreviewSectionProps {
  products: Product[];
  categories: ProductCategory[];
}

/**
 * Interactive category-tabbed products showcase (up to 8 products, 4 cols desktop / 2 cols mobile).
 */
export function ProductsPreviewSection({
  products,
  categories,
}: ProductsPreviewSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const availableCategories = useMemo(
    () =>
      categories.filter((cat) =>
        products.some((product) => product.categorySlug === cat.slug)
      ),
    [categories, products]
  );

  const visibleProducts = useMemo(() => {
    const list =
      selectedCategory === "all"
        ? products
        : products.filter((product) => product.categorySlug === selectedCategory);
    return list.slice(0, 8);
  }, [products, selectedCategory]);

  const viewAllHref =
    selectedCategory === "all" ? "/shop" : `/shop?category=${selectedCategory}`;

  return (
    <section aria-labelledby="products-heading" className="py-8 sm:py-10">
      <Container>
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 id="products-heading" className="section-heading">
              বাগানের প্রয়োজনীয় পণ্য
            </h2>
            <p className="mt-1 text-sm text-foreground-muted">
              ক্যাটাগরি অনুযায়ী আপনার বাগানের দরকারি পণ্য বেছে নিন
            </p>
          </div>
          <Link
            href={viewAllHref}
            className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-primary hover:underline underline-offset-4 sm:text-base"
          >
            <span>সব পণ্য দেখুন</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div
          role="group"
          aria-label="পণ্যের ক্যাটাগরি ফিল্টার"
          className="mb-5 flex flex-wrap gap-2"
        >
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            aria-pressed={selectedCategory === "all"}
            className={`min-h-9 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors sm:text-sm ${
              selectedCategory === "all"
                ? "border-primary bg-primary text-on-primary"
                : "border-border bg-surface text-foreground hover:bg-surface-muted"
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
                onClick={() => setSelectedCategory(cat.slug)}
                aria-pressed={active}
                className={`min-h-9 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors sm:text-sm ${
                  active
                    ? "border-primary bg-primary text-on-primary"
                    : "border-border bg-surface text-foreground hover:bg-surface-muted"
                }`}
              >
                {cat.name}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {visibleProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </Container>
    </section>
  );
}
