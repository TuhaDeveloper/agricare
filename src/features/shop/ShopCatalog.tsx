"use client";

import { RotateCcw, Search, SlidersHorizontal, X } from "lucide-react";
import { useMemo, useState } from "react";
import { ProductCard } from "@/components/ui/ProductCard";
import { toBengaliNumber } from "@/lib/format";
import type { Product, ProductCategory } from "@/types/content";

type SortOption = "popular" | "price-asc" | "price-desc" | "rating";

interface ShopCatalogProps {
  products: Product[];
  categories: ProductCategory[];
  initialCategory?: string;
  initialQuery?: string;
  initialGarden?: string;
}

const GARDEN_TYPE_MAP: Record<string, string[]> = {
  rooftop: ["ছাদবাগান"],
  balcony: ["বারান্দা", "টবের গাছ"],
  indoor: ["ইনডোর", "ছায়াযুক্ত স্থান"],
  kitchen: ["মরিচ", "টমেটো", "সবজি", "লেবু"],
};

/**
 * E-commerce catalog with left-sidebar faceted filters (desktop) and filter drawer (mobile).
 */
export function ShopCatalog({
  products,
  categories,
  initialCategory = "all",
  initialQuery = "",
  initialGarden = "",
}: ShopCatalogProps) {
  const cropFilters = useMemo(
    () => Array.from(new Set(products.flatMap((p) => p.cropTypes))),
    [products]
  );
  const [selectedCategory, setSelectedCategory] = useState(
    categories.some((c) => c.slug === initialCategory) ? initialCategory : "all"
  );
  const [selectedCrops, setSelectedCrops] = useState<string[]>(() => {
    const mapped = GARDEN_TYPE_MAP[initialGarden.toLowerCase()];
    if (!mapped) return [];
    return cropFilters.filter((crop) =>
      mapped.some((keyword) => crop.includes(keyword))
    );
  });
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [sortBy, setSortBy] = useState<SortOption>("popular");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const product of products) {
      counts[product.categorySlug] = (counts[product.categorySlug] ?? 0) + 1;
    }
    return counts;
  }, [products]);

  const filteredProducts = useMemo(() => {
    const trimmed = searchQuery.trim().toLowerCase();
    const minVal = minPrice !== "" ? Number(minPrice) : null;
    const maxVal = maxPrice !== "" ? Number(maxPrice) : null;

    const list = products.filter((product) => {
      if (selectedCategory !== "all" && product.categorySlug !== selectedCategory) {
        return false;
      }
      if (
        selectedCrops.length > 0 &&
        !selectedCrops.some((crop) => product.cropTypes.includes(crop))
      ) {
        return false;
      }
      if (minVal !== null && !Number.isNaN(minVal) && product.priceBdt < minVal) {
        return false;
      }
      if (maxVal !== null && !Number.isNaN(maxVal) && product.priceBdt > maxVal) {
        return false;
      }
      if (inStockOnly && product.stockCount <= 0) {
        return false;
      }
      if (
        trimmed &&
        !product.name.toLowerCase().includes(trimmed) &&
        !product.shortDescription.toLowerCase().includes(trimmed) &&
        !product.brand.toLowerCase().includes(trimmed)
      ) {
        return false;
      }
      return true;
    });

    if (sortBy === "price-asc") {
      return [...list].sort((a, b) => a.priceBdt - b.priceBdt);
    }
    if (sortBy === "price-desc") {
      return [...list].sort((a, b) => b.priceBdt - a.priceBdt);
    }
    if (sortBy === "rating") {
      return [...list].sort((a, b) => b.rating - a.rating);
    }
    return [...list].sort((a, b) => b.reviewCount - a.reviewCount);
  }, [
    products,
    selectedCategory,
    selectedCrops,
    minPrice,
    maxPrice,
    inStockOnly,
    searchQuery,
    sortBy,
  ]);

  const activeFilterCount =
    (selectedCategory !== "all" ? 1 : 0) +
    selectedCrops.length +
    (minPrice !== "" || maxPrice !== "" ? 1 : 0) +
    (inStockOnly ? 1 : 0);

  function toggleCrop(crop: string) {
    setSelectedCrops((prev) =>
      prev.includes(crop) ? prev.filter((item) => item !== crop) : [...prev, crop]
    );
  }

  function applyPricePreset(min: string, max: string) {
    setMinPrice(min);
    setMaxPrice(max);
  }

  function resetAllFilters() {
    setSelectedCategory("all");
    setSelectedCrops([]);
    setMinPrice("");
    setMaxPrice("");
    setInStockOnly(false);
    setSearchQuery("");
    setSortBy("popular");
  }

  const filterPanelContent = (
    <div className="space-y-6">
      {/* Category */}
      <div className="space-y-2.5 border-b border-border pb-5">
        <h2 className="text-sm font-bold text-foreground">ক্যাটাগরি</h2>
        <ul className="space-y-1.5 text-sm">
          <li>
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              className={`flex w-full items-center justify-between rounded-md px-2 py-1.5 text-left transition-colors ${
                selectedCategory === "all"
                  ? "bg-surface-muted font-semibold text-primary"
                  : "text-foreground hover:bg-surface-muted/60"
              }`}
            >
              <span>সব পণ্য</span>
              <span className="text-xs text-foreground-muted">
                {toBengaliNumber(products.length)}
              </span>
            </button>
          </li>
          {categories.map((cat) => {
            const active = selectedCategory === cat.slug;
            return (
              <li key={cat.id}>
                <button
                  type="button"
                  onClick={() => setSelectedCategory(cat.slug)}
                  className={`flex w-full items-center justify-between rounded-md px-2 py-1.5 text-left transition-colors ${
                    active
                      ? "bg-surface-muted font-semibold text-primary"
                      : "text-foreground hover:bg-surface-muted/60"
                  }`}
                >
                  <span>{cat.name}</span>
                  <span className="text-xs text-foreground-muted">
                    {toBengaliNumber(categoryCounts[cat.slug] ?? 0)}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Price Range */}
      <div className="space-y-3 border-b border-border pb-5">
        <h2 className="text-sm font-bold text-foreground">দাম সীমা (৳)</h2>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label htmlFor="min-price" className="sr-only">
              সর্বনিম্ন দাম
            </label>
            <input
              id="min-price"
              type="number"
              min={0}
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              placeholder="সর্বনিম্ন"
              className="h-9 w-full rounded-md border border-border bg-background px-2.5 text-xs text-foreground placeholder:text-foreground-muted"
            />
          </div>
          <div>
            <label htmlFor="max-price" className="sr-only">
              সর্বোচ্চ দাম
            </label>
            <input
              id="max-price"
              type="number"
              min={0}
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              placeholder="সর্বোচ্চ"
              className="h-9 w-full rounded-md border border-border bg-background px-2.5 text-xs text-foreground placeholder:text-foreground-muted"
            />
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => applyPricePreset("", "200")}
            className="rounded border border-border bg-background px-2 py-1 text-xs text-foreground hover:border-primary hover:text-primary"
          >
            ২০০৳ এর নিচে
          </button>
          <button
            type="button"
            onClick={() => applyPricePreset("200", "500")}
            className="rounded border border-border bg-background px-2 py-1 text-xs text-foreground hover:border-primary hover:text-primary"
          >
            ২০০–৫০০৳
          </button>
          <button
            type="button"
            onClick={() => applyPricePreset("500", "")}
            className="rounded border border-border bg-background px-2 py-1 text-xs text-foreground hover:border-primary hover:text-primary"
          >
            ৫০০৳+
          </button>
        </div>
      </div>

      {/* Crop / Garden Type */}
      {cropFilters.length > 0 ? (
        <div className="space-y-2.5 border-b border-border pb-5">
          <h2 className="text-sm font-bold text-foreground">ব্যবহার ও গাছের ধরন</h2>
          <ul className="space-y-2 text-sm">
            {cropFilters.map((crop) => (
              <li key={crop}>
                <label className="flex cursor-pointer items-center gap-2.5 text-foreground">
                  <input
                    type="checkbox"
                    checked={selectedCrops.includes(crop)}
                    onChange={() => toggleCrop(crop)}
                    className="h-4 w-4 rounded accent-primary"
                  />
                  <span>{crop}</span>
                </label>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {/* Availability */}
      <div className="space-y-2.5">
        <h2 className="text-sm font-bold text-foreground">প্রাপ্যতা</h2>
        <label className="flex cursor-pointer items-center gap-2.5 text-sm text-foreground">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => setInStockOnly(e.target.checked)}
            className="h-4 w-4 rounded accent-primary"
          />
          <span>শুধু ইন-স্টক পণ্য</span>
        </label>
      </div>

      {activeFilterCount > 0 ? (
        <button
          type="button"
          onClick={resetAllFilters}
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-md border border-border bg-background py-2 text-xs font-semibold text-foreground hover:bg-surface-muted"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>সব ফিল্টার মুছুন</span>
        </button>
      ) : null}
    </div>
  );

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[260px_1fr] lg:items-start">
      {/* Desktop Left Sidebar */}
      <aside
        aria-label="পণ্য ফিল্টার"
        className="hidden rounded-lg border border-border bg-surface p-4 lg:sticky lg:top-20 lg:block"
      >
        {filterPanelContent}
      </aside>

      {/* Main Catalog Column */}
      <div className="min-w-0 space-y-4">
        {/* Top Toolbar */}
        <div className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-3 sm:flex-row sm:items-center sm:justify-between sm:p-4">
          <div className="flex items-center justify-between gap-2 sm:justify-start">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-border bg-background px-3 text-sm font-medium text-foreground lg:hidden"
            >
              <SlidersHorizontal className="h-4 w-4 text-primary" aria-hidden="true" />
              <span>ফিল্টার</span>
              {activeFilterCount > 0 ? (
                <span className="rounded-full bg-primary px-1.5 text-xs text-on-primary">
                  {toBengaliNumber(activeFilterCount)}
                </span>
              ) : null}
            </button>

            <p className="text-sm text-foreground-muted">
              <strong className="font-semibold text-foreground">
                {toBengaliNumber(filteredProducts.length)}টি
              </strong>{" "}
              পণ্য
            </p>
          </div>

          <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center sm:justify-end">
            <div className="relative w-full sm:max-w-xs">
              <label htmlFor="shop-search-input" className="sr-only">
                পণ্য খুঁজুন
              </label>
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-foreground-muted"
                aria-hidden="true"
              />
              <input
                id="shop-search-input"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="পণ্য বা ব্র্যান্ড খুঁজুন..."
                className="h-9 w-full rounded-md border border-border bg-background pr-3 pl-9 text-sm text-foreground placeholder:text-foreground-muted"
              />
            </div>

            <div className="w-full sm:w-44">
              <label htmlFor="shop-sort-select" className="sr-only">
                সাজান
              </label>
              <select
                id="shop-sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="h-9 w-full rounded-md border border-border bg-background px-2.5 text-sm text-foreground"
              >
                <option value="popular">জনপ্রিয় অনুযায়ী</option>
                <option value="price-asc">দাম: কম থেকে বেশি</option>
                <option value="price-desc">দাম: বেশি থেকে কম</option>
                <option value="rating">সর্বোচ্চ রেটিং</option>
              </select>
            </div>
          </div>
        </div>

        {/* Active Filter Chips */}
        {activeFilterCount > 0 ? (
          <div className="flex flex-wrap items-center gap-2">
            {selectedCategory !== "all" ? (
              <button
                type="button"
                onClick={() => setSelectedCategory("all")}
                className="inline-flex items-center gap-1 rounded-md border border-border bg-surface px-2.5 py-1 text-xs font-medium text-foreground hover:border-primary"
              >
                <span>
                  {categories.find((c) => c.slug === selectedCategory)?.name}
                </span>
                <X className="h-3.5 w-3.5 text-foreground-muted" aria-hidden="true" />
              </button>
            ) : null}
            {selectedCrops.map((crop) => (
              <button
                key={crop}
                type="button"
                onClick={() => toggleCrop(crop)}
                className="inline-flex items-center gap-1 rounded-md border border-border bg-surface px-2.5 py-1 text-xs font-medium text-foreground hover:border-primary"
              >
                <span>{crop}</span>
                <X className="h-3.5 w-3.5 text-foreground-muted" aria-hidden="true" />
              </button>
            ))}
            {minPrice !== "" || maxPrice !== "" ? (
              <button
                type="button"
                onClick={() => applyPricePreset("", "")}
                className="inline-flex items-center gap-1 rounded-md border border-border bg-surface px-2.5 py-1 text-xs font-medium text-foreground hover:border-primary"
              >
                <span>
                  দাম: {minPrice ? `${toBengaliNumber(minPrice)}৳` : "০৳"} –{" "}
                  {maxPrice ? `${toBengaliNumber(maxPrice)}৳` : "সর্বোচ্চ"}
                </span>
                <X className="h-3.5 w-3.5 text-foreground-muted" aria-hidden="true" />
              </button>
            ) : null}
            {inStockOnly ? (
              <button
                type="button"
                onClick={() => setInStockOnly(false)}
                className="inline-flex items-center gap-1 rounded-md border border-border bg-surface px-2.5 py-1 text-xs font-medium text-foreground hover:border-primary"
              >
                <span>ইন-স্টক</span>
                <X className="h-3.5 w-3.5 text-foreground-muted" aria-hidden="true" />
              </button>
            ) : null}
          </div>
        ) : null}

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="rounded-lg border border-border bg-surface p-10 text-center">
            <p className="text-base text-foreground-muted">
              নির্বাচিত ফিল্টার অনুযায়ী কোনো পণ্য পাওয়া যায়নি।
            </p>
            <button
              type="button"
              onClick={resetAllFilters}
              className="mt-4 inline-flex min-h-10 items-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-on-primary hover:bg-primary-hover"
            >
              সব পণ্য দেখুন
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen ? (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-foreground/45 lg:hidden"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setMobileFiltersOpen(false);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="পণ্য ফিল্টার"
            className="flex h-full w-full max-w-xs flex-col bg-surface p-5 shadow-xl"
          >
            <div className="mb-4 flex items-center justify-between border-b border-border pb-3">
              <h2 className="text-base font-bold text-foreground">ফিল্টার করুন</h2>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="ফিল্টার বন্ধ করুন"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md text-foreground-muted hover:bg-surface-muted"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto pr-1">{filterPanelContent}</div>
            <div className="border-t border-border pt-3">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="w-full rounded-md bg-primary py-2.5 text-sm font-semibold text-on-primary hover:bg-primary-hover"
              >
                {toBengaliNumber(filteredProducts.length)}টি পণ্য দেখুন
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
