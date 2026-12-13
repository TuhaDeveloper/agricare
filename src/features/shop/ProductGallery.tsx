"use client";

import Image from "next/image";
import { useState } from "react";
import type { GalleryImage } from "@/types/content";

interface ProductGalleryProps {
  images: GalleryImage[];
}

/**
 * E-commerce product gallery: vertical thumbnail rail on desktop, horizontal strip on mobile.
 */
export function ProductGallery({ images }: ProductGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeImage = images[activeIndex] ?? images[0];

  if (!activeImage) return null;

  return (
    <div className="flex flex-col-reverse gap-3 sm:flex-row">
      {images.length > 1 ? (
        <div
          className="flex gap-2.5 overflow-x-auto sm:w-20 sm:shrink-0 sm:flex-col"
          role="group"
          aria-label="পণ্যের অন্যান্য ছবি"
        >
          {images.map((image, idx) => {
            const isSelected = idx === activeIndex;
            return (
              <button
                key={`${image.url}-${idx}`}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`ছবি ${idx + 1}: ${image.alt}`}
                aria-pressed={isSelected}
                className={`relative aspect-square w-16 shrink-0 overflow-hidden rounded-md border-2 transition-all sm:w-full ${
                  isSelected
                    ? "border-primary ring-1 ring-primary/30"
                    : "border-border opacity-75 hover:opacity-100"
                }`}
              >
                <Image
                  src={image.url}
                  alt={image.alt}
                  fill
                  sizes="80px"
                  className="object-cover"
                />
              </button>
            );
          })}
        </div>
      ) : null}

      <div className="relative aspect-[4/3] flex-1 overflow-hidden rounded-lg border border-border bg-surface">
        <Image
          src={activeImage.url}
          alt={activeImage.alt}
          fill
          priority
          sizes="(max-width: 1023px) 100vw, 45vw"
          className="object-cover"
        />
      </div>
    </div>
  );
}
