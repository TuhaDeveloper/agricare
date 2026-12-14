"use client";

import Image from "next/image";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Lock,
  ShieldCheck,
  Tag,
  Truck,
} from "lucide-react";
import { useRef, useState, type FormEvent } from "react";
import { Button, LinkButton } from "@/components/ui/Button";
import { getCartItemKey, useCart } from "@/features/cart/CartProvider";
import { trackEvent } from "@/lib/analytics";
import { formatBdtPrice, toBengaliNumber } from "@/lib/format";

const DISTRICTS = [
  "ঢাকা",
  "চট্টগ্রাম",
  "রাজশাহী",
  "খুলনা",
  "সিলেট",
  "রংপুর",
  "বরিশাল",
  "ময়মনসিংহ",
] as const;

interface OrderConfirmation {
  orderId: string;
  message: string;
  customerName: string;
  phone: string;
  city: string;
  area: string;
  address: string;
  totalBdt: number;
}

/**
 * Real-world Bangladeshi e-commerce Cash-on-Delivery (COD) checkout flow.
 */
export function CheckoutForm() {
  const { items, totalAmountBdt, clearCart } = useCart();

  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState<string>("ঢাকা");
  const [area, setArea] = useState("");
  const [address, setAddress] = useState("");
  const [note, setNote] = useState("");

  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [couponMessage, setCouponMessage] = useState<string | null>(null);

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState<OrderConfirmation | null>(null);
  const idempotencyKeyRef = useRef<string | null>(null);

  const deliveryFeeBdt = city === "ঢাকা" ? 60 : 120;
  const discountBdt =
    appliedCoupon === "KRISHI10" ? Math.round(totalAmountBdt * 0.1) : 0;
  const grandTotalBdt =
    totalAmountBdt - discountBdt + (items.length > 0 ? deliveryFeeBdt : 0);

  function handleApplyCoupon() {
    const code = couponInput.trim().toUpperCase();
    if (!code) {
      setCouponMessage("কুপন কোড লিখুন।");
      return;
    }
    if (code === "KRISHI10") {
      setAppliedCoupon("KRISHI10");
      setCouponMessage("KRISHI10 কুপন প্রযোজ্য হয়েছে (১০% ছাড়)।");
    } else {
      setAppliedCoupon(null);
      setCouponMessage("কুপন কোডটি সঠিক নয়।");
    }
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (isSubmitting || items.length === 0) return;

    const cleanName = customerName.trim();
    const cleanPhone = phone.trim().replace(/[\s-]/g, "");
    const cleanArea = area.trim();
    const cleanAddress = address.trim();

    if (cleanName.length < 2) {
      setErrorMessage("অনুগ্রহ করে আপনার পুরো নাম লিখুন।");
      return;
    }

    if (!/^01[3-9]\d{8}$/.test(cleanPhone)) {
      setErrorMessage(
        "সঠিক ১১ সংখ্যার বাংলাদেশি মোবাইল নম্বর দিন (যেমন: 017XXXXXXXX)।"
      );
      return;
    }

    if (cleanArea.length < 2) {
      setErrorMessage("অনুগ্রহ করে আপনার এলাকা বা থানার নাম লিখুন।");
      return;
    }

    if (cleanAddress.length < 6) {
      setErrorMessage("অনুগ্রহ করে বাসা/হোল্ডিং নম্বর ও রাস্তা সহ পূর্ণ ঠিকানা লিখুন।");
      return;
    }

    if (!idempotencyKeyRef.current) {
      idempotencyKeyRef.current =
        typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : `ks-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: cleanName,
          phone: cleanPhone,
          city,
          address: `${cleanArea}, ${cleanAddress}`,
          note: note.trim(),
          couponCode: appliedCoupon,
          idempotencyKey: idempotencyKeyRef.current,
          items: items.map((entry) => ({
            productId: entry.product.id,
            variantId: entry.variantId,
            quantity: entry.quantity,
          })),
        }),
      });

      const data = (await response.json()) as {
        orderId?: string;
        message?: string;
      };

      if (!response.ok) {
        throw new Error(data.message || "অর্ডার সম্পন্ন করা যায়নি।");
      }

      const finalTotal = grandTotalBdt;
      idempotencyKeyRef.current = null;
      clearCart();
      trackEvent("order_placed", { totalBdt: finalTotal });
      setConfirmation({
        orderId: data.orderId ?? "KS-ORDER",
        message: data.message ?? "আপনার অর্ডারটি সফলভাবে গৃহীত হয়েছে।",
        customerName: cleanName,
        phone: cleanPhone,
        city,
        area: cleanArea,
        address: cleanAddress,
        totalBdt: finalTotal,
      });
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "অর্ডার প্রক্রিয়াকরণে সমস্যা হয়েছে।"
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  if (confirmation) {
    return (
      <div className="mx-auto max-w-xl rounded-lg border border-border bg-surface p-6 shadow-xs sm:p-8">
        <div className="text-center">
          <CheckCircle2 className="mx-auto h-12 w-12 text-primary" aria-hidden="true" />
          <h2 className="mt-3 text-2xl font-bold text-foreground">
            ধন্যবাদ! আপনার অর্ডার গৃহীত হয়েছে
          </h2>
          <p className="mt-1 text-sm text-foreground-muted">
            অর্ডার আইডি:{" "}
            <strong className="font-semibold text-foreground">
              {confirmation.orderId}
            </strong>
          </p>
        </div>

        <div className="mt-6 space-y-2 rounded-lg border border-border bg-background p-4 text-sm">
          <p className="font-medium text-foreground">{confirmation.message}</p>
          <div className="space-y-1 border-t border-border pt-2.5 text-foreground-muted">
            <p>
              গ্রাহক: <span className="text-foreground">{confirmation.customerName}</span> (
              {confirmation.phone})
            </p>
            <p>
              ঠিকানা:{" "}
              <span className="text-foreground">
                {confirmation.address}, {confirmation.area}, {confirmation.city}
              </span>
            </p>
            <p>
              মোট পরিশোধযোগ্য (COD):{" "}
              <strong className="text-primary">
                {formatBdtPrice(confirmation.totalBdt)}
              </strong>
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <LinkButton
            href={`/track-order?order=${encodeURIComponent(confirmation.orderId)}`}
            variant="primary"
          >
            অর্ডার ট্র্যাক করুন
          </LinkButton>
          <LinkButton href="/shop" variant="outline">
            আরও কেনাকাটা করুন
          </LinkButton>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="rounded-lg border border-border bg-surface p-8 text-center">
        <p className="text-base text-foreground-muted">
          চেকআউট করার জন্য আপনার কার্টে অন্তত একটি পণ্য যোগ করুন।
        </p>
        <div className="mt-5">
          <LinkButton href="/shop" variant="primary">
            দোকানে যান
          </LinkButton>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Step Progress Bar */}
      <ol
        aria-label="চেকআউট ধাপ"
        className="flex flex-wrap items-center gap-3 rounded-lg border border-border bg-surface px-4 py-3 text-xs font-medium sm:gap-6 sm:text-sm"
      >
        <li className="flex items-center gap-2 text-primary">
          <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-surface-muted text-xs font-bold text-primary">
            ✓
          </span>
          <Link href="/cart" className="hover:underline">
            কার্ট
          </Link>
        </li>
        <li className="text-border" aria-hidden="true">
          /
        </li>
        <li className="flex items-center gap-2 font-bold text-foreground">
          <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-primary text-xs font-bold text-on-primary">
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

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start"
      >
        {/* Left: Delivery & COD Payment */}
        <div className="space-y-5 lg:col-span-7">
          <section className="space-y-4 rounded-lg border border-border bg-surface p-4 sm:p-6">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h2 className="text-base font-bold text-foreground sm:text-lg">
                ১. যোগাযোগ ও ডেলিভারি ঠিকানা
              </h2>
              <span className="text-xs text-foreground-muted">* চিহ্নিত ঘর আবশ্যক</span>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label
                  htmlFor="checkout-name"
                  className="mb-1 block text-sm font-medium text-foreground"
                >
                  প্রাপকের নাম *
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="আপনার পূর্ণ নাম লিখুন"
                  className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm text-foreground placeholder:text-foreground-muted"
                />
              </div>

              <div>
                <label
                  htmlFor="checkout-phone"
                  className="mb-1 block text-sm font-medium text-foreground"
                >
                  মোবাইল নম্বর *
                </label>
                <input
                  id="checkout-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="017XXXXXXXX"
                  className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm text-foreground placeholder:text-foreground-muted"
                />
              </div>

              <div>
                <label
                  htmlFor="checkout-city"
                  className="mb-1 block text-sm font-medium text-foreground"
                >
                  জেলা *
                </label>
                <select
                  id="checkout-city"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm text-foreground"
                >
                  {DISTRICTS.map((district) => (
                    <option key={district} value={district}>
                      {district}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="checkout-area"
                  className="mb-1 block text-sm font-medium text-foreground"
                >
                  এলাকা / থানা *
                </label>
                <input
                  id="checkout-area"
                  type="text"
                  required
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  placeholder="যেমন: মিরপুর-১০, ধানমন্ডি, উত্তরা"
                  className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm text-foreground placeholder:text-foreground-muted"
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="checkout-address"
                  className="mb-1 block text-sm font-medium text-foreground"
                >
                  বাসা / রাস্তা / ফ্ল্যাট নম্বর *
                </label>
                <textarea
                  id="checkout-address"
                  rows={2}
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="বাসা নং, রোড নং, ব্লক বা পরিচিত স্থান"
                  className="w-full rounded-md border border-border bg-background p-3 text-sm text-foreground placeholder:text-foreground-muted"
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="checkout-note"
                  className="mb-1 block text-sm font-medium text-foreground"
                >
                  ডেলিভারি নোট (ঐচ্ছিক)
                </label>
                <input
                  id="checkout-note"
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="যেমন: দুপুর ২টার পর ডেলিভারি দিলে সুবিধা হয়"
                  className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm text-foreground placeholder:text-foreground-muted"
                />
              </div>
            </div>
          </section>

          <section className="space-y-3 rounded-lg border border-border bg-surface p-4 sm:p-6">
            <h2 className="border-b border-border pb-3 text-base font-bold text-foreground sm:text-lg">
              ২. ডেলিভারি ও পেমেন্ট পদ্ধতি
            </h2>

            <div className="rounded-md border border-border bg-background px-3.5 py-2.5 text-xs text-foreground-muted sm:text-sm">
              <span className="font-semibold text-foreground">আনুমানিক ডেলিভারি সময়:</span>{" "}
              {city === "ঢাকা"
                ? "ঢাকা সিটির ভেতরে ২৪–৪৮ ঘণ্টা (চার্জ ৳ ৬০)"
                : "ঢাকার বাইরে ২–৪ কার্যদিবস (চার্জ ৳ ১২০)"}
            </div>

            <div className="flex items-start gap-3 rounded-md border-2 border-primary bg-surface-muted/60 p-3.5">
              <input
                id="payment-cod"
                type="radio"
                name="paymentMethod"
                value="cod"
                checked
                readOnly
                className="mt-1 h-4 w-4 accent-primary"
              />
              <label htmlFor="payment-cod" className="space-y-0.5">
                <span className="flex items-center gap-2 text-sm font-bold text-foreground sm:text-base">
                  <Truck className="h-4 w-4 text-primary" aria-hidden="true" />
                  <span>ক্যাশ অন ডেলিভারি (Cash on Delivery)</span>
                </span>
                <span className="block text-xs text-foreground-muted sm:text-sm">
                  পণ্য হাতে পেয়ে যাচাই করে ডেলিভারি প্রতিনিধিকে নগদ টাকা পরিশোধ করুন।
                </span>
              </label>
            </div>
          </section>

          {errorMessage ? (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-md border border-danger/30 bg-danger/5 p-3.5 text-sm text-danger"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{errorMessage}</span>
            </div>
          ) : null}
        </div>

        {/* Right: Sticky Order Summary */}
        <aside className="space-y-4 rounded-lg border border-border bg-surface p-4 sm:p-6 lg:sticky lg:top-20 lg:col-span-5">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <h2 className="text-base font-bold text-foreground sm:text-lg">
              অর্ডার সারাংশ
            </h2>
            <Link
              href="/cart"
              className="text-xs font-medium text-primary hover:underline underline-offset-4"
            >
              কার্ট পরিবর্তন করুন
            </Link>
          </div>

          <ul className="divide-y divide-border">
            {items.map((entry) => {
              const { product, quantity } = entry;
              const unitPrice = entry.unitPriceBdt ?? product.priceBdt;
              return (
              <li
                key={getCartItemKey(entry)}
                className="flex items-center justify-between gap-3 py-3"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-md border border-border bg-surface-muted">
                    <Image
                      src={product.imageUrl}
                      alt={product.imageAlt}
                      fill
                      sizes="48px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {product.name}
                    </p>
                    <p className="text-xs text-foreground-muted">
                      {entry.variantLabel ? `${entry.variantLabel} · ` : ""}
                      {toBengaliNumber(quantity)} × {formatBdtPrice(unitPrice)}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 text-sm font-semibold text-foreground">
                  {formatBdtPrice(unitPrice * quantity)}
                </span>
              </li>
              );
            })}
          </ul>

          {/* Coupon Box */}
          <div className="border-t border-border pt-3">
            <div className="flex gap-2">
              <label htmlFor="coupon-input" className="sr-only">
                কুপন কোড
              </label>
              <div className="relative flex-1">
                <Tag
                  className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-foreground-muted"
                  aria-hidden="true"
                />
                <input
                  id="coupon-input"
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="কুপন কোড (যেমন: KRISHI10)"
                  className="h-9 w-full rounded-md border border-border bg-background pr-2.5 pl-8 text-xs text-foreground placeholder:text-foreground-muted"
                />
              </div>
              <button
                type="button"
                onClick={handleApplyCoupon}
                className="h-9 rounded-md border border-border bg-background px-3 text-xs font-semibold text-foreground hover:bg-surface-muted"
              >
                প্রয়োগ
              </button>
            </div>
            {couponMessage ? (
              <p
                className={`mt-1.5 text-xs ${
                  appliedCoupon ? "text-primary" : "text-danger"
                }`}
              >
                {couponMessage}
              </p>
            ) : null}
          </div>

          <div className="space-y-2 border-t border-border pt-3 text-sm">
            <div className="flex justify-between text-foreground-muted">
              <span>পণ্যের মূল্য</span>
              <span>{formatBdtPrice(totalAmountBdt)}</span>
            </div>
            <div className="flex justify-between text-foreground-muted">
              <span>ডেলিভারি চার্জ ({city})</span>
              <span>{formatBdtPrice(deliveryFeeBdt)}</span>
            </div>
            {discountBdt > 0 ? (
              <div className="flex justify-between text-primary">
                <span>কুপন ছাড় ({appliedCoupon})</span>
                <span>-{formatBdtPrice(discountBdt)}</span>
              </div>
            ) : null}
            <div className="flex justify-between border-t border-border pt-2.5 text-base font-bold text-foreground">
              <span>মোট পরিশোধযোগ্য</span>
              <span className="text-primary">{formatBdtPrice(grandTotalBdt)}</span>
            </div>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            disabled={isSubmitting}
            className="w-full rounded-md"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>অর্ডার নিশ্চিত হচ্ছে...</span>
              </>
            ) : (
              <>
                <Lock className="h-4 w-4" aria-hidden="true" />
                <span>অর্ডার কনফার্ম করুন ({formatBdtPrice(grandTotalBdt)})</span>
              </>
            )}
          </Button>

          <p className="flex items-center justify-center gap-1.5 text-xs text-foreground-muted">
            <ShieldCheck className="h-4 w-4 text-primary" aria-hidden="true" />
            <span>১০০% আসল পণ্য · ৭ দিনের সহজ রিটার্ন</span>
          </p>
        </aside>
      </form>
    </div>
  );
}
