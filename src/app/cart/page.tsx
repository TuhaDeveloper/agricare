"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Truck,
} from "lucide-react";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { Button, LinkButton } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { getCartItemKey, useCart } from "@/features/cart/CartProvider";
import { formatBdtPrice, toBengaliNumber } from "@/lib/format";

export default function CartPage() {
  const { items, totalCount, totalAmountBdt, updateQuantity, removeItem, clearCart } =
    useCart();

  const estimatedDeliveryBdt = items.length > 0 ? 60 : 0;

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      <main className="flex-1 py-6 sm:py-10">
        <Container className="space-y-6">
          <div className="flex flex-col justify-between gap-2 border-b border-border pb-4 sm:flex-row sm:items-end">
            <div>
              <h1 className="text-2xl font-bold text-foreground sm:text-3xl">
                আপনার শপিং কার্ট
              </h1>
              <p className="mt-1 text-sm text-foreground-muted">
                মোট {toBengaliNumber(totalCount)}টি পণ্য কার্টে রয়েছে
              </p>
            </div>
            {items.length > 0 ? (
              <Link
                href="/shop"
                className="text-sm font-semibold text-primary hover:underline underline-offset-4"
              >
                + আরও পণ্য যোগ করুন
              </Link>
            ) : null}
          </div>

          {items.length === 0 ? (
            <div className="mx-auto max-w-lg rounded-2xl border border-border bg-surface p-8 text-center shadow-2xs sm:p-10">
              <span className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full bg-surface-muted text-primary">
                <ShoppingBag className="h-7 w-7" aria-hidden="true" />
              </span>
              <h2 className="mt-4 text-xl font-bold text-foreground">
                আপনার কার্ট এখনো খালি
              </h2>
              <p className="mt-1.5 text-sm text-foreground-muted">
                বাগানের জন্য প্রয়োজনীয় মাটির টব, জৈব পটিং মিক্স ও সরঞ্জাম বেছে নিন।
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <LinkButton href="/shop" variant="primary" className="rounded-full px-6">
                  <span>দোকান দেখুন</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </LinkButton>
                <LinkButton href="/categories" variant="outline" className="rounded-full px-5">
                  ক্যাটাগরি দেখুন
                </LinkButton>
              </div>
            </div>
          ) : (
            <>
              {/* Step Progress matching Checkout */}
              <ol
                aria-label="অর্ডার ধাপ"
                className="flex flex-wrap items-center gap-3 rounded-xl border border-border bg-surface px-4 py-3 text-xs font-medium sm:gap-6 sm:text-sm"
              >
                <li className="flex items-center gap-2 font-bold text-foreground">
                  <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-primary text-xs font-bold text-on-primary">
                    ১
                  </span>
                  <span>কার্ট</span>
                </li>
                <li className="text-border" aria-hidden="true">
                  /
                </li>
                <li className="flex items-center gap-2 text-foreground-muted">
                  <span className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-border text-xs">
                    ২
                  </span>
                  <span>ডেলিভারি ও পেমেন্ট</span>
                </li>
                <li className="text-border" aria-hidden="true">
                  /
                </li>
                <li className="flex items-center gap-2 text-foreground-muted">
                  <span className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-border text-xs">
                    ৩
                  </span>
                  <span>অর্ডার সম্পন্ন</span>
                </li>
              </ol>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
                {/* Cart Items List */}
                <div className="space-y-3 lg:col-span-8">
                  <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-surface">
                    {items.map((entry) => {
                      const { product, quantity } = entry;
                      const itemKey = getCartItemKey(entry);
                      const unitPrice = entry.unitPriceBdt ?? product.priceBdt;
                      const maxStock = entry.maxStock ?? product.stockCount;
                      const variantText = entry.variantLabel ?? product.unitLabel;

                      return (
                      <li
                        key={itemKey}
                        className="flex flex-col gap-4 p-4 transition-colors hover:bg-background/60 sm:flex-row sm:items-center sm:justify-between sm:p-5"
                      >
                        <div className="flex items-center gap-4">
                          <Link
                            href={`/shop/${product.slug}`}
                            className="relative h-20 w-24 shrink-0 overflow-hidden rounded-lg border border-border bg-surface-muted"
                          >
                            <Image
                              src={product.imageUrl}
                              alt={product.imageAlt}
                              fill
                              sizes="96px"
                              className="object-cover"
                            />
                          </Link>

                          <div className="min-w-0 space-y-1">
                            <Link
                              href={`/shop/${product.slug}`}
                              className="block break-words text-base font-bold text-foreground hover:text-primary"
                            >
                              {product.name}
                            </Link>
                            <p className="text-xs text-foreground-muted">
                              {variantText} · একক মূল্য:{" "}
                              {formatBdtPrice(unitPrice)}
                            </p>
                            <p className="text-xs font-medium text-primary">
                              স্টকে আছে ({toBengaliNumber(maxStock)}টি)
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-4 sm:justify-end">
                          <div className="inline-flex items-center rounded-full border border-border bg-background p-0.5">
                            <button
                              type="button"
                              onClick={() => updateQuantity(itemKey, quantity - 1)}
                              aria-label={`${product.name} পরিমাণ কমান`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-full text-foreground transition-colors hover:bg-surface-muted"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="min-w-8 text-center text-sm font-bold">
                              {toBengaliNumber(quantity)}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateQuantity(itemKey, quantity + 1)}
                              disabled={quantity >= maxStock}
                              aria-label={`${product.name} পরিমাণ বাড়ান`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-full text-foreground transition-colors hover:bg-surface-muted disabled:opacity-40"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <span className="min-w-20 text-right text-base font-bold text-foreground">
                            {formatBdtPrice(unitPrice * quantity)}
                          </span>

                          <button
                            type="button"
                            onClick={() => removeItem(itemKey)}
                            aria-label={`${product.name} কার্ট থেকে সরান`}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-foreground-muted transition-colors hover:bg-danger/10 hover:text-danger"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </li>
                      );
                    })}
                  </ul>

                  <div className="flex justify-end">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={clearCart}
                      className="text-xs text-foreground-muted hover:text-danger"
                    >
                      সম্পূর্ণ কার্ট খালি করুন
                    </Button>
                  </div>
                </div>

                {/* Sticky Order Summary */}
                <aside className="space-y-4 rounded-xl border border-border bg-surface p-5 shadow-2xs lg:sticky lg:top-20 lg:col-span-4">
                  <h2 className="border-b border-border pb-3 text-lg font-bold text-foreground">
                    অর্ডার সারাংশ
                  </h2>

                  <div className="space-y-2.5 text-sm">
                    <div className="flex justify-between text-foreground-muted">
                      <span>পণ্যের মোট ({toBengaliNumber(totalCount)}টি)</span>
                      <span className="font-medium text-foreground">
                        {formatBdtPrice(totalAmountBdt)}
                      </span>
                    </div>
                    <div className="flex justify-between text-foreground-muted">
                      <span>আনুমানিক ডেলিভারি (ঢাকা)</span>
                      <span className="font-medium text-foreground">
                        {formatBdtPrice(estimatedDeliveryBdt)}
                      </span>
                    </div>
                    <div className="flex justify-between border-t border-border pt-3 text-base font-bold text-foreground">
                      <span>সর্বমোট</span>
                      <span className="text-primary">
                        {formatBdtPrice(totalAmountBdt + estimatedDeliveryBdt)}
                      </span>
                    </div>
                  </div>

                  <p className="rounded-lg bg-surface-muted px-3 py-2 text-xs text-foreground-muted">
                    অর্ডার নিশ্চিত করার সময় সার্ভার থেকে পণ্যের দাম ও স্টক পুনরায় যাচাই করা হবে।
                  </p>

                  <LinkButton
                    href="/checkout"
                    variant="primary"
                    size="lg"
                    className="w-full rounded-full"
                  >
                    <span>চেকআউট করুন (COD)</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </LinkButton>

                  <div className="space-y-1.5 border-t border-border pt-3 text-xs text-foreground-muted">
                    <p className="flex items-center gap-2">
                      <Truck className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                      <span>ঢাকায় ২৪–৪৮ ঘণ্টা, সারা দেশে ২–৪ দিনে ডেলিভারি</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <ShieldCheck className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                      <span>ক্যাশ অন ডেলিভারি — পণ্য হাতে পেয়ে টাকা দিন</span>
                    </p>
                  </div>
                </aside>
              </div>
            </>
          )}
        </Container>
      </main>

      <SiteFooter />
    </div>
  );
}
