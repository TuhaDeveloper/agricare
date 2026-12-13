"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Clock, Search } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { formatBengaliDate, toBengaliNumber } from "@/lib/format";
import type { Guide } from "@/types/content";

interface GuidesCatalogProps {
  guides: Guide[];
  initialQuery?: string;
}

/**
 * Filterable & searchable published Bangla gardening blog / guides list.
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
      <div className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div
          className="flex flex-wrap items-center gap-2"
          role="group"
          aria-label="গাইড ক্যাটাগরি"
        >
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            aria-pressed={selectedCategory === "all"}
            className={`min-h-9 rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
              selectedCategory === "all"
                ? "border-primary bg-primary text-on-primary"
                : "border-border bg-background text-foreground hover:bg-surface-muted"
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
                className={`min-h-9 rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
                  active
                    ? "border-primary bg-primary text-on-primary"
                    : "border-border bg-background text-foreground hover:bg-surface-muted"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-72">
          <label htmlFor="guides-catalog-search" className="sr-only">
            ব্লগ বা সমস্যা খুঁজুন
          </label>
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-foreground-muted"
            aria-hidden="true"
          />
          <input
            id="guides-catalog-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="গাছ বা সমস্যা খুঁজুন..."
            className="h-10 w-full rounded-lg border border-border bg-background pr-3 pl-9 text-sm text-foreground placeholder:text-foreground-muted"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-border bg-surface p-8 text-center">
          <p className="text-base text-foreground-muted">
            আপনার খোঁজা অনুযায়ী কোনো প্রকাশিত গাইড পাওয়া যায়নি।
          </p>
          {query.trim().length >= 3 ? (
            <p className="mt-2 text-xs text-primary">
              আপনার প্রশ্নটি আমাদের এডিটরিয়াল টিমের জন্য সংরক্ষণ করা হয়েছে।
            </p>
          ) : null}
          <button
            type="button"
            onClick={() => {
              setSelectedCategory("all");
              setQuery("");
            }}
            className="mt-4 inline-flex min-h-10 items-center rounded-lg bg-primary px-4 py-2 text-sm font-medium text-on-primary hover:bg-primary-hover"
          >
            সব গাইড দেখুন
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((guide) => (
            <Link
              key={guide.id}
              href={`/guides/${guide.slug}`}
              className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-xs transition-colors hover:border-primary/40"
            >
              <div className="relative aspect-[16/9] w-full overflow-hidden bg-surface-muted">
                <Image
                  src={guide.imageUrl}
                  alt={guide.imageAlt}
                  fill
                  sizes="(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 33vw"
                  className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
              <div className="flex flex-1 flex-col justify-between gap-3 p-4 sm:p-5">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs text-foreground-muted">
                    <span className="rounded-full bg-surface-muted px-2.5 py-0.5 font-medium text-primary">
                      {guide.category}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{toBengaliNumber(guide.readTimeMinutes)} মিনিট</span>
                    </span>
                  </div>
                  <h2 className="break-words text-lg font-bold leading-snug text-foreground group-hover:text-primary">
                    {guide.title}
                  </h2>
                  <p className="text-sm text-foreground-muted">{guide.summary}</p>
                </div>

                <div className="flex items-center justify-between border-t border-border pt-3 text-xs text-foreground-muted">
                  <time dateTime={guide.publishedAt}>
                    {formatBengaliDate(guide.publishedAt)}
                  </time>
                  <span className="inline-flex items-center gap-1 font-medium text-primary">
                    <span>পড়ুন</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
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
