"use client";

import Image from "next/image";
import { Check, Heart, Share2 } from "lucide-react";
import { useState } from "react";
import { toBengaliNumber } from "@/lib/format";
import type { GalleryImage } from "@/types/content";

interface ProductGalleryProps {
  images: GalleryImage[];
  discountPercent?: number;
  organicBadge?: string;
}

/**
 * Product gallery matching the reference layout:
 * Large square hero image with corner pills, 4-column thumbnail strip below, and Share/Wishlist icons.
 */
export function ProductGallery({
  images,
  discountPercent = 0,
  organicBadge = "১০০% অর্গানিক",
}: ProductGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [liked, setLiked] = useState(false);
  const [copied, setCopied] = useState(false);
  const activeImage = images[activeIndex] ?? images[0];

  if (!activeImage) return null;

  async function handleShare() {
    try {
      if (navigator.share) {
        await navigator.share({ url: window.location.href });
      } else {
        await navigator.clipboard.writeText(window.location.href);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1800);
      }
    } catch {
      // User cancelled share dialog
    }
  }

  return (
    <div className="space-y-3.5">
      {/* Main Square Image */}
      <div className="relative aspect-square w-full overflow-hidden rounded-2xl border border-border bg-surface-tint">
        <Image
          src={activeImage.url}
          alt={activeImage.alt}
          fill
          priority
          sizes="(max-width: 1023px) 100vw, 48vw"
          className="object-cover"
        />

        {organicBadge ? (
          <span className="absolute top-3 left-3 rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-primary shadow-xs backdrop-blur-xs">
            {organicBadge}
          </span>
        ) : null}

        {discountPercent > 0 ? (
          <span className="absolute top-3 right-3 rounded-full bg-[#D89B2B] px-3 py-1 text-xs font-bold text-white shadow-xs">
            -{toBengaliNumber(discountPercent)}% ছাড়
          </span>
        ) : null}
      </div>

      {/* Horizontal Thumbnail Strip Below Main Image */}
      {images.length > 1 ? (
        <div
          className="grid grid-cols-4 gap-2.5 sm:gap-3"
          role="group"
          aria-label="পণ্যের অন্যান্য ছবি"
        >
          {images.slice(0, 4).map((image, idx) => {
            const isSelected = idx === activeIndex;
            return (
              <button
                key={`${image.url}-${idx}`}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`ছবি ${idx + 1}: ${image.alt}`}
                aria-pressed={isSelected}
                className={`relative aspect-square cursor-pointer overflow-hidden rounded-xl border-2 bg-surface-tint transition-all ${
                  isSelected
                    ? "border-primary ring-2 ring-primary/15"
                    : "border-border opacity-75 hover:border-primary/40 hover:opacity-100"
                }`}
              >
                <Image
                  src={image.url}
                  alt={image.alt}
                  fill
                  sizes="120px"
                  className="object-cover"
                />
              </button>
            );
          })}
        </div>
      ) : null}

      {/* Share & Wishlist Utility Row */}
      <div className="flex items-center gap-2 pt-0.5">
        <button
          type="button"
          onClick={handleShare}
          aria-label="পণ্যটি শেয়ার করুন"
          className="inline-flex h-8.5 w-8.5 cursor-pointer items-center justify-center rounded-full border border-border bg-surface text-foreground-muted transition-colors hover:border-primary/40 hover:text-primary"
        >
          {copied ? (
            <Check className="h-4 w-4 text-primary" aria-hidden="true" />
          ) : (
            <Share2 className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
        <button
          type="button"
          onClick={() => setLiked((prev) => !prev)}
          aria-label={liked ? "পছন্দের তালিকা থেকে সরান" : "পছন্দের তালিকায় রাখুন"}
          aria-pressed={liked}
          className={`inline-flex h-8.5 w-8.5 cursor-pointer items-center justify-center rounded-full border transition-colors ${
            liked
              ? "border-red-200 bg-red-50 text-red-500"
              : "border-border bg-surface text-foreground-muted hover:border-primary/40 hover:text-primary"
          }`}
        >
          <Heart
            className={`h-4 w-4 ${liked ? "fill-current" : ""}`}
            aria-hidden="true"
          />
        </button>
      </div>
    </div>
  );
}
