import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { formatBengaliDate } from "@/lib/format";
import type { Guide } from "@/types/content";

interface GuidesPreviewSectionProps {
  guides: Guide[];
}

/**
 * 3-column gardening tips and guides section matching the ChashGhor storefront design.
 */
export function GuidesPreviewSection({ guides }: GuidesPreviewSectionProps) {
  const visibleGuides = guides.slice(0, 3);

  return (
    <section
      aria-labelledby="guides-heading"
      className="bg-background py-10 sm:py-12 lg:py-14"
    >
      <Container>
        <div className="mb-6 space-y-0.5 sm:mb-7">
          <p className="text-xs font-semibold text-accent-warm sm:text-[13px]">
            বাগান নির্দেশিকা ও পরামর্শ
          </p>
          <h2
            id="guides-heading"
            className="text-2xl font-extrabold tracking-tight text-foreground sm:text-[1.75rem]"
          >
            বাগান করার প্রয়োজনীয় টিপস ও গাইড
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visibleGuides.map((guide) => (
            <Link
              key={guide.id}
              href={`/guides/${guide.slug}`}
              className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-[0_2px_10px_rgba(24,44,34,0.03)] transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/35 hover:shadow-md"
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

              <div className="flex flex-1 flex-col justify-between gap-3 p-4">
                <h3 className="line-clamp-2 text-base font-bold leading-snug text-foreground transition-colors group-hover:text-primary sm:text-[17px]">
                  {guide.title}
                </h3>

                <div className="flex items-center justify-between gap-2 text-[11px] text-foreground-muted sm:text-xs">
                  <span className="truncate">
                    {guide.category} · {formatBengaliDate(guide.publishedAt)}
                  </span>
                  <span className="shrink-0 font-bold text-primary group-hover:underline underline-offset-4">
                    পড়ুন
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </Container>
    </section>
  );
}
