import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft, CheckCircle2, ChevronRight, Clock } from "lucide-react";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { Container } from "@/components/ui/Container";
import { getPublishedGuideBySlug, getPublishedGuides } from "@/lib/api";
import { formatBengaliDate, toBengaliNumber } from "@/lib/format";

interface GuideDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const { items } = await getPublishedGuides();
  return items.map((guide) => ({ slug: guide.slug }));
}

export async function generateMetadata({
  params,
}: GuideDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const { guide } = await getPublishedGuideBySlug(slug);
  if (!guide) {
    return { title: "গাইড পাওয়া যায়নি" };
  }
  return {
    title: guide.title,
    description: guide.summary,
  };
}

async function GuideDetailContent({ params }: GuideDetailPageProps) {
  const { slug } = await params;
  const [{ guide }, { items: allGuides }] = await Promise.all([
    getPublishedGuideBySlug(slug),
    getPublishedGuides(),
  ]);

  if (!guide) {
    notFound();
  }

  const relatedGuides = allGuides
    .filter((item) => item.id !== guide.id)
    .slice(0, 2);

  return (
    <Container className="max-w-4xl space-y-8">
          <nav aria-label="ব্রেডক্রাম্ব" className="flex flex-wrap items-center gap-1.5 text-sm text-foreground-muted">
            <Link href="/" className="hover:text-primary">
              হোম
            </Link>
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
            <Link href="/guides" className="hover:text-primary">
              কৃষি গাইড
            </Link>
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
            <span className="font-medium text-foreground">{guide.category}</span>
          </nav>

          <article className="space-y-6 rounded-2xl border border-border bg-surface p-5 shadow-xs sm:p-8">
            <header className="space-y-3">
              <div className="flex flex-wrap items-center gap-3 text-xs text-foreground-muted sm:text-sm">
                <span className="rounded-full bg-surface-muted px-3 py-1 font-medium text-primary">
                  {guide.category}
                </span>
                <time dateTime={guide.publishedAt}>
                  {formatBengaliDate(guide.publishedAt)}
                </time>
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-4 w-4" aria-hidden="true" />
                  <span>{toBengaliNumber(guide.readTimeMinutes)} মিনিটের পাঠ</span>
                </span>
              </div>

              <h1 className="hero-heading">{guide.title}</h1>
              <p className="text-base text-foreground-muted sm:text-lg">
                {guide.summary}
              </p>
            </header>

            <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl bg-surface-muted">
              <Image
                src={guide.imageUrl}
                alt={guide.imageAlt}
                fill
                priority
                sizes="(max-width: 896px) 100vw, 832px"
                className="object-cover"
              />
            </div>

            <div className="space-y-4 text-base leading-relaxed text-foreground">
              {guide.contentParagraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>

            {guide.tips.length > 0 ? (
              <section
                aria-label="দ্রুত করণীয়"
                className="rounded-xl border border-border bg-surface-muted p-4 sm:p-5"
              >
                <h2 className="mb-3 text-lg font-bold text-foreground">
                  মনে রাখার মতো সহজ টিপস
                </h2>
                <ul className="space-y-2 text-sm text-foreground sm:text-base">
                  {guide.tips.map((tip) => (
                    <li key={tip} className="flex items-start gap-2.5">
                      <CheckCircle2
                        className="mt-1 h-4 w-4 shrink-0 text-primary"
                        aria-hidden="true"
                      />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            <div className="border-t border-border pt-4">
              <Link
                href="/guides"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline underline-offset-4"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>সব কৃষি গাইডে ফিরে যান</span>
              </Link>
            </div>
          </article>

          {relatedGuides.length > 0 ? (
            <section aria-labelledby="related-guides-heading" className="space-y-4">
              <h2 id="related-guides-heading" className="section-heading">
                আরও পড়ুন
              </h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {relatedGuides.map((item) => (
                  <Link
                    key={item.id}
                    href={`/guides/${item.slug}`}
                    className="group flex flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-xs hover:border-primary/40"
                  >
                    <div className="relative aspect-[16/9] w-full bg-surface-muted">
                      <Image
                        src={item.imageUrl}
                        alt={item.imageAlt}
                        fill
                        sizes="(max-width: 639px) 100vw, 420px"
                        className="object-cover"
                      />
                    </div>
                    <div className="p-4">
                      <h3 className="font-semibold text-foreground group-hover:text-primary">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-xs text-foreground-muted">{item.summary}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          ) : null}
        </Container>
  );
}

export default function GuideDetailPage({ params }: GuideDetailPageProps) {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      <main className="flex-1 py-6 sm:py-10">
        <Suspense
          fallback={
            <Container className="max-w-4xl py-8">
              <div className="h-64 animate-pulse rounded-2xl bg-surface-muted" />
            </Container>
          }
        >
          <GuideDetailContent params={params} />
        </Suspense>
      </main>

      <SiteFooter />
    </div>
  );
}
