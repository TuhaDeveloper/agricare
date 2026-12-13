"use client";

import Image from "next/image";
import Link from "next/link";
import { Check, ShoppingBag, Star } from "lucide-react";
import { useState } from "react";
import { useCart } from "@/features/cart/CartProvider";
import { formatBdtPrice, toBengaliNumber } from "@/lib/format";
import type { Product } from "@/types/content";

interface ProductCardProps {
  product: Product;
}

/**
 * E-commerce product card with crisp framing, unit/price hierarchy, and full-width Add-to-Cart action.
 */
export function ProductCard({ product }: ProductCardProps) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);

  const hasDiscount =
    typeof product.originalPriceBdt === "number" &&
    product.originalPriceBdt > product.priceBdt;

  const discountPercent = hasDiscount
    ? Math.round(
        ((product.originalPriceBdt! - product.priceBdt) / product.originalPriceBdt!) * 100
      )
    : 0;

  function handleQuickAdd() {
    addItem(product);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1200);
  }

  return (
    <article className="group flex min-w-0 flex-col overflow-hidden rounded-lg border border-border bg-surface transition-shadow hover:shadow-sm">
      <Link href={`/shop/${product.slug}`} className="relative block bg-surface-muted">
        <div className="relative aspect-[4/3] w-full overflow-hidden">
          <Image
            src={product.imageUrl}
            alt={product.imageAlt}
            fill
            sizes="(max-width: 767px) 50vw, 25vw"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </div>
        {hasDiscount ? (
          <span className="absolute top-2 left-2 rounded bg-primary px-1.5 py-0.5 text-[11px] font-semibold text-on-primary">
            -{toBengaliNumber(discountPercent)}%
          </span>
        ) : null}
      </Link>

      <div className="flex min-w-0 flex-1 flex-col justify-between gap-2.5 p-3 sm:p-3.5">
        <div className="space-y-1">
          <p className="truncate text-[11px] font-medium text-foreground-muted">
            {product.unitLabel}
          </p>
          <Link href={`/shop/${product.slug}`} className="block">
            <h3 className="line-clamp-2 min-h-[2.5rem] break-words text-sm font-semibold leading-snug text-foreground group-hover:text-primary sm:text-[15px]">
              {product.name}
            </h3>
          </Link>

          <div
            className="flex items-center gap-1 text-xs text-foreground-muted"
            aria-label={`রেটিং ৫ এর মধ্যে ${toBengaliNumber(product.rating)}`}
          >
            <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" aria-hidden="true" />
            <span className="font-medium text-foreground">
              {toBengaliNumber(product.rating)}
            </span>
            <span>({toBengaliNumber(product.reviewCount)})</span>
          </div>
        </div>

        <div className="space-y-2.5 pt-1">
          <div className="flex flex-wrap items-baseline gap-2">
            <span className="text-base font-bold text-foreground sm:text-lg">
              {formatBdtPrice(product.priceBdt)}
            </span>
            {hasDiscount ? (
              <span className="text-xs text-foreground-muted line-through">
                {formatBdtPrice(product.originalPriceBdt!)}
              </span>
            ) : null}
          </div>

          <button
            type="button"
            onClick={handleQuickAdd}
            disabled={product.stockCount <= 0}
            className={`inline-flex min-h-9 w-full items-center justify-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors sm:text-sm ${
              added
                ? "border-primary bg-primary text-on-primary"
                : "border-primary bg-surface text-primary hover:bg-primary hover:text-on-primary"
            } disabled:cursor-not-allowed disabled:opacity-50`}
          >
            {added ? (
              <>
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>যুক্ত হয়েছে</span>
              </>
            ) : (
              <>
                <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{product.stockCount > 0 ? "কার্টে যোগ করুন" : "স্টক শেষ"}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
