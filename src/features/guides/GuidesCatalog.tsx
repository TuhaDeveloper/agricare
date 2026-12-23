"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Clock, Search, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { formatBengaliDate, toBengaliNumber } from "@/lib/format";
import type { Guide } from "@/types/content";

interface GuidesCatalogProps {
  guides: Guide[];
  initialQuery?: string;
}

/**
 * Clean, box-free filterable & searchable Bangla gardening guides catalog.
 */
export function GuidesCatalog({ guides, initialQuery = "" }: GuidesCatalogProps) {
  const categories = useMemo(
    () => Array.from(new Set(guides.map((guide) => guide.category))),
    [guides]
  );

  const [selectedCategory, setSelectedCategory] = useState("all");
  const [query, setQuery] = useState(initialQuery);
  const lastRecordedQueryRef = useRef("");

  const filtered = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    return guides.filter((guide) => {
      if (selectedCategory !== "all" && guide.category !== selectedCategory) {
        return false;
      }
      if (!trimmed) return true;
      return (
        guide.title.toLowerCase().includes(trimmed) ||
        guide.summary.toLowerCase().includes(trimmed) ||
        guide.category.toLowerCase().includes(trimmed)
      );
    });
  }, [guides, query, selectedCategory]);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 3 || filtered.length > 0) return;
    if (lastRecordedQueryRef.current === trimmed.toLowerCase()) return;

    const timer = window.setTimeout(() => {
      lastRecordedQueryRef.current = trimmed.toLowerCase();
      void fetch("/api/guides/questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: trimmed }),
      }).catch(() => {});
    }, 900);

    return () => window.clearTimeout(timer);
  }, [filtered.length, query]);

  return (
    <div className="space-y-6">
      {/* Clean Inline Filter & Search Bar (no box-in-box padding) */}
      <div className="flex flex-col gap-3 border-b border-border/70 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div
          className="-mx-4 flex items-center gap-2 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden"
          role="group"
          aria-label="গাইড ক্যাটাগরি"
        >
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            aria-pressed={selectedCategory === "all"}
            className={`shrink-0 cursor-pointer rounded-full border px-4 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors sm:text-sm ${
              selectedCategory === "all"
                ? "border-primary bg-primary text-on-primary shadow-2xs"
                : "border-border bg-surface text-foreground hover:border-primary/40 hover:text-primary"
            }`}
          >
            সব গাইড
          </button>
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                aria-pressed={active}
                className={`shrink-0 cursor-pointer rounded-full border px-4 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors sm:text-sm ${
                  active
                    ? "border-primary bg-primary text-on-primary shadow-2xs"
                    : "border-border bg-surface text-foreground hover:border-primary/40 hover:text-primary"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-64">
          <label htmlFor="guides-catalog-search" className="sr-only">
            গাইড বা সমস্যা খুঁজুন
          </label>
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-foreground-muted"
            aria-hidden="true"
          />
          <input
            id="guides-catalog-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="গাছ বা সমস্যা খুঁজুন..."
            className="h-9.5 w-full rounded-full border border-border bg-surface pr-8 pl-9.5 text-xs text-foreground placeholder:text-foreground-muted focus:border-primary/50 focus:outline-none sm:text-sm"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="সার্চ মুছুন"
              className="absolute top-1/2 right-2.5 inline-flex h-5 w-5 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-foreground-muted hover:bg-surface-muted hover:text-foreground"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ) : null}
        </div>
      </div>

      {/* Results Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-border bg-surface p-10 text-center shadow-[0_2px_10px_rgba(24,44,34,0.03)]">
          <p className="text-base font-medium text-foreground-muted">
            আপনার খোঁজা অনুযায়ী কোনো প্রকাশিত গাইড পাওয়া যায়নি।
          </p>
          {query.trim().length >= 3 ? (
            <p className="mt-2 text-xs font-semibold text-primary">
              আপনার প্রশ্নটি আমাদের এডিটরিয়াল টিমের জন্য সংরক্ষণ করা হয়েছে।
            </p>
          ) : null}
          <button
            type="button"
            onClick={() => {
              setSelectedCategory("all");
              setQuery("");
            }}
            className="mt-4 inline-flex min-h-10 cursor-pointer items-center rounded-full bg-primary px-6 py-2 text-sm font-bold text-on-primary transition-colors hover:bg-primary-hover"
          >
            সব গাইড দেখুন
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((guide) => (
            <Link
              key={guide.id}
              href={`/guides/${guide.slug}`}
              className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-[0_2px_10px_rgba(24,44,34,0.03)] transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-surface-muted">
                <Image
                  src={guide.imageUrl}
                  alt={guide.imageAlt}
                  fill
                  sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 33vw"
                  className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>

              <div className="flex flex-1 flex-col justify-between gap-3 p-4 sm:p-5">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="rounded-full bg-[#EAF4ED] px-2.5 py-0.5 font-semibold text-primary">
                      {guide.category}
                    </span>
                    <span className="inline-flex items-center gap-1 text-foreground-muted">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{toBengaliNumber(guide.readTimeMinutes)} মিনিট</span>
                    </span>
                  </div>
                  <h2 className="line-clamp-2 text-base font-bold leading-snug text-foreground transition-colors group-hover:text-primary sm:text-lg">
                    {guide.title}
                  </h2>
                  <p className="line-clamp-2 text-xs text-foreground-muted sm:text-sm">
                    {guide.summary}
                  </p>
                </div>

                <div className="flex items-center justify-between border-t border-border/80 pt-3 text-xs text-foreground-muted">
                  <time dateTime={guide.publishedAt}>
                    {formatBengaliDate(guide.publishedAt)}
                  </time>
                  <span className="inline-flex items-center gap-1 font-bold text-primary">
                    <span>পড়ুন</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
