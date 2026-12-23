"use client";

import { useRouter } from "next/navigation";
import {
  Check,
  CheckCircle2,
  Clock,
  Heart,
  Minus,
  Phone,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from "lucide-react";
import { useState } from "react";
import { useCart } from "@/features/cart/CartProvider";
import { formatBdtPrice, toBengaliNumber } from "@/lib/format";
import type { Product, ProductVariantItem } from "@/types/content";

interface ProductDetailActionsProps {
  product: Product;
}

/**
 * Reference-matched action block:
 * Price + discount badge, stock/delivery status, pack-size selector, bullet highlights,
 * inline Qty + Add to Cart + golden Buy Now + Wishlist button, and warm delivery box.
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
  const [wishlisted, setWishlisted] = useState(false);

  const activeVariant: ProductVariantItem | undefined = hasStructuredVariants
    ? variantItems.find((item) => item.id === selectedVariantId) ?? variantItems[0]
    : undefined;

  const activePriceBdt = activeVariant?.priceBdt ?? product.priceBdt;
  const activeStockCount = activeVariant?.stockCount ?? product.stockCount;
  const hasDiscount =
    typeof product.originalPriceBdt === "number" &&
    product.originalPriceBdt > activePriceBdt;
  const discountPercent = hasDiscount
    ? Math.round(
        ((product.originalPriceBdt! - activePriceBdt) / product.originalPriceBdt!) * 100
      )
    : 0;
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
    <div className="space-y-4">
      {/* Price + Strikethrough + Amber Discount Badge */}
      <div className="flex flex-wrap items-center gap-2.5">
        <span className="text-3xl font-extrabold tracking-tight text-foreground sm:text-[2rem]">
          {formatBdtPrice(activePriceBdt)}
        </span>
        {hasDiscount ? (
          <>
            <span className="text-lg text-foreground-muted line-through">
              {formatBdtPrice(product.originalPriceBdt!)}
            </span>
            <span className="rounded-full bg-[#D89B2B] px-2.5 py-0.5 text-xs font-bold text-white">
              {toBengaliNumber(discountPercent)}% ছাড়
            </span>
          </>
        ) : null}
      </div>

      {/* Stock Pill + 24h Delivery */}
      <div className="flex flex-wrap items-center gap-3 text-xs sm:text-[13px]">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-semibold ${
            inStock
              ? "bg-[#EAF4ED] text-[#1D5E3A]"
              : "bg-red-50 text-danger"
          }`}
        >
          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{inStock ? "ইন স্টক (পর্যাপ্ত পরিমাণ আছে)" : "স্টক শেষ"}</span>
        </span>
        <span className="inline-flex items-center gap-1.5 text-foreground-muted">
          <Clock className="h-3.5 w-3.5 text-foreground-muted" aria-hidden="true" />
          <span>২৪ ঘন্টার মধ্যে ডেলিভারি</span>
        </span>
      </div>

      {/* Variant / Pack Size Selector */}
      {hasStructuredVariants ? (
        <div className="space-y-2 border-t border-border/80 pt-4">
          <p className="text-sm font-bold text-foreground">প্যাক সাইজ:</p>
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
                  className={`min-h-9 cursor-pointer rounded-lg border px-4 py-1.5 text-xs font-semibold transition-all sm:text-sm ${
                    active
                      ? "border-primary bg-[#EAF4ED]/70 text-primary shadow-2xs ring-1 ring-primary/30"
                      : "border-border bg-surface text-foreground hover:border-primary/40"
                  }`}
                >
                  {variant.label}
                </button>
              );
            })}
          </div>
        </div>
      ) : product.variants && product.variants.length > 0 ? (
        <div className="space-y-2 border-t border-border/80 pt-4">
          <p className="text-sm font-bold text-foreground">প্যাক সাইজ:</p>
          <div className="flex flex-wrap gap-2" role="group" aria-label="পণ্যের ধরন">
            {product.variants.map((variant) => {
              const active = selectedVariant === variant;
              return (
                <button
                  key={variant}
                  type="button"
                  onClick={() => setSelectedVariant(variant)}
                  aria-pressed={active}
                  className={`min-h-9 cursor-pointer rounded-lg border px-4 py-1.5 text-xs font-semibold transition-all sm:text-sm ${
                    active
                      ? "border-primary bg-[#EAF4ED]/70 text-primary shadow-2xs ring-1 ring-primary/30"
                      : "border-border bg-surface text-foreground hover:border-primary/40"
                  }`}
                >
                  {variant}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      {/* Highlight Bullets */}
      {product.details.length > 0 ? (
        <ul className="space-y-1.5 pt-1 text-xs text-foreground/90 sm:text-sm">
          {product.details.slice(0, 3).map((detail) => (
            <li key={detail} className="flex items-start gap-2">
              <span
                className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-foreground/60"
                aria-hidden="true"
              />
              <span>{detail}</span>
            </li>
          ))}
        </ul>
      ) : null}

      {/* Inline Action Row: Stepper + Add to Cart + Golden Buy Now + Heart */}
      <div className="flex flex-wrap items-center gap-2.5 pt-2 sm:gap-3">
        <div className="inline-flex h-11 items-center rounded-lg border border-border bg-surface">
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            aria-label="পরিমাণ কমান"
            className="inline-flex h-full w-9.5 cursor-pointer items-center justify-center rounded-l-lg text-foreground transition-colors hover:bg-surface-muted"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <span className="min-w-8 text-center text-sm font-bold text-foreground">
            {toBengaliNumber(quantity)}
          </span>
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.min(activeStockCount, q + 1))}
            aria-label="পরিমাণ বাড়ান"
            className="inline-flex h-full w-9.5 cursor-pointer items-center justify-center rounded-r-lg text-foreground transition-colors hover:bg-surface-muted"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>

        <button
          type="button"
          onClick={handleAddToCart}
          disabled={!inStock}
          className={`inline-flex h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg px-5 text-sm font-bold whitespace-nowrap shadow-xs transition-all active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 ${
            added
              ? "bg-focus text-white"
              : "bg-primary text-on-primary hover:bg-primary-hover"
          }`}
        >
          {added ? (
            <>
              <Check className="h-4 w-4" aria-hidden="true" />
              <span>যুক্ত হয়েছে</span>
            </>
          ) : (
            <>
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              <span>কার্টে যোগ করুন</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleBuyNow}
          disabled={!inStock}
          className="inline-flex h-11 flex-1 cursor-pointer items-center justify-center rounded-lg bg-[#D89B2B] px-5 text-sm font-bold whitespace-nowrap text-white shadow-xs transition-all hover:bg-[#C1871E] active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none sm:px-6"
        >
          এখনই কিনুন
        </button>

        <button
          type="button"
          onClick={() => setWishlisted((prev) => !prev)}
          aria-label={wishlisted ? "পছন্দের তালিকা থেকে সরান" : "পছন্দের তালিকায় রাখুন"}
          aria-pressed={wishlisted}
          className={`inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg border transition-colors ${
            wishlisted
              ? "border-red-200 bg-red-50 text-red-500"
              : "border-border bg-surface text-foreground-muted hover:border-primary/40 hover:text-primary"
          }`}
        >
          <Heart
            className={`h-4.5 w-4.5 ${wishlisted ? "fill-current" : ""}`}
            aria-hidden="true"
          />
        </button>
      </div>

      {/* Warm Delivery & Support Info Card */}
      <div className="space-y-2.5 rounded-xl border border-[#EDE3CE] bg-[#FBF7EE] p-4 text-xs text-foreground/85 sm:text-[13px]">
        <div className="flex items-center gap-2.5">
          <Truck className="h-4 w-4 shrink-0 text-[#B88424]" aria-hidden="true" />
          <span>ঢাকা সিটিতে ডেলিভারি ২৪-৪৮ ঘণ্টা (৳৬০) | ঢাকার বাইরে ৳১২০</span>
        </div>
        <div className="flex items-center gap-2.5">
          <ShieldCheck
            className="h-4 w-4 shrink-0 text-[#B88424]"
            aria-hidden="true"
          />
          <span>৭ দিনের সহজ রিটার্ন ও ক্যাশ অন ডেলিভারি উপলব্ধ</span>
        </div>
        <div className="flex items-center gap-2.5">
          <Phone className="h-4 w-4 shrink-0 text-[#B88424]" aria-hidden="true" />
          <span>
            বাগান বিশেষজ্ঞের পরামর্শ:{" "}
            <a
              href="tel:+8801986934584"
              className="font-semibold text-foreground underline-offset-2 hover:text-primary hover:underline"
            >
              ০১৯৮৬-৯৩৪৫৮৪
            </a>
          </span>
        </div>
      </div>
    </div>
  );
}
