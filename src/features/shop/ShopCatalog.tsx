"use client";

import Image from "next/image";
import { Check, ChevronDown, RotateCcw, Search, SlidersHorizontal, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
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

const SORT_OPTIONS: { value: SortOption; label: string; shortLabel: string }[] = [
  { value: "popular", label: "জনপ্রিয় অনুযায়ী", shortLabel: "জনপ্রিয়" },
  { value: "price-asc", label: "দাম: কম থেকে বেশি", shortLabel: "কম দাম" },
  { value: "price-desc", label: "দাম: বেশি থেকে কম", shortLabel: "বেশি দাম" },
  { value: "rating", label: "সর্বোচ্চ রেটিং", shortLabel: "রেটিং" },
];

/**
 * E-commerce shop catalog styled to match the updated ChashGhor design system.
 * Mobile-first with horizontal category chips, slide-over filter drawer, and crisp product grid.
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

  // Derive real price bounds dynamically from catalog products
  const { minCatalogPrice, maxCatalogPrice } = useMemo(() => {
    if (products.length === 0) {
      return { minCatalogPrice: 0, maxCatalogPrice: 0 };
    }
    const prices = products.map((p) => p.priceBdt);
    return {
      minCatalogPrice: Math.min(...prices),
      maxCatalogPrice: Math.max(...prices),
    };
  }, [products]);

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
  const [sortMenuOpen, setSortMenuOpen] = useState(false);
  const [desktopSortMenuOpen, setDesktopSortMenuOpen] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const sortMenuRef = useRef<HTMLDivElement>(null);
  const desktopSortMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        sortMenuRef.current &&
        !sortMenuRef.current.contains(event.target as Node)
      ) {
        setSortMenuOpen(false);
      }
      if (
        desktopSortMenuRef.current &&
        !desktopSortMenuRef.current.contains(event.target as Node)
      ) {
        setDesktopSortMenuOpen(false);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setSortMenuOpen(false);
        setDesktopSortMenuOpen(false);
        setMobileFiltersOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  useEffect(() => {
    if (mobileFiltersOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileFiltersOpen]);

  const currentSort =
    SORT_OPTIONS.find((opt) => opt.value === sortBy) ?? SORT_OPTIONS[0];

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
      if (trimmed) {
        const categoryName =
          categories.find((c) => c.slug === product.categorySlug)?.name ?? "";
        const searchable = [
          product.name,
          product.shortDescription,
          product.brand,
          product.sku,
          categoryName,
          ...product.cropTypes,
        ]
          .join(" ")
          .toLowerCase();
        if (!searchable.includes(trimmed)) {
          return false;
        }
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
    categories,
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
      {/* Category List */}
      <div className="space-y-2.5 border-b border-border pb-5">
        <h2 className="text-sm font-bold text-foreground">ক্যাটাগরি</h2>
        <ul className="space-y-1 text-sm">
          <li>
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-left transition-colors ${
                selectedCategory === "all"
                  ? "bg-primary font-semibold text-on-primary"
                  : "text-foreground hover:bg-surface-muted/70"
              }`}
            >
              <span>সব পণ্য</span>
              <span
                className={`text-xs ${
                  selectedCategory === "all" ? "text-on-primary/80" : "text-foreground-muted"
                }`}
              >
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
                  className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-left transition-colors ${
                    active
                      ? "bg-primary font-semibold text-on-primary"
                      : "text-foreground hover:bg-surface-muted/70"
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <span
                      className="relative inline-block h-6 w-6 min-w-6 shrink-0 overflow-hidden rounded-full border border-border/60 bg-surface"
                      style={{ width: 24, height: 24 }}
                    >
                      <Image
                        src={cat.imageUrl}
                        alt=""
                        fill
                        sizes="24px"
                        className="object-cover"
                      />
                    </span>
                    <span className="truncate">{cat.name}</span>
                  </span>
                  <span
                    className={`text-xs ${
                      active ? "text-on-primary/80" : "text-foreground-muted"
                    }`}
                  >
                    {toBengaliNumber(categoryCounts[cat.slug] ?? 0)}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Price Range Slider (clean, dynamic, zero typing on mobile) */}
      {maxCatalogPrice > minCatalogPrice ? (
        <div className="space-y-3 border-b border-border pb-5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="max-price-slider" className="text-sm font-bold text-foreground">
              সর্বোচ্চ দাম
            </label>
            <span className="rounded-full bg-[#EAF4ED] px-2.5 py-0.5 text-xs font-bold text-primary">
              ৳ {toBengaliNumber(maxPrice !== "" ? Number(maxPrice) : maxCatalogPrice)}
            </span>
          </div>

          <input
            id="max-price-slider"
            type="range"
            min={minCatalogPrice}
            max={maxCatalogPrice}
            step={10}
            value={maxPrice !== "" ? Math.min(Math.max(Number(maxPrice), minCatalogPrice), maxCatalogPrice) : maxCatalogPrice}
            onChange={(e) => {
              const val = Number(e.target.value);
              setMinPrice("");
              setMaxPrice(val >= maxCatalogPrice ? "" : String(val));
            }}
            className="h-2 w-full cursor-pointer appearance-none rounded-full bg-surface-muted accent-primary"
          />

          <div className="flex items-center justify-between text-[11px] font-medium text-foreground-muted">
            <span>৳ {toBengaliNumber(minCatalogPrice)}</span>
            <span>৳ {toBengaliNumber(maxCatalogPrice)}</span>
          </div>
        </div>
      ) : null}

      {/* Crop / Garden Type */}
      {cropFilters.length > 0 ? (
        <div className="space-y-2.5 border-b border-border pb-5">
          <h2 className="text-sm font-bold text-foreground">ব্যবহার ও গাছের ধরন</h2>
          <ul className="space-y-2 text-sm">
            {cropFilters.map((crop) => (
              <li key={crop}>
                <label className="flex cursor-pointer items-center gap-2.5 text-foreground/90 hover:text-primary">
                  <input
                    type="checkbox"
                    checked={selectedCrops.includes(crop)}
                    onChange={() => toggleCrop(crop)}
                    className="h-4 w-4 rounded border-border accent-primary"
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
        <label className="flex cursor-pointer items-center gap-2.5 text-sm text-foreground/90 hover:text-primary">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => setInStockOnly(e.target.checked)}
            className="h-4 w-4 rounded border-border accent-primary"
          />
          <span>শুধু ইন-স্টক পণ্য</span>
        </label>
      </div>

      {activeFilterCount > 0 ? (
        <button
          type="button"
          onClick={resetAllFilters}
          className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-full border border-border bg-surface-tint py-2 text-xs font-semibold text-foreground transition-colors hover:border-primary/40 hover:bg-surface-muted"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>সব ফিল্টার মুছুন</span>
        </button>
      ) : null}
    </div>
  );

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Ultra-minimal Single-Row Mobile Filter & Sort Bar */}
      <div className="flex items-center justify-between border-b border-border/70 pb-3 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileFiltersOpen(true)}
          aria-label="ফিল্টার ও ক্যাটাগরি"
          className={`relative inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold transition-colors ${
            activeFilterCount > 0
              ? "border-primary bg-primary text-on-primary"
              : "border-border bg-surface text-foreground hover:border-primary/40"
          }`}
        >
          <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
          <span>ফিল্টার</span>
          {activeFilterCount > 0 ? (
            <span className="inline-flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-white px-1 text-[10px] font-bold text-primary">
              {toBengaliNumber(activeFilterCount)}
            </span>
          ) : null}
        </button>

        <div ref={sortMenuRef} className="relative">
          <button
            type="button"
            onClick={() => setSortMenuOpen((prev) => !prev)}
            aria-expanded={sortMenuOpen}
            aria-haspopup="listbox"
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-surface px-3.5 text-xs font-semibold text-foreground transition-colors hover:border-primary/40"
          >
            <span className="text-foreground-muted">সাজান:</span>
            <span className="font-bold text-primary">{currentSort.shortLabel}</span>
            <ChevronDown
              className={`h-3.5 w-3.5 text-primary transition-transform duration-200 ${
                sortMenuOpen ? "rotate-180" : ""
              }`}
              aria-hidden="true"
            />
          </button>

          {sortMenuOpen ? (
            <ul
              role="listbox"
              aria-label="পণ্য সাজানোর ধরন"
              className="absolute right-0 z-30 mt-2 w-44 overflow-hidden rounded-2xl border border-border bg-surface p-1.5 shadow-[0_10px_30px_rgba(24,44,34,0.12)]"
            >
              {SORT_OPTIONS.map((option) => {
                const active = option.value === sortBy;
                return (
                  <li key={option.value} role="option" aria-selected={active}>
                    <button
                      type="button"
                      onClick={() => {
                        setSortBy(option.value);
                        setSortMenuOpen(false);
                      }}
                      className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-semibold transition-colors ${
                        active
                          ? "bg-[#EAF4ED] text-primary"
                          : "text-foreground hover:bg-surface-tint"
                      }`}
                    >
                      <span>{option.label}</span>
                      {active ? (
                        <Check className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                      ) : null}
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : null}
        </div>
      </div>

      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        {/* Desktop Left Sidebar */}
        <aside
          aria-label="পণ্য ফিল্টার"
          className="hidden rounded-2xl border border-border bg-surface p-5 shadow-[0_2px_10px_rgba(24,44,34,0.03)] lg:sticky lg:top-24 lg:block lg:w-64 lg:shrink-0"
        >
          {filterPanelContent}
        </aside>

        {/* Main Catalog Column */}
        <div className="min-w-0 flex-1 space-y-4">
          {/* Desktop Toolbar */}
          <div className="hidden items-center justify-between gap-4 rounded-2xl border border-border bg-surface p-4 shadow-[0_2px_10px_rgba(24,44,34,0.03)] lg:flex">
            <p className="text-sm text-foreground-muted">
              <strong className="font-bold text-foreground">
                {toBengaliNumber(filteredProducts.length)}টি
              </strong>{" "}
              পণ্য পাওয়া গেছে
            </p>

            <div className="flex items-center gap-2.5">
              <div className="relative w-64">
                <label htmlFor="shop-search-input" className="sr-only">
                  পণ্য খুঁজুন
                </label>
                <Search
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-foreground-muted"
                  aria-hidden="true"
                />
                <input
                  id="shop-search-input"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="পণ্য বা ব্র্যান্ড খুঁজুন..."
                  className="h-9.5 w-full rounded-full border border-border bg-surface-tint pr-8 pl-9.5 text-sm text-foreground placeholder:text-foreground-muted focus:border-primary/50 focus:outline-none"
                />
                {searchQuery ? (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="সার্চ মুছুন"
                    className="absolute top-1/2 right-2.5 inline-flex h-5 w-5 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-foreground-muted hover:bg-surface-muted hover:text-foreground"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                ) : null}
              </div>

              <div ref={desktopSortMenuRef} className="relative w-48">
                <button
                  type="button"
                  onClick={() => setDesktopSortMenuOpen((prev) => !prev)}
                  aria-expanded={desktopSortMenuOpen}
                  aria-haspopup="listbox"
                  className="flex h-9.5 w-full cursor-pointer items-center justify-between gap-2 rounded-full border border-border bg-surface-tint px-4 text-sm font-semibold text-foreground transition-colors hover:border-primary/40"
                >
                  <span className="truncate">{currentSort.label}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-primary transition-transform duration-200 ${
                      desktopSortMenuOpen ? "rotate-180" : ""
                    }`}
                    aria-hidden="true"
                  />
                </button>

                {desktopSortMenuOpen ? (
                  <ul
                    role="listbox"
                    aria-label="পণ্য সাজানোর ধরন"
                    className="absolute right-0 z-30 mt-2 w-full min-w-48 overflow-hidden rounded-2xl border border-border bg-surface p-1.5 shadow-[0_10px_30px_rgba(24,44,34,0.12)]"
                  >
                    {SORT_OPTIONS.map((option) => {
                      const active = option.value === sortBy;
                      return (
                        <li key={option.value} role="option" aria-selected={active}>
                          <button
                            type="button"
                            onClick={() => {
                              setSortBy(option.value);
                              setDesktopSortMenuOpen(false);
                            }}
                            className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-semibold transition-colors ${
                              active
                                ? "bg-[#EAF4ED] text-primary"
                                : "text-foreground hover:bg-surface-tint"
                            }`}
                          >
                            <span>{option.label}</span>
                            {active ? (
                              <Check className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                            ) : null}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                ) : null}
              </div>
            </div>
          </div>

          {/* Active Filter & Search Chips */}
          {activeFilterCount > 0 || searchQuery.trim() !== "" ? (
            <div className="flex flex-wrap items-center gap-2">
              {searchQuery.trim() !== "" ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-primary/30 bg-[#EAF4ED] px-3 py-1 text-xs font-semibold text-primary transition-colors hover:border-primary"
                >
                  <span>খুঁজছেন: “{searchQuery.trim()}”</span>
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              ) : null}
              {selectedCategory !== "all" ? (
                <button
                  type="button"
                  onClick={() => setSelectedCategory("all")}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-border bg-surface px-3 py-1 text-xs font-semibold text-foreground transition-colors hover:border-primary/50 hover:text-primary"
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
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-border bg-surface px-3 py-1 text-xs font-semibold text-foreground transition-colors hover:border-primary/50 hover:text-primary"
                >
                  <span>{crop}</span>
                  <X className="h-3.5 w-3.5 text-foreground-muted" aria-hidden="true" />
                </button>
              ))}
              {minPrice !== "" || maxPrice !== "" ? (
                <button
                  type="button"
                  onClick={() => applyPricePreset("", "")}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-border bg-surface px-3 py-1 text-xs font-semibold text-foreground transition-colors hover:border-primary/50 hover:text-primary"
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
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-border bg-surface px-3 py-1 text-xs font-semibold text-foreground transition-colors hover:border-primary/50 hover:text-primary"
                >
                  <span>ইন-স্টক</span>
                  <X className="h-3.5 w-3.5 text-foreground-muted" aria-hidden="true" />
                </button>
              ) : null}
              <button
                type="button"
                onClick={resetAllFilters}
                className="cursor-pointer px-1 text-xs font-semibold text-primary underline underline-offset-4 hover:text-primary-hover"
              >
                সব মুছুন
              </button>
            </div>
          ) : null}

          {/* Product Grid */}
          {filteredProducts.length === 0 ? (
            <div className="rounded-2xl border border-border bg-surface p-10 text-center shadow-[0_2px_10px_rgba(24,44,34,0.03)]">
              <p className="text-base font-medium text-foreground-muted">
                নির্বাচিত ফিল্টার অনুযায়ী কোনো পণ্য পাওয়া যায়নি।
              </p>
              <button
                type="button"
                onClick={resetAllFilters}
                className="mt-4 inline-flex min-h-10 cursor-pointer items-center rounded-full bg-primary px-6 py-2 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-hover"
              >
                সব পণ্য দেখুন
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:gap-5">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Smooth Slide-Over Mobile Filter Drawer */}
      <div
        className={`fixed inset-0 z-50 flex justify-end transition-opacity duration-300 ease-out lg:hidden ${
          mobileFiltersOpen
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0"
        }`}
        role="presentation"
        aria-hidden={!mobileFiltersOpen}
      >
        {/* Backdrop */}
        <div
          className="fixed inset-0 bg-foreground/45 backdrop-blur-[2px]"
          onClick={() => setMobileFiltersOpen(false)}
          aria-hidden="true"
        />

        {/* Slide-in Panel */}
        <div
          role="dialog"
          aria-modal="true"
          aria-label="পণ্য ফিল্টার"
          className={`relative z-10 flex h-full w-full max-w-xs flex-col bg-surface p-5 shadow-2xl transition-transform duration-300 ease-out ${
            mobileFiltersOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <div className="mb-4 flex items-center justify-between border-b border-border pb-3">
            <h2 className="text-base font-bold text-foreground">ফিল্টার করুন</h2>
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              aria-label="ফিল্টার বন্ধ করুন"
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-foreground-muted transition-colors hover:bg-surface-muted"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto pr-1">{filterPanelContent}</div>
          <div className="border-t border-border pt-3">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              className="w-full cursor-pointer rounded-full bg-primary py-2.5 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-hover"
            >
              {toBengaliNumber(filteredProducts.length)}টি পণ্য দেখুন
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
