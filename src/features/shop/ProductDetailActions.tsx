"use client";

import { useRouter } from "next/navigation";
import { Check, Minus, Plus, ShoppingBag, Truck } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { useCart } from "@/features/cart/CartProvider";
import { formatBdtPrice, toBengaliNumber } from "@/lib/format";
import type { Product, ProductVariantItem } from "@/types/content";

interface ProductDetailActionsProps {
  product: Product;
}

/**
 * Variant selector, quantity picker, Add to Cart, and Buy Now (COD checkout) controls.
 */
export function ProductDetailActions({ product }: ProductDetailActionsProps) {
  const router = useRouter();
  const { addItem } = useCart();

  const variantItems = product.variantItems ?? [];
  const hasStructuredVariants = variantItems.length > 0;

  const [selectedVariantId, setSelectedVariantId] = useState<string>(
    variantItems[0]?.id ?? ""
  );
  const [selectedVariant, setSelectedVariant] = useState(
    variantItems[0]?.label ?? product.variants?.[0] ?? product.unitLabel
  );
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const activeVariant: ProductVariantItem | undefined = hasStructuredVariants
    ? variantItems.find((item) => item.id === selectedVariantId) ?? variantItems[0]
    : undefined;

  const activePriceBdt = activeVariant?.priceBdt ?? product.priceBdt;
  const activeStockCount = activeVariant?.stockCount ?? product.stockCount;
  const activeUnitLabel = activeVariant?.label ?? product.unitLabel;
  const hasDiscount =
    typeof product.originalPriceBdt === "number" &&
    product.originalPriceBdt > activePriceBdt;
  const inStock = activeStockCount > 0;

  function addSelectedQuantity() {
    for (let i = 0; i < quantity; i += 1) {
      addItem(product, activeVariant);
    }
  }

  function handleAddToCart() {
    if (!inStock) return;
    addSelectedQuantity();
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1600);
  }

  function handleBuyNow() {
    if (!inStock) return;
    addSelectedQuantity();
    router.push("/checkout");
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-baseline gap-2.5">
        <span className="text-2xl font-bold text-primary sm:text-3xl">
          {formatBdtPrice(activePriceBdt)}
        </span>
        {hasDiscount ? (
          <span className="text-base text-foreground-muted line-through">
            {formatBdtPrice(product.originalPriceBdt!)}
          </span>
        ) : null}
        <span className="text-sm text-foreground-muted">/ {activeUnitLabel}</span>
      </div>

      {hasStructuredVariants ? (
        <div className="space-y-2.5">
          <p className="text-sm font-medium text-foreground">
            ধরন / মাপ: <span className="text-primary">{activeVariant?.label}</span>
          </p>
          <div className="flex flex-wrap gap-2" role="group" aria-label="পণ্যের ধরন">
            {variantItems.map((variant) => {
              const active = activeVariant?.id === variant.id;
              return (
                <button
                  key={variant.id}
                  type="button"
                  onClick={() => {
                    setSelectedVariantId(variant.id);
                    setSelectedVariant(variant.label);
                    setQuantity((q) => Math.min(q, Math.max(1, variant.stockCount)));
                  }}
                  aria-pressed={active}
                  className={`min-h-9 rounded-lg border px-3.5 py-1.5 text-sm font-medium transition-colors ${
                    active
                      ? "border-primary bg-surface-muted text-primary"
                      : "border-border bg-surface text-foreground hover:bg-surface-muted/60"
                  }`}
                >
                  {variant.label} · {formatBdtPrice(variant.priceBdt)}
                </button>
              );
            })}
          </div>
        </div>
      ) : product.variants && product.variants.length > 0 ? (
        <div className="space-y-2">
          <p className="text-sm font-medium text-foreground">
            ধরন / মাপ: <span className="text-primary">{selectedVariant}</span>
          </p>
          <div className="flex flex-wrap gap-2" role="group" aria-label="পণ্যের ধরন">
            {product.variants.map((variant) => {
              const active = selectedVariant === variant;
              return (
                <button
                  key={variant}
                  type="button"
                  onClick={() => setSelectedVariant(variant)}
                  aria-pressed={active}
                  className={`min-h-9 rounded-lg border px-3.5 py-1.5 text-sm font-medium transition-colors ${
                    active
                      ? "border-primary bg-surface-muted text-primary"
                      : "border-border bg-surface text-foreground hover:bg-surface-muted/60"
                  }`}
                >
                  {variant}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      <div className="flex flex-wrap items-center gap-4">
        <div className="inline-flex items-center rounded-lg border border-border bg-surface">
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            aria-label="পরিমাণ কমান"
            className="inline-flex h-10 w-10 items-center justify-center text-foreground hover:bg-surface-muted"
          >
            <Minus className="h-4 w-4" />
          </button>
          <span className="min-w-10 text-center text-sm font-semibold">
            {toBengaliNumber(quantity)}
          </span>
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.min(activeStockCount, q + 1))}
            aria-label="পরিমাণ বাড়ান"
            className="inline-flex h-10 w-10 items-center justify-center text-foreground hover:bg-surface-muted"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>

        <span
          className={`text-sm font-medium ${
            inStock ? "text-primary" : "text-danger"
          }`}
        >
          {inStock
            ? `স্টকে আছে (${toBengaliNumber(activeStockCount)}টি)`
            : "স্টক শেষ"}
        </span>

        {quantity > 1 ? (
          <span className="rounded-lg bg-surface-muted px-3 py-1 text-sm font-bold text-primary">
            মোট: {formatBdtPrice(activePriceBdt * quantity)}
          </span>
        ) : null}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <Button
          variant="primary"
          size="lg"
          onClick={handleAddToCart}
          disabled={!inStock}
          className="flex-1"
        >
          {added ? (
            <>
              <Check className="h-4 w-4" aria-hidden="true" />
              <span>কার্টে যুক্ত হয়েছে</span>
            </>
          ) : (
            <>
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              <span>কার্টে যোগ করুন</span>
            </>
          )}
        </Button>

        <Button
          variant="outline"
          size="lg"
          onClick={handleBuyNow}
          disabled={!inStock}
          className="flex-1"
        >
          এখনই অর্ডার করুন
        </Button>
      </div>

      <p className="flex items-center gap-2 rounded-xl border border-border bg-surface-muted/70 px-3.5 py-2.5 text-xs text-foreground-muted sm:text-sm">
        <Truck className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
        <span>ক্যাশ অন ডেলিভারি (COD) সুবিধা — পণ্য হাতে পেয়ে মূল্য পরিশোধ করুন।</span>
      </p>
    </div>
  );
}
