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

interface ComboOffer {
  id: string;
  title: string;
  subtitle: string;
  priceBdt: number;
  originalPriceBdt?: number;
  fallbackProductSlug: string;
}

const COMBO_OFFERS: ComboOffer[] = [
  {
    id: "combo-starter",
    title: "নতুন ছাদ বাগান স্টার্টার কিট",
    subtitle: "নতুন ছাদ বাগান শুরুর প্রয়োজনীয় কিট - ১৬ পিস",
    priceBdt: 1250,
    originalPriceBdt: 1550,
    fallbackProductSlug: "gacher-jatner-kit",
  },
  {
    id: "combo-nutrition",
    title: "ফুল ও ফল গাছের পুষ্টি কম্বো",
    subtitle: "ফুল ও ফল গাছের দ্রুত বৃদ্ধির জৈব কম্বো",
    priceBdt: 850,
    fallbackProductSlug: "potting-mix",
  },
  {
    id: "combo-pest",
    title: "কীট-পতঙ্গ সুরক্ষা কম্বো",
    subtitle: "কীট-পতঙ্গ ও ছত্রাক থেকে সুরক্ষার সম্পূর্ণ সমাধান",
    priceBdt: 550,
    originalPriceBdt: 680,
    fallbackProductSlug: "vermi-compost-3kg",
  },
];

/**
 * Special combo pack offers section matching the ChashGhor storefront design.
 */
export function ComboPacksSection({ products }: ComboPacksSectionProps) {
  const { addItem } = useCart();
  const [addedId, setAddedId] = useState<string | null>(null);

  function handleAddCombo(offer: ComboOffer) {
    const matched =
      products.find((p) => p.slug === offer.fallbackProductSlug) ?? products[0];
    if (matched) {
      addItem({
        ...matched,
        id: offer.id,
        name: offer.title,
        priceBdt: offer.priceBdt,
        originalPriceBdt: offer.originalPriceBdt,
      });
      setAddedId(offer.id);
      window.setTimeout(() => setAddedId(null), 1300);
    }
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
          {COMBO_OFFERS.map((offer) => {
            const isAdded = addedId === offer.id;
            return (
              <article
                key={offer.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-surface p-5 shadow-[0_2px_10px_rgba(24,44,34,0.03)] transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/35 hover:shadow-md"
              >
                <div className="space-y-1.5">
                  <div className="flex items-start justify-between gap-3">
                    <Link
                      href={`/shop?q=${encodeURIComponent(offer.title)}`}
                      className="text-base font-bold leading-snug text-foreground hover:text-primary sm:text-[17px]"
                    >
                      {offer.title}
                    </Link>
                    {offer.originalPriceBdt ? (
                      <span className="shrink-0 rounded-full border border-border bg-surface-tint px-2.5 py-0.5 text-[11px] font-medium text-foreground-muted line-through">
                        {formatBdtPrice(offer.originalPriceBdt)}
                      </span>
                    ) : null}
                  </div>
                  <p className="text-xs text-foreground-muted sm:text-[13px]">
                    {offer.subtitle}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-3 pt-1">
                  <span className="text-lg font-extrabold text-foreground sm:text-xl">
                    {formatBdtPrice(offer.priceBdt)}
                  </span>

                  <button
                    type="button"
                    onClick={() => handleAddCombo(offer)}
                    className={`inline-flex min-h-9 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full px-4.5 py-1.5 text-xs font-semibold transition-all duration-200 active:scale-95 sm:text-sm ${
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
                      <span>অর্ডার করুন</span>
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
