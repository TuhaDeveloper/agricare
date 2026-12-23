"use client";

import Link from "next/link";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Loader2,
  Package,
  Phone,
  RefreshCw,
  Search,
  Truck,
} from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { formatBdtPrice, toBengaliNumber } from "@/lib/format";
import { SITE_CONFIG } from "@/lib/site-config";

interface TrackedOrderItem {
  id: string;
  productName: string;
  variantLabel?: string | null;
  quantity: number;
  unitPriceBdt: number;
  lineTotalBdt: number;
}

interface TrackedReturn {
  id: string;
  returnType: "return" | "exchange";
  reason: string;
  status: string;
  createdAt?: string | null;
}

interface TrackedOrder {
  orderNumber: string;
  customerName: string;
  city: string;
  address: string;
  status: string;
  paymentStatus: string;
  subtotalBdt: number;
  deliveryFeeBdt: number;
  discountBdt: number;
  totalBdt: number;
  courierName?: string | null;
  trackingCode?: string | null;
  createdAt?: string | null;
  items: TrackedOrderItem[];
  returns: TrackedReturn[];
}

const STATUS_STEPS = [
  { key: "pending", label: "অর্ডার গৃহীত" },
  { key: "confirmed", label: "নিশ্চিত" },
  { key: "packed", label: "প্যাকেজিং" },
  { key: "shipped", label: "কুরিয়ারে পাঠানো" },
  { key: "delivered", label: "সম্পন্ন" },
] as const;

const STATUS_LABELS: Record<string, string> = {
  pending: "অপেক্ষমান",
  confirmed: "নিশ্চিত হয়েছে",
  packed: "প্যাক করা হয়েছে",
  shipped: "পথে রয়েছে",
  delivered: "ডেলিভারি সম্পন্ন",
  cancelled: "বাতিল",
  returned: "রিটার্ন সম্পন্ন",
};

const RETURN_STATUS_LABELS: Record<string, string> = {
  requested: "অনুরোধ গৃহীত",
  approved: "অনুমোদিত",
  rejected: "প্রত্যাখ্যাত",
  completed: "সম্পন্ন",
};

