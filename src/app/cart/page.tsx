"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Truck,
} from "lucide-react";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { Container } from "@/components/ui/Container";
import { getCartItemKey, useCart } from "@/features/cart/CartProvider";
import { formatBdtPrice, toBengaliNumber } from "@/lib/format";

export default function CartPage() {
  const { items, totalCount, totalAmountBdt, updateQuantity, removeItem, clearCart } =
    useCart();

  const estimatedDeliveryBdt = items.length > 0 ? 60 : 0;
  const grandTotalBdt = totalAmountBdt + estimatedDeliveryBdt;

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />

      <main className={`flex-1 ${items.length > 0 ? "pb-24 lg:pb-12" : "pb-12"}`}>
        {/* Clean Header Strip */}
        <section className="border-b border-border/70 bg-[#FAF8F3] py-4 sm:py-6">
          <Container>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div className="space-y-0.5">
                <Link
                  href="/shop"
                  className="mb-1 inline-flex items-center gap-1 text-xs font-semibold text-foreground-muted transition-colors hover:text-primary"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>শপে ফিরে যান</span>
                </Link>
                <h1 className="text-xl font-extrabold tracking-tight text-foreground sm:text-2xl lg:text-3xl">
                  আপনার শপিং কার্ট
                </h1>
              </div>

              {items.length > 0 ? (
                <span className="rounded-full border border-border bg-surface px-3 py-1 text-xs font-semibold text-primary">
                  মোট {toBengaliNumber(totalCount)}টি পণ্য
                </span>
              ) : null}
            </div>
          </Container>
        </section>

        <Container className="py-5 sm:py-8">
          {items.length === 0 ? (
            <div className="mx-auto max-w-md rounded-2xl border border-border bg-surface p-8 text-center shadow-[0_2px_12px_rgba(24,44,34,0.03)] sm:p-10">
              <span className="mx-auto inline-flex h-16 w-16 items-center justify-center rounded-full bg-[#EAF4ED] text-primary">
                <ShoppingBag className="h-8 w-8" aria-hidden="true" />
              </span>
              <h2 className="mt-4 text-xl font-extrabold text-foreground">
                আপনার কার্ট এখনো খালি
              </h2>
              <p className="mt-1.5 text-sm text-foreground-muted">
                বাগানের জন্য প্রয়োজনীয় মাটির টব, খাঁটি জৈব সার ও সরঞ্জাম বেছে নিন।
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Link
                  href="/shop"
                  className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-bold text-on-primary shadow-xs transition-colors hover:bg-primary-hover"
                >
                  <span>শপ দেখুন</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/categories"
                  className="inline-flex min-h-11 items-center rounded-full border border-border bg-surface px-5 py-2.5 text-sm font-semibold text-foreground transition-colors hover:border-primary/40 hover:text-primary"
                >
                  ক্যাটাগরি
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-5 sm:space-y-6">
              {/* Compact Step Progress Bar */}
              <ol
                aria-label="অর্ডার ধাপ"
                className="flex items-center gap-2 overflow-x-auto rounded-2xl border border-border bg-surface px-4 py-3 text-xs font-medium [scrollbar-width:none] sm:gap-4 sm:text-sm [&::-webkit-scrollbar]:hidden"
              >
                <li className="flex shrink-0 items-center gap-2 font-bold text-primary">
                  <span className="inline-flex h-5.5 w-5.5 items-center justify-center rounded-full bg-primary text-[11px] font-bold text-on-primary">
                    ১
                  </span>
                  <span>কার্ট</span>
                </li>
                <ChevronRight
                  className="h-4 w-4 shrink-0 text-border"
                  aria-hidden="true"
                />
                <li className="flex shrink-0 items-center gap-2 text-foreground-muted">
                  <span className="inline-flex h-5.5 w-5.5 items-center justify-center rounded-full border border-border text-[11px]">
                    ২
                  </span>
                  <span>ডেলিভারি ও পেমেন্ট</span>
                </li>
                <ChevronRight
                  className="h-4 w-4 shrink-0 text-border"
                  aria-hidden="true"
                />
                <li className="flex shrink-0 items-center gap-2 text-foreground-muted">
                  <span className="inline-flex h-5.5 w-5.5 items-center justify-center rounded-full border border-border text-[11px]">
                    ৩
                  </span>
                  <span>সম্পন্ন</span>
                </li>
              </ol>

              {/* Main Flex Layout (mobile stacked, desktop side-by-side) */}
              <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
                {/* Cart Items List */}
                <div className="min-w-0 flex-1 space-y-3">
                  <ul className="space-y-3">
                    {items.map((entry) => {
                      const { product, quantity } = entry;
                      const itemKey = getCartItemKey(entry);
                      const unitPrice = entry.unitPriceBdt ?? product.priceBdt;
                      const maxStock = entry.maxStock ?? product.stockCount;
                      const variantText = entry.variantLabel ?? product.unitLabel;

                      return (
                        <li
                          key={itemKey}
                          className="rounded-2xl border border-border bg-surface p-3.5 shadow-[0_2px_10px_rgba(24,44,34,0.03)] sm:p-4"
                        >
                          <div className="flex items-start gap-3.5 sm:items-center sm:gap-4">
                            {/* Product Thumbnail */}
                            <Link
                              href={`/shop/${product.slug}`}
                              className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-border/80 bg-surface-tint sm:h-22 sm:w-22"
                            >
                              <Image
                                src={product.imageUrl}
                                alt={product.imageAlt}
                                fill
                                sizes="88px"
                                className="object-cover"
                              />
                            </Link>

                            {/* Info + Mobile Actions */}
                            <div className="min-w-0 flex-1 space-y-2">
                              <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0 space-y-0.5">
                                  <Link
                                    href={`/shop/${product.slug}`}
                                    className="line-clamp-2 text-sm font-bold leading-snug text-foreground transition-colors hover:text-primary sm:text-base"
                                  >
                                    {product.name}
                                  </Link>
                                  <p className="text-xs text-foreground-muted">
                                    {variantText} · {formatBdtPrice(unitPrice)}
                                  </p>
                                </div>

                                <button
                                  type="button"
                                  onClick={() => removeItem(itemKey)}
                                  aria-label={`${product.name} কার্ট থেকে সরান`}
                                  className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-foreground-muted transition-colors hover:bg-red-50 hover:text-danger"
                                >
                                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                                </button>
                              </div>

                              <div className="flex items-center justify-between gap-3 pt-0.5">
                                {/* Quantity Stepper */}
                                <div className="inline-flex items-center rounded-full border border-border bg-surface-tint p-0.5">
                                  <button
                                    type="button"
                                    onClick={() => updateQuantity(itemKey, quantity - 1)}
                                    aria-label={`${product.name} পরিমাণ কমান`}
                                    className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-foreground transition-colors hover:bg-surface sm:h-8 sm:w-8"
                                  >
                                    <Minus className="h-3.5 w-3.5" />
                                  </button>
                                  <span className="min-w-7 text-center text-xs font-bold text-foreground sm:min-w-8 sm:text-sm">
                                    {toBengaliNumber(quantity)}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => updateQuantity(itemKey, quantity + 1)}
                                    disabled={quantity >= maxStock}
                                    aria-label={`${product.name} পরিমাণ বাড়ান`}
                                    className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-foreground transition-colors hover:bg-surface disabled:opacity-40 sm:h-8 sm:w-8"
                                  >
                                    <Plus className="h-3.5 w-3.5" />
                                  </button>
                                </div>

                                <span className="text-sm font-extrabold text-foreground sm:text-base">
                                  {formatBdtPrice(unitPrice * quantity)}
                                </span>
                              </div>
                            </div>
                          </div>
                        </li>
                      );
                    })}
                  </ul>

                  <div className="flex items-center justify-between px-1 pt-1">
                    <Link
                      href="/shop"
                      className="text-xs font-semibold text-primary hover:underline underline-offset-4 sm:text-sm"
                    >
                      + আরও পণ্য যোগ করুন
                    </Link>

                    <button
                      type="button"
                      onClick={clearCart}
                      className="cursor-pointer text-xs font-semibold text-foreground-muted transition-colors hover:text-danger"
                    >
                      সম্পূর্ণ কার্ট খালি করুন
                    </button>
                  </div>
                </div>

                {/* Sticky Order Summary Sidebar */}
                <aside className="w-full space-y-4 rounded-2xl border border-border bg-surface p-5 shadow-[0_2px_12px_rgba(24,44,34,0.03)] lg:sticky lg:top-24 lg:w-80 lg:shrink-0">
                  <h2 className="border-b border-border pb-3 text-lg font-extrabold text-foreground">
                    অর্ডার সারাংশ
                  </h2>

                  <div className="space-y-2.5 text-sm">
                    <div className="flex justify-between text-foreground-muted">
                      <span>পণ্যের মোট ({toBengaliNumber(totalCount)}টি)</span>
                      <span className="font-semibold text-foreground">
                        {formatBdtPrice(totalAmountBdt)}
                      </span>
                    </div>
                    <div className="flex justify-between text-foreground-muted">
                      <span>আনুমানিক ডেলিভারি (ঢাকা)</span>
                      <span className="font-semibold text-foreground">
                        {formatBdtPrice(estimatedDeliveryBdt)}
                      </span>
                    </div>
                    <div className="flex justify-between border-t border-border pt-3 text-base font-extrabold text-foreground">
                      <span>সর্বমোট</span>
                      <span className="text-primary">
                        {formatBdtPrice(grandTotalBdt)}
                      </span>
                    </div>
                  </div>

                  <Link
                    href="/checkout"
                    className="inline-flex min-h-11.5 w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-bold text-on-primary shadow-xs transition-all hover:bg-primary-hover active:scale-95"
                  >
                    <span>চেকআউট করুন (COD)</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>

                  <div className="space-y-2 rounded-xl border border-[#EDE3CE] bg-[#FBF7EE] p-3.5 text-xs text-foreground/85">
                    <p className="flex items-center gap-2">
                      <Truck
                        className="h-4 w-4 shrink-0 text-[#B88424]"
                        aria-hidden="true"
                      />
                      <span>ঢাকায় ২৪–৪৮ ঘণ্টা, সারা দেশে ২–৪ দিনে ডেলিভারি</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <ShieldCheck
                        className="h-4 w-4 shrink-0 text-[#B88424]"
                        aria-hidden="true"
                      />
                      <span>ক্যাশ অন ডেলিভারি — হাতে পেয়ে টাকা দিন</span>
                    </p>
                  </div>
                </aside>
              </div>
            </div>
          )}
        </Container>
      </main>

      {/* Mobile Sticky Bottom Checkout Bar */}
      {items.length > 0 ? (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface/95 px-4 py-3 shadow-[0_-4px_20px_rgba(24,44,34,0.08)] backdrop-blur-md lg:hidden">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-[11px] font-medium text-foreground-muted">সর্বমোট</p>
              <p className="text-base font-extrabold text-primary">
                {formatBdtPrice(grandTotalBdt)}
              </p>
            </div>
            <Link
              href="/checkout"
              className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-6 text-sm font-bold text-on-primary shadow-xs active:scale-95"
            >
              <span>চেকআউট করুন</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      ) : null}

      <SiteFooter />
    </div>
  );
}
