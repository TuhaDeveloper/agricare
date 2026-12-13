"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BookOpen, Cpu, Search } from "lucide-react";
import { useId, useMemo, useState } from "react";
import { Container } from "@/components/ui/Container";
import { formatBengaliDate } from "@/lib/format";
import type { AgriUpdate, Guide } from "@/types/content";

interface GuidesAndUpdatesSplitProps {
  guides: Guide[];
  updates: AgriUpdate[];
}

/**
 * Two-column split section with searchable Agriculture Guides (left) and AI & Agri Updates (right).
 */
export function GuidesAndUpdatesSplit({
  guides,
  updates,
}: GuidesAndUpdatesSplitProps) {
  const searchId = useId();
  const [query, setQuery] = useState("");

  const filteredGuides = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    const list = trimmed
      ? guides.filter(
          (guide) =>
            guide.title.toLowerCase().includes(trimmed) ||
            guide.summary.toLowerCase().includes(trimmed) ||
            guide.category.toLowerCase().includes(trimmed)
        )
      : guides;
    return list.slice(0, 2);
  }, [guides, query]);

  return (
    <section aria-label="কৃষি গাইড ও AI আপডেট" className="py-8 sm:py-10">
      <Container>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Left Card: Agriculture Guides */}
          <div className="flex flex-col rounded-2xl border border-border bg-surface p-5 shadow-xs sm:p-6">
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-primary" aria-hidden="true" />
                <h2 className="text-xl font-bold text-foreground">কৃষি গাইড</h2>
              </div>

              <div className="w-full sm:w-52">
                <label htmlFor={searchId} className="sr-only">
                  সমস্যা বা বিষয় খুঁজুন
                </label>
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-foreground-muted"
                    aria-hidden="true"
                  />
                  <input
                    id={searchId}
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="সমস্যা বা বিষয় খুঁজুন..."
                    className="h-9 w-full rounded-lg border border-border bg-background pr-3 pl-9 text-xs text-foreground placeholder:text-foreground-muted"
                  />
                </div>
              </div>
            </div>

            {filteredGuides.length === 0 ? (
              <p className="rounded-xl border border-border bg-background p-4 text-sm text-foreground-muted">
                কোনো গাইড পাওয়া যায়নি।{" "}
                <Link href="/guides" className="font-medium text-primary underline underline-offset-4">
                  সব গাইড দেখুন
                </Link>
              </p>
            ) : (
              <ul className="divide-y divide-border">
                {filteredGuides.map((guide) => (
                  <li key={guide.id}>
                    <Link
                      href={`/guides/${guide.slug}`}
                      className="group flex items-center gap-3.5 py-3.5 transition-colors hover:bg-surface-muted/40 sm:px-1"
                    >
                      <div className="relative h-14 w-16 shrink-0 overflow-hidden rounded-lg bg-surface-muted">
                        <Image
                          src={guide.imageUrl}
                          alt={guide.imageAlt}
                          fill
                          sizes="64px"
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="break-words text-sm font-semibold text-foreground group-hover:text-primary sm:text-base">
                          {guide.title}
                        </h3>
                        <p className="mt-0.5 text-xs text-foreground-muted">
                          {guide.summary}
                        </p>
                      </div>
                      <ArrowRight
                        className="h-4 w-4 shrink-0 text-foreground-muted transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
                        aria-hidden="true"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-auto border-t border-border pt-3">
              <Link
                href="/guides"
                className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline underline-offset-4"
              >
                <span>সব গাইড দেখুন</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Right Card: AI & Agriculture Updates */}
          <div className="flex flex-col rounded-2xl border border-border bg-surface p-5 shadow-xs sm:p-6">
            <div className="mb-4 flex items-center gap-2">
              <Cpu className="h-5 w-5 text-primary" aria-hidden="true" />
              <h2 className="text-xl font-bold text-foreground">AI ও কৃষি</h2>
            </div>

            <ul className="divide-y divide-border">
              {updates.slice(0, 2).map((update) => (
                <li key={update.id}>
                  <Link
                    href={`/updates#${update.slug}`}
                    className="group flex items-center justify-between gap-3 py-3.5 transition-colors hover:bg-surface-muted/40 sm:px-1"
                  >
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-start gap-2.5">
                        <span className="mt-0.5 inline-flex shrink-0 rounded bg-primary px-1.5 py-0.5 text-[11px] font-semibold text-on-primary">
                          {update.sourceName}
                        </span>
                        <h3 className="break-words text-sm font-semibold text-foreground group-hover:text-primary sm:text-base">
                          {update.title}
                        </h3>
                      </div>
                      <p className="text-xs text-foreground-muted">
                        <time dateTime={update.publishedAt}>
                          {formatBengaliDate(update.publishedAt)}
                        </time>
                      </p>
                    </div>

                    <ArrowRight
                      className="h-4 w-4 shrink-0 text-foreground-muted transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
                      aria-hidden="true"
                    />
                  </Link>
                </li>
              ))}
            </ul>

            <div className="mt-auto border-t border-border pt-3">
              <Link
                href="/updates"
                className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline underline-offset-4"
              >
                <span>সব আপডেট দেখুন</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
