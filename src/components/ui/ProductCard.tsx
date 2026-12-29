"use client";

import Image from "next/image";
import Link from "next/link";
import { Check, Star } from "lucide-react";
import { useState } from "react";
import { useCart } from "@/features/cart/CartProvider";
import { formatBdtPrice, toBengaliNumber } from "@/lib/format";
import type { Product } from "@/types/content";

interface ProductCardProps {
  product: Product;
  badgeLabel?: string;
}

/**
 * Clean rounded white product card matching the ChashGhor storefront design.
 */
export function ProductCard({ product, badgeLabel }: ProductCardProps) {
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

  const computedBadge =
    badgeLabel ?? (hasDiscount ? `-${toBengaliNumber(discountPercent)}% ছাড়` : undefined);

  function handleQuickAdd() {
    addItem(product);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1200);
  }

  return (
    <article className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-surface p-2.5 shadow-[0_2px_10px_rgba(24,44,34,0.03)] transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/35 hover:shadow-md sm:p-3">
      <Link
        href={`/shop/${product.slug}`}
        className="relative block overflow-hidden rounded-xl bg-surface-tint"
      >
        <div className="relative aspect-square w-full overflow-hidden">
          <Image
            src={product.imageUrl}
            alt={product.imageAlt}
            fill
            sizes="(max-width: 639px) 50vw, (max-width: 1023px) 33vw, 25vw"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.04]"
          />
        </div>
        {computedBadge ? (
          <span className="absolute top-2.5 left-2.5 rounded-full border border-border/70 bg-white/95 px-2.5 py-0.5 text-[10px] font-bold text-foreground shadow-2xs backdrop-blur-xs sm:text-[11px]">
            {computedBadge}
          </span>
        ) : null}
      </Link>

      <div className="flex min-w-0 flex-1 flex-col justify-between gap-2.5 pt-3">
        <div className="space-y-1">
          <div
            className="flex items-center gap-1 text-[11px] font-semibold text-foreground sm:text-xs"
            aria-label={`রেটিং ৫ এর মধ্যে ${toBengaliNumber(product.rating)}`}
          >
            <Star
              className="h-3.5 w-3.5 fill-amber-400 text-amber-400"
              aria-hidden="true"
            />
            <span>{toBengaliNumber(product.rating)}</span>
          </div>

          <Link href={`/shop/${product.slug}`} className="block">
            <h3 className="line-clamp-2 min-h-[2.3rem] break-words text-[13px] font-bold leading-snug text-foreground transition-colors group-hover:text-primary sm:line-clamp-1 sm:min-h-0 sm:text-[15px]">
              {product.name}
            </h3>
          </Link>

          <p className="line-clamp-1 text-[11px] text-foreground-muted sm:text-xs">
            {product.shortDescription || product.unitLabel}
          </p>
        </div>

        <div className="flex flex-col gap-2 pt-1.5 sm:flex-row sm:items-center sm:justify-between">
          <span className="text-[15px] font-extrabold text-foreground sm:text-base">
            {formatBdtPrice(product.priceBdt)}
          </span>

          <button
            type="button"
            onClick={handleQuickAdd}
            disabled={product.stockCount <= 0}
            className={`inline-flex min-h-8.5 w-full shrink-0 cursor-pointer items-center justify-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold transition-all duration-200 active:scale-95 sm:w-auto sm:px-3.5 sm:text-xs ${
              added
                ? "bg-focus text-white"
                : "bg-primary text-on-primary hover:bg-primary-hover"
            } disabled:cursor-not-allowed disabled:opacity-50`}
          >
            {added ? (
              <>
                <Check className="h-3 w-3" aria-hidden="true" />
                <span>যুক্ত</span>
              </>
            ) : (
              <span>{product.stockCount > 0 ? "কার্টে যোগ করুন" : "স্টক শেষ"}</span>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
