"use client";

import Image from "next/image";
import Link from "next/link";
import { Search } from "lucide-react";
import { useId, useMemo, useState } from "react";
import { Container } from "@/components/ui/Container";
import type { Guide } from "@/types/content";

interface GuidesPreviewSectionProps {
  guides: Guide[];
}

/**
 * Published agriculture guides with a labelled search field.
 */
export function GuidesPreviewSection({ guides }: GuidesPreviewSectionProps) {
  const searchId = useId();
  const [query, setQuery] = useState("");

  const filteredGuides = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return guides;
    return guides.filter(
      (guide) =>
        guide.title.toLowerCase().includes(trimmed) ||
        guide.summary.toLowerCase().includes(trimmed) ||
        guide.category.toLowerCase().includes(trimmed)
    );
  }, [guides, query]);

  return (
    <section aria-labelledby="guides-heading" className="py-10 sm:py-12 lg:py-16">
      <Container>
        <div className="mb-5 flex flex-col gap-3 sm:mb-6 sm:flex-row sm:items-center sm:justify-between">
          <h2 id="guides-heading" className="section-heading">
            কৃষি গাইড
          </h2>

          <div className="w-full sm:w-72 md:w-80">
            <label htmlFor={searchId} className="sr-only">
              গাছ বা সমস্যা খুঁজুন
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
                placeholder="গাছ বা সমস্যা খুঁজুন"
                className="min-h-10 w-full rounded-lg border border-border bg-surface py-2 pr-3 pl-9 text-sm text-foreground placeholder:text-foreground-muted"
              />
            </div>
          </div>
        </div>

        {filteredGuides.length === 0 ? (
          <div className="rounded-xl border border-border bg-surface p-6 text-center text-sm text-foreground-muted">
            আপনার খোঁজা অনুযায়ী কোনো গাইড পাওয়া যায়নি। অন্য শব্দ দিয়ে চেষ্টা করুন অথবা{" "}
            <Link href="/guides" className="font-medium text-primary underline underline-offset-4">
              সব গাইড দেখুন
            </Link>
            ।
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
            {filteredGuides.map((guide) => (
              <Link
                key={guide.id}
                href={`/guides#${guide.slug}`}
                className="group flex min-w-0 flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-xs transition-colors hover:border-primary/40"
              >
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-surface-muted">
                  <Image
                    src={guide.imageUrl}
                    alt={guide.imageAlt}
                    fill
                    sizes="(max-width: 639px) 100vw, 50vw"
                    className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                </div>
                <div className="p-3.5 sm:p-4">
                  <h3 className="break-words text-base font-semibold leading-snug text-foreground group-hover:text-primary sm:text-lg">
                    {guide.title}
                  </h3>
                </div>
              </Link>
            ))}
          </div>
        )}
      </Container>
    </section>
  );
}
