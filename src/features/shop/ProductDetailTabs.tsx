"use client";

import Link from "next/link";
import { useState } from "react";
import { ProductReviewsSection } from "@/features/shop/ProductReviewsSection";
import { toBengaliNumber } from "@/lib/format";
import type { Guide, Product } from "@/types/content";

type TabId = "description" | "usage" | "reviews" | "qa";

interface ProductDetailTabsProps {
  product: Product;
  guides: Guide[];
}

const SAMPLE_QA = [
  {
    q: "এটি কি ছাদবাগান ও বারান্দার সব ধরনের গাছে ব্যবহার করা যাবে?",
    a: "হ্যাঁ, এটি মরিচ, টমেটো, লেবু, ফুল ও ইনডোর প্ল্যান্টসহ সকল ধরনের টবের গাছে নিশ্চিন্তে ব্যবহার করতে পারবেন।",
  },
  {
    q: "পণ্যটি হাতে পেয়ে টাকা পরিশোধ করা যাবে কি?",
    a: "হ্যাঁ, আমরা সারা দেশে ক্যাশ অন ডেলিভারি (COD) সুবিধা দিয়ে থাকি। পণ্য দেখে তারপর মূল্য পরিশোধ করতে পারবেন।",
  },
] as const;

/**
 * Clean 4-tab product information card matching the reference layout.
 */
export function ProductDetailTabs({ product, guides }: ProductDetailTabsProps) {
  const [activeTab, setActiveTab] = useState<TabId>("description");

  const tabs: { id: TabId; label: string }[] = [
    { id: "description", label: "পণ্যের বিবরণ" },
    { id: "usage", label: "ব্যবহারের নিয়ম ও উপাদান" },
    { id: "reviews", label: `রিভিউ (${toBengaliNumber(product.reviewCount)})` },
    { id: "qa", label: `প্রশ্ন ও উত্তর (${toBengaliNumber(SAMPLE_QA.length)})` },
  ];

  return (
    <section
      aria-label="পণ্যের বিস্তারিত তথ্য"
      className="overflow-hidden rounded-2xl border border-border bg-surface shadow-[0_2px_10px_rgba(24,44,34,0.03)]"
    >
      {/* Horizontal Underline Tab Strip */}
      <div
        role="tablist"
        aria-label="পণ্যের তথ্য ট্যাব"
        className="flex items-center gap-6 overflow-x-auto border-b border-border px-5 sm:px-7"
      >
        {tabs.map((tab) => {
          const active = tab.id === activeTab;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`relative shrink-0 cursor-pointer py-4 text-xs font-semibold whitespace-nowrap transition-colors sm:text-sm ${
                active
                  ? "font-bold text-primary after:absolute after:right-0 after:bottom-0 after:left-0 after:h-[2.5px] after:rounded-full after:bg-primary"
                  : "text-foreground-muted hover:text-primary"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content Panel */}
      <div className="p-5 sm:p-7">
        {activeTab === "description" ? (
          <div className="space-y-4 text-sm leading-relaxed text-foreground/90 sm:text-[15px]">
            <p>{product.shortDescription}</p>
            <ul className="space-y-2 pt-1">
              {product.details.map((detail, idx) => (
                <li key={detail} className="flex items-start gap-2.5">
                  <span
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary"
                    aria-hidden="true"
                  />
                  <span>
                    <strong className="font-bold text-foreground">
                      {idx === 0
                        ? "উপাদান ও বৈশিষ্ট্য: "
                        : idx === 1
                        ? "ব্যবহার বিধি: "
                        : "সংরক্ষণ: "}
                    </strong>
                    {detail}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {activeTab === "usage" ? (
          <div className="space-y-5 text-sm text-foreground/90">
            <div>
              <h3 className="mb-2.5 text-base font-bold text-foreground">
                উপযোগী বাগান ও গাছ
              </h3>
              <div className="flex flex-wrap gap-2">
                {product.cropTypes.map((crop) => (
                  <span
                    key={crop}
                    className="rounded-full border border-border bg-surface-tint px-3.5 py-1 text-xs font-semibold text-foreground"
                  >
                    {crop}
                  </span>
                ))}
              </div>
            </div>

            {guides.length > 0 ? (
              <div className="border-t border-border pt-4">
                <h3 className="mb-2 text-base font-bold text-foreground">
                  সংশ্লিষ্ট বাগান গাইড
                </h3>
                <ul className="space-y-2">
                  {guides.slice(0, 3).map((guide) => (
                    <li key={guide.id}>
                      <Link
                        href={`/guides/${guide.slug}`}
                        className="font-semibold text-primary hover:underline underline-offset-4"
                      >
                        {guide.title} →
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        ) : null}

        {activeTab === "reviews" ? (
          <ProductReviewsSection
            slug={product.slug}
            initialReviews={product.reviews}
          />
        ) : null}

        {activeTab === "qa" ? (
          <div className="divide-y divide-border">
            {SAMPLE_QA.map((item) => (
              <div key={item.q} className="space-y-1.5 py-3.5 first:pt-0 last:pb-0">
                <p className="text-sm font-bold text-foreground sm:text-[15px]">
                  প্রশ্ন: {item.q}
                </p>
                <p className="text-sm leading-relaxed text-foreground-muted">
                  উত্তর: {item.a}
                </p>
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}