export function TrackOrderClient() {
  const searchParams = useSearchParams();
  const [orderNumber, setOrderNumber] = useState(
    searchParams.get("order") ?? ""
  );
  const [phone, setPhone] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [order, setOrder] = useState<TrackedOrder | null>(null);

  const [returnType, setReturnType] = useState<"return" | "exchange">("return");
  const [returnReason, setReturnReason] = useState("");
  const [isSubmittingReturn, setIsSubmittingReturn] = useState(false);
  const [returnFeedback, setReturnFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  async function fetchOrder(targetOrderNumber: string, targetPhone: string) {
    setIsLoading(true);
    setErrorMessage(null);
    setReturnFeedback(null);

    try {
      const query = new URLSearchParams({
        orderNumber: targetOrderNumber.trim(),
        phone: targetPhone.trim(),
      });
      const response = await fetch(`/api/orders/track?${query.toString()}`);
      const data = (await response.json()) as {
        message?: string;
        order?: TrackedOrder;
      };

      if (!response.ok || !data.order) {
        setOrder(null);
        throw new Error(
          data.message || "অর্ডার খুঁজে পাওয়া যায়নি। নম্বর ও ফোন যাচাই করুন।"
        );
      }

      setOrder(data.order);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "অর্ডার ট্র্যাক করা যায়নি।"
      );
    } finally {
      setIsLoading(false);
    }
  }

  function handleSearch(event: FormEvent) {
    event.preventDefault();
    if (!orderNumber.trim() || !phone.trim()) {
      setErrorMessage("অনুগ্রহ করে অর্ডার নম্বর এবং মোবাইল নম্বর লিখুন।");
      return;
    }
    void fetchOrder(orderNumber, phone);
  }

  async function handleReturnSubmit(event: FormEvent) {
    event.preventDefault();
    if (!order || isSubmittingReturn) return;

    if (returnReason.trim().length < 5) {
      setReturnFeedback({
        type: "error",
        text: "অনুগ্রহ করে রিটার্ন বা এক্সচেঞ্জের কারণ বিস্তারিত লিখুন।",
      });
      return;
    }

    setIsSubmittingReturn(true);
    setReturnFeedback(null);

    try {
      const response = await fetch("/api/orders/return-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderNumber: order.orderNumber,
          phone: phone.trim(),
          returnType,
          reason: returnReason.trim(),
        }),
      });
      const data = (await response.json()) as { message?: string };

      if (!response.ok) {
        throw new Error(data.message || "অনুরোধ পাঠানো যায়নি।");
      }

      setReturnReason("");
      setReturnFeedback({
        type: "success",
        text: data.message ?? "আপনার রিটার্ন/এক্সচেঞ্জ অনুরোধ গৃহীত হয়েছে।",
      });
      await fetchOrder(order.orderNumber, phone);
    } catch (err) {
      setReturnFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "সমস্যা হয়েছে।",
      });
    } finally {
      setIsSubmittingReturn(false);
    }
  }

  const activeStepIndex = order
    ? STATUS_STEPS.findIndex((step) => step.key === order.status)
    : -1;

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Tracking Search Card */}
      <form
        onSubmit={handleSearch}
        className="rounded-2xl border border-border bg-surface p-5 shadow-[0_2px_12px_rgba(24,44,34,0.03)] sm:p-6"
      >
        <div className="flex flex-col gap-4 md:flex-row md:items-end">
          <div className="min-w-0 flex-1">
            <label
              htmlFor="track-order-number"
              className="mb-1.5 block text-xs font-bold text-foreground sm:text-sm"
            >
              অর্ডার নম্বর
            </label>
            <input
              id="track-order-number"
              type="text"
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value)}
              placeholder="যেমন: CG-20261223-1234"
              className="h-11 w-full rounded-xl border border-border bg-surface-tint px-4 text-sm text-foreground placeholder:text-foreground-muted focus:border-primary/50 focus:outline-none"
            />
          </div>

          <div className="min-w-0 flex-1">
            <label
              htmlFor="track-order-phone"
              className="mb-1.5 block text-xs font-bold text-foreground sm:text-sm"
            >
              মোবাইল নম্বর
            </label>
            <input
              id="track-order-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="01XXXXXXXXX"
              className="h-11 w-full rounded-xl border border-border bg-surface-tint px-4 text-sm text-foreground placeholder:text-foreground-muted focus:border-primary/50 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full bg-primary px-7 text-sm font-bold text-on-primary shadow-xs transition-all hover:bg-primary-hover active:scale-95 disabled:opacity-50 md:w-auto"
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Search className="h-4 w-4" aria-hidden="true" />
            )}
            <span>ট্র্যাক করুন</span>
          </button>
        </div>

        {errorMessage ? (
          <p
            role="alert"
            className="mt-4 flex items-center gap-2 rounded-xl border border-danger/30 bg-red-50 px-4 py-2.5 text-xs font-medium text-danger sm:text-sm"
          >
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{errorMessage}</span>
          </p>
        ) : null}
      </form>

      {/* Helpful Empty Guide Strip when no order searched yet */}
      {!order ? (
        <div className="flex flex-col gap-4 rounded-2xl border border-[#EDE3CE] bg-[#FBF7EE] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="space-y-1">
            <h2 className="text-sm font-extrabold text-foreground sm:text-base">
              অর্ডার নম্বর খুঁজে পাচ্ছেন না?
            </h2>
            <p className="text-xs leading-relaxed text-foreground-muted sm:text-sm">
              অর্ডার নিশ্চিত করার পর SMS বা ইমেইলে পাঠানো অর্ডার নম্বর এবং আপনার মোবাইল নম্বর দিয়ে ট্র্যাক করুন।
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href={`tel:${SITE_CONFIG.contact.phoneRaw}`}
              className="inline-flex h-10 shrink-0 items-center gap-2 rounded-full border border-[#E0D4B9] bg-surface px-4 text-xs font-bold text-foreground transition-colors hover:border-primary/40 hover:text-primary sm:text-sm"
            >
              <Phone className="h-4 w-4 text-[#B88424]" aria-hidden="true" />
              <span>{SITE_CONFIG.contact.phoneDisplay}</span>
            </a>
            <Link
              href="/support"
              className="inline-flex h-10 shrink-0 items-center rounded-full bg-primary px-4 text-xs font-bold text-on-primary transition-colors hover:bg-primary-hover sm:text-sm"
            >
              সহায়তা কেন্দ্র
            </Link>
          </div>
        </div>
      ) : (
        /* Order Found Result Layout (bulletproof flex-row on lg+) */
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
          {/* Left Column: Status + Items */}
          <div className="min-w-0 flex-1 space-y-5">
            <section className="rounded-2xl border border-border bg-surface p-5 shadow-[0_2px_10px_rgba(24,44,34,0.03)] sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
                <div>
                  <p className="text-xs text-foreground-muted">অর্ডার নম্বর</p>
                  <h2 className="text-lg font-extrabold text-foreground sm:text-xl">
                    {order.orderNumber}
                  </h2>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EAF4ED] px-3.5 py-1 text-xs font-bold text-primary">
                  <Truck className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{STATUS_LABELS[order.status] ?? order.status}</span>
                </span>
              </div>

              {order.status !== "cancelled" && order.status !== "returned" ? (
                <ol className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-5">
                  {STATUS_STEPS.map((step, index) => {
                    const completed = activeStepIndex >= index;
                    return (
                      <li
                        key={step.key}
                        className={`flex flex-col items-center rounded-xl border px-2.5 py-3 text-center text-xs font-semibold transition-colors ${
                          completed
                            ? "border-primary/40 bg-[#EAF4ED]/80 text-primary"
                            : "border-border bg-surface-tint text-foreground-muted"
                        }`}
                      >
                        <span
                          className={`mb-1.5 inline-flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold ${
                            completed
                              ? "bg-primary text-white"
                              : "border border-border bg-surface text-foreground-muted"
                          }`}
                        >
                          {completed ? (
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            toBengaliNumber(index + 1)
                          )}
                        </span>
                        <span className="leading-snug">{step.label}</span>
                      </li>
                    );
                  })}
                </ol>
              ) : null}

              <dl className="mt-5 grid grid-cols-1 gap-3 border-t border-border pt-4 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-xs text-foreground-muted">গ্রাহক</dt>
                  <dd className="font-bold text-foreground">
                    {order.customerName}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-foreground-muted">ডেলিভারি ঠিকানা</dt>
                  <dd className="font-medium text-foreground">
                    {order.address}, {order.city}
                  </dd>
                </div>
                {order.courierName ? (
                  <div>
                    <dt className="text-xs text-foreground-muted">কুরিয়ার</dt>
                    <dd className="font-medium text-foreground">
                      {order.courierName}
                      {order.trackingCode ? ` (${order.trackingCode})` : ""}
                    </dd>
                  </div>
                ) : null}
                <div>
                  <dt className="text-xs text-foreground-muted">মোট মূল্য</dt>
                  <dd className="text-base font-extrabold text-primary">
                    {formatBdtPrice(order.totalBdt)}
                  </dd>
                </div>
              </dl>
            </section>

            <section className="rounded-2xl border border-border bg-surface p-5 shadow-[0_2px_10px_rgba(24,44,34,0.03)] sm:p-6">
              <h3 className="flex items-center gap-2 text-base font-extrabold text-foreground">
                <Package className="h-4.5 w-4.5 text-primary" aria-hidden="true" />
                <span>অর্ডারকৃত পণ্যসমূহ</span>
              </h3>
              <ul className="mt-4 divide-y divide-border">
                {order.items.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between gap-3 py-3 text-sm"
                  >
                    <div>
                      <p className="font-bold text-foreground">
                        {item.productName}
                      </p>
                      <p className="text-xs text-foreground-muted">
                        {item.variantLabel ? `${item.variantLabel} · ` : ""}
                        {toBengaliNumber(item.quantity)} ×{" "}
                        {formatBdtPrice(item.unitPriceBdt)}
                      </p>
                    </div>
                    <span className="font-bold text-foreground">
                      {formatBdtPrice(item.lineTotalBdt)}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          {/* Right Column: Return / Exchange Form */}
          <div className="w-full lg:w-96 lg:shrink-0">
            <section className="rounded-2xl border border-border bg-surface p-5 shadow-[0_2px_10px_rgba(24,44,34,0.03)] sm:p-6">
              <h3 className="flex items-center gap-2 text-base font-extrabold text-foreground">
                <RefreshCw className="h-4.5 w-4.5 text-primary" aria-hidden="true" />
                <span>রিটার্ন বা এক্সচেঞ্জ অনুরোধ</span>
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-foreground-muted">
                ডেলিভারির পর পণ্য ক্ষতিগ্রস্ত হলে বা পরিবর্তন করতে চাইলে ৭ দিনের মধ্যে এখান থেকে অনুরোধ পাঠান।
              </p>

              <form onSubmit={handleReturnSubmit} className="mt-4 space-y-4">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setReturnType("return")}
                    className={`cursor-pointer rounded-full border px-3 py-2 text-xs font-bold transition-colors sm:text-sm ${
                      returnType === "return"
                        ? "border-primary bg-primary text-on-primary"
                        : "border-border bg-surface-tint text-foreground hover:border-primary/40"
                    }`}
                  >
                    রিটার্ন
                  </button>
                  <button
                    type="button"
                    onClick={() => setReturnType("exchange")}
                    className={`cursor-pointer rounded-full border px-3 py-2 text-xs font-bold transition-colors sm:text-sm ${
                      returnType === "exchange"
                        ? "border-primary bg-primary text-on-primary"
                        : "border-border bg-surface-tint text-foreground hover:border-primary/40"
                    }`}
                  >
                    এক্সচেঞ্জ
                  </button>
                </div>

                <div>
                  <label
                    htmlFor="return-reason"
                    className="mb-1.5 block text-xs font-bold text-foreground"
                  >
                    কারণ লিখুন
                  </label>
                  <textarea
                    id="return-reason"
                    rows={3}
                    value={returnReason}
                    onChange={(e) => setReturnReason(e.target.value)}
                    placeholder="যেমন: পণ্যের মাপ পরিবর্তন করতে চাই বা প্যাকেট ক্ষতিগ্রস্ত হয়েছে"
                    className="w-full rounded-xl border border-border bg-surface-tint p-3 text-sm text-foreground placeholder:text-foreground-muted focus:border-primary/50 focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmittingReturn}
                  className="inline-flex h-11 w-full cursor-pointer items-center justify-center rounded-full bg-primary text-sm font-bold text-on-primary shadow-xs transition-colors hover:bg-primary-hover disabled:opacity-50"
                >
                  {isSubmittingReturn ? "পাঠানো হচ্ছে..." : "অনুরোধ জমা দিন"}
                </button>

                {returnFeedback ? (
                  <p
                    className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold ${
                      returnFeedback.type === "success"
                        ? "border-primary/30 bg-[#EAF4ED] text-primary"
                        : "border-danger/30 bg-red-50 text-danger"
                    }`}
                  >
                    {returnFeedback.type === "success" ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                    ) : (
                      <AlertCircle className="h-4 w-4 shrink-0" />
                    )}
                    <span>{returnFeedback.text}</span>
                  </p>
                ) : null}
              </form>

              {order.returns.length > 0 ? (
                <div className="mt-5 border-t border-border pt-4">
                  <h4 className="text-xs font-bold text-foreground">
                    পূর্বের রিটার্ন/এক্সচেঞ্জ অনুরোধ
                  </h4>
                  <ul className="mt-2 space-y-2">
                    {order.returns.map((ret) => (
                      <li
                        key={ret.id}
                        className="rounded-xl border border-border bg-surface-tint p-3 text-xs"
                      >
                        <div className="flex items-center justify-between font-bold text-foreground">
                          <span>
                            {ret.returnType === "exchange" ? "এক্সচেঞ্জ" : "রিটার্ন"}
                          </span>
                          <span className="text-primary">
                            {RETURN_STATUS_LABELS[ret.status] ?? ret.status}
                          </span>
                        </div>
                        <p className="mt-1 text-foreground-muted">{ret.reason}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
