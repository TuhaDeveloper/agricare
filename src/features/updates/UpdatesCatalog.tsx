"use client";

import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  Camera,
  CheckCircle2,
  Cpu,
  Search,
  Users,
} from "lucide-react";
import { useMemo, useState } from "react";
import { usePhotoScan } from "@/features/plant-check/PhotoScanProvider";
import { formatBengaliDate, toBengaliNumber } from "@/lib/format";
import type { AgriUpdate } from "@/types/content";

interface UpdatesCatalogProps {
  updates: AgriUpdate[];
}

/**
 * Filterable & searchable AI and Agriculture digest with source badges and practical takeaways.
 */
export function UpdatesCatalog({ updates }: UpdatesCatalogProps) {
  const { openScanModal } = usePhotoScan();

  const sources = useMemo(
    () => Array.from(new Set(updates.map((u) => u.sourceName))),
    [updates]
  );

  const [selectedSource, setSelectedSource] = useState("all");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    return updates.filter((item) => {
      if (selectedSource !== "all" && item.sourceName !== selectedSource) {
        return false;
      }
      if (!trimmed) return true;
      return (
        item.title.toLowerCase().includes(trimmed) ||
        item.summary.toLowerCase().includes(trimmed) ||
        item.practicalTakeaway.toLowerCase().includes(trimmed) ||
        item.sourceName.toLowerCase().includes(trimmed)
      );
    });
  }, [updates, selectedSource, query]);

  return (
    <div className="space-y-8">
      {/* Top Hero Callout Banner */}
      <div className="flex flex-col justify-between gap-5 rounded-2xl bg-primary p-6 text-on-primary shadow-sm sm:p-8 lg:flex-row lg:items-center">
        <div className="max-w-2xl space-y-2">
          <span className="glass-card-dark inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium text-on-primary">
            <Cpu className="h-3.5 w-3.5" aria-hidden="true" />
            <span>কিউরেটেড কৃষি ও AI ডাইজেস্ট</span>
          </span>
          <h2 className="text-xl font-bold text-on-primary sm:text-2xl">
            আন্তর্জাতিক ও দেশীয় নির্ভরযোগ্য কৃষি গবেষণা, সহজ বাংলায়
          </h2>
          <p className="text-sm text-on-primary/80">
            FAO, CGIAR, DAE ও BAMIS-এর নির্বাচিত তথ্য থেকে বাংলাদেশের ছাদবাগান ও ঘরোয়া চাষের জন্য বাস্তব করণীয়।
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={(e) => openScanModal(e.currentTarget)}
            className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full bg-surface px-5 py-2 text-sm font-bold text-primary transition-transform hover:-translate-y-0.5 active:scale-95"
          >
            <Camera className="h-4 w-4" aria-hidden="true" />
            <span>পাতা স্ক্যান করুন</span>
          </button>
          <Link
            href="/guides"
            className="glass-card-dark inline-flex min-h-10 items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold text-on-primary hover:bg-on-primary/20"
          >
            <span>কৃষি গাইড</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-4 sm:flex-row sm:items-center sm:justify-between">
        <div
          className="flex flex-wrap items-center gap-2"
          role="group"
          aria-label="উৎস অনুযায়ী ফিল্টার"
        >
          <button
            type="button"
            onClick={() => setSelectedSource("all")}
            aria-pressed={selectedSource === "all"}
            className={`min-h-9 rounded-full border px-4 py-1 text-sm font-medium transition-colors ${
              selectedSource === "all"
                ? "border-primary bg-primary text-on-primary"
                : "border-border bg-background text-foreground hover:bg-surface-muted"
            }`}
          >
            সব উৎস
          </button>
          {sources.map((source) => {
            const active = selectedSource === source;
            return (
              <button
                key={source}
                type="button"
                onClick={() => setSelectedSource(source)}
                aria-pressed={active}
                className={`min-h-9 rounded-full border px-4 py-1 text-sm font-medium transition-colors ${
                  active
                    ? "border-primary bg-primary text-on-primary"
                    : "border-border bg-background text-foreground hover:bg-surface-muted"
                }`}
              >
                {source}
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-72">
          <label htmlFor="updates-search-input" className="sr-only">
            আপডেট খুঁজুন
          </label>
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-foreground-muted"
            aria-hidden="true"
          />
          <input
            id="updates-search-input"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="বিষয় বা উৎস খুঁজুন..."
            className="h-10 w-full rounded-full border border-border bg-background pr-4 pl-9 text-sm text-foreground placeholder:text-foreground-muted"
          />
        </div>
      </div>

      <p className="text-sm text-foreground-muted">
        মোট {toBengaliNumber(filtered.length)}টি আপডেট প্রদর্শিত হচ্ছে
      </p>

      {/* Structured Digest Cards */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-border bg-surface p-8 text-center">
          <p className="text-base text-foreground-muted">
            নির্বাচিত উৎস বা শব্দ অনুযায়ী কোনো আপডেট পাওয়া যায়নি।
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {filtered.map((update) => (
            <article
              id={update.slug}
              key={update.id}
              className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-surface p-5 shadow-2xs transition-colors hover:border-primary/40 sm:p-6"
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex rounded-full bg-primary px-3 py-0.5 text-xs font-bold text-on-primary">
                    {update.sourceName}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-xs text-foreground-muted">
                    <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                    <time dateTime={update.publishedAt}>
                      {formatBengaliDate(update.publishedAt)}
                    </time>
                  </span>
                </div>

                <h3 className="text-lg font-bold leading-snug text-foreground sm:text-xl">
                  {update.title}
                </h3>

                <p className="text-sm leading-relaxed text-foreground-muted">
                  {update.summary}
                </p>

                <div className="space-y-2 rounded-lg border border-border bg-background p-3.5 text-xs sm:text-sm">
                  <p className="text-foreground">
                    <strong className="font-semibold text-primary">কী পরিবর্তন হয়েছে: </strong>
                    <span className="text-foreground-muted">{update.whatChanged}</span>
                  </p>
                  <p className="flex items-start gap-1.5 text-foreground">
                    <Users className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
                    <span>
                      <strong className="font-semibold">কাদের জন্য: </strong>
                      <span className="text-foreground-muted">{update.whoItAffects}</span>
                    </span>
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2 rounded-lg bg-surface-muted p-3.5 text-xs sm:text-sm">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                  aria-hidden="true"
                />
                <p className="text-foreground">
                  <strong className="font-bold">বাস্তব করণীয়: </strong>
                  {update.practicalTakeaway}
                </p>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
