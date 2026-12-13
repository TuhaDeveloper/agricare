import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { formatBengaliDate } from "@/lib/format";
import type { AgriUpdate } from "@/types/content";

interface UpdatesPreviewSectionProps {
  updates: AgriUpdate[];
}

/**
 * Recent AI and agriculture updates with original source and Bengali date.
 */
export function UpdatesPreviewSection({ updates }: UpdatesPreviewSectionProps) {
  return (
    <section aria-labelledby="updates-heading" className="py-10 sm:py-12 lg:py-16">
      <Container>
        <div className="mb-4 flex items-baseline justify-between gap-4 sm:mb-5">
          <h2 id="updates-heading" className="section-heading">
            AI ও কৃষি
          </h2>
          <Link
            href="/updates"
            className="inline-flex shrink-0 items-center gap-0.5 text-sm font-medium text-foreground hover:text-primary sm:text-base"
          >
            <span>সব আপডেট</span>
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <ul className="divide-y divide-border border-y border-border">
          {updates.map((update) => (
            <li key={update.id}>
              <Link
                href={`/updates#${update.slug}`}
                className="flex flex-col gap-1 py-3.5 transition-colors hover:bg-surface-muted/50 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-2"
              >
                <span className="font-medium text-foreground">{update.title}</span>
                <span className="meta-text flex shrink-0 flex-wrap items-center gap-x-4 gap-y-1">
                  <time dateTime={update.publishedAt}>
                    {formatBengaliDate(update.publishedAt)}
                  </time>
                  <span>{update.sourceName}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
