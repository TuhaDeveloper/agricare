"use client";

import Link from "next/link";
import { Check } from "lucide-react";
import { useState } from "react";
import { Container } from "@/components/ui/Container";
import { useCart } from "@/features/cart/CartProvider";
import { formatBdtPrice } from "@/lib/format";
import type { Product } from "@/types/content";

interface ComboPacksSectionProps {
  products: Product[];
}

/**
 * Dynamic combo pack offers driven strictly by real backend products in the `combos` category.
 * Returns null if no combo products exist in the catalog.
 */
export function ComboPacksSection({ products }: ComboPacksSectionProps) {
  const { addItem } = useCart();
  const [addedId, setAddedId] = useState<string | null>(null);

  const comboProducts = products
    .filter((p) => p.categorySlug === "combos")
    .slice(0, 3);

  if (comboProducts.length === 0) {
    return null;
  }

  function handleAddCombo(product: Product) {
    if (product.stockCount <= 0) return;
    addItem(product);
    setAddedId(product.id);
    window.setTimeout(() => setAddedId(null), 1300);
  }

  return (
    <section
      aria-labelledby="combo-packs-heading"
      className="bg-background py-10 sm:py-12 lg:py-14"
    >
      <Container>
        <div className="mb-6 space-y-0.5 sm:mb-7">
          <p className="text-xs font-semibold text-accent-warm sm:text-[13px]">
            ছাদ বাগানের স্পেশাল অফার
          </p>
          <h2
            id="combo-packs-heading"
            className="text-2xl font-extrabold tracking-tight text-foreground sm:text-[1.75rem]"
          >
            আমাদের স্পেশাল কম্বো প্যাক
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3 sm:gap-5">
          {comboProducts.map((product) => {
            const isAdded = addedId === product.id;
            const hasDiscount =
              typeof product.originalPriceBdt === "number" &&
              product.originalPriceBdt > product.priceBdt;

            return (
              <article
                key={product.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-surface p-5 shadow-[0_2px_10px_rgba(24,44,34,0.03)] transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/35 hover:shadow-md"
              >
                <div className="space-y-1.5">
                  <div className="flex items-start justify-between gap-3">
                    <Link
                      href={`/shop/${product.slug}`}
                      className="text-base font-bold leading-snug text-foreground hover:text-primary sm:text-[17px]"
                    >
                      {product.name}
                    </Link>
                    {hasDiscount ? (
                      <span className="shrink-0 rounded-full border border-border bg-surface-tint px-2.5 py-0.5 text-[11px] font-medium text-foreground-muted line-through">
                        {formatBdtPrice(product.originalPriceBdt!)}
                      </span>
                    ) : null}
                  </div>
                  <p className="line-clamp-2 text-xs text-foreground-muted sm:text-[13px]">
                    {product.shortDescription}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-3 pt-1">
                  <span className="text-lg font-extrabold text-foreground sm:text-xl">
                    {formatBdtPrice(product.priceBdt)}
                  </span>

                  <button
                    type="button"
                    onClick={() => handleAddCombo(product)}
                    disabled={product.stockCount <= 0}
                    className={`inline-flex min-h-9 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full px-4.5 py-1.5 text-xs font-semibold transition-all duration-200 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm ${
                      isAdded
                        ? "bg-focus text-white"
                        : "bg-primary text-on-primary hover:bg-primary-hover"
                    }`}
                  >
                    {isAdded ? (
                      <>
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>যুক্ত হয়েছে</span>
                      </>
                    ) : (
                      <span>{product.stockCount > 0 ? "অর্ডার করুন" : "স্টক শেষ"}</span>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
