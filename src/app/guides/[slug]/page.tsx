import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, Clock } from "lucide-react";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { JsonLd } from "@/components/seo/JsonLd";
import { Container } from "@/components/ui/Container";
import { getPublishedGuideBySlug, getPublishedGuides } from "@/lib/api";
import { formatBengaliDate, toBengaliNumber } from "@/lib/format";
import {
  absoluteUrl,
  buildArticleSchema,
  buildBreadcrumbSchema,
} from "@/lib/seo";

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
  const canonicalPath = `/guides/${guide.slug}`;
  const ogImage = absoluteUrl(guide.imageUrl);
  return {
    title: guide.title,
    description: guide.summary,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      type: "article",
      url: absoluteUrl(canonicalPath),
      title: `${guide.title} | চাষঘর`,
      description: guide.summary,
      publishedTime: guide.publishedAt,
      images: [{ url: ogImage, alt: guide.imageAlt }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${guide.title} | চাষঘর`,
      description: guide.summary,
      images: [ogImage],
    },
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

  const breadcrumbItems = [
    { name: "হোম", path: "/" },
    { name: "বাগান গাইড", path: "/guides" },
    { name: guide.title, path: `/guides/${guide.slug}` },
  ];

  return (
    <Container className="max-w-4xl space-y-6 sm:space-y-8">
      <JsonLd data={buildArticleSchema(guide)} />
      <JsonLd data={buildBreadcrumbSchema(breadcrumbItems)} />
      <Link
        href="/guides"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground-muted transition-colors hover:text-primary sm:text-sm"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>সব গাইডে ফিরে যান</span>
      </Link>

      <article className="space-y-6 rounded-2xl border border-border bg-surface p-5 shadow-[0_2px_12px_rgba(24,44,34,0.03)] sm:p-8">
        <header className="space-y-3">
          <div className="flex flex-wrap items-center gap-3 text-xs text-foreground-muted sm:text-sm">
            <span className="rounded-full bg-[#EAF4ED] px-3 py-1 font-semibold text-primary">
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

          <h1 className="text-2xl font-extrabold leading-snug tracking-tight text-foreground sm:text-3xl lg:text-[2.15rem]">
            {guide.title}
          </h1>
          <p className="text-sm leading-relaxed text-foreground-muted sm:text-base">
            {guide.summary}
          </p>
        </header>

        <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl border border-border/80 bg-surface-muted">
          <Image
            src={guide.imageUrl}
            alt={guide.imageAlt}
            fill
            priority
            sizes="(max-width: 896px) 100vw, 832px"
            className="object-cover"
          />
        </div>

        <div className="space-y-4 text-[15px] leading-relaxed text-foreground/90 sm:text-base">
          {guide.contentParagraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>

        {guide.tips.length > 0 ? (
          <section
            aria-label="দ্রুত করণীয়"
            className="rounded-2xl border border-[#EDE3CE] bg-[#FBF7EE] p-4 sm:p-6"
          >
            <h2 className="mb-3 text-base font-extrabold text-foreground sm:text-lg">
              মনে রাখার মতো সহজ টিপস
            </h2>
            <ul className="space-y-2.5 text-sm text-foreground/90 sm:text-[15px]">
              {guide.tips.map((tip) => (
                <li key={tip} className="flex items-start gap-2.5">
                  <CheckCircle2
                    className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#B88424]"
                    aria-hidden="true"
                  />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </article>

      {relatedGuides.length > 0 ? (
        <section aria-labelledby="related-guides-heading" className="space-y-4 pt-2">
          <div className="space-y-0.5">
            <p className="text-xs font-semibold text-accent-warm">বাগান নির্দেশিকা</p>
            <h2
              id="related-guides-heading"
              className="text-xl font-extrabold tracking-tight text-foreground sm:text-2xl"
            >
              আরও পড়ুন
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {relatedGuides.map((item) => (
              <Link
                key={item.id}
                href={`/guides/${item.slug}`}
                className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-[0_2px_10px_rgba(24,44,34,0.03)] transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-surface-muted">
                  <Image
                    src={item.imageUrl}
                    alt={item.imageAlt}
                    fill
                    sizes="(max-width: 639px) 100vw, 420px"
                    className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between gap-2 p-4">
                  <h3 className="font-bold text-foreground transition-colors group-hover:text-primary">
                    {item.title}
                  </h3>
                  <div className="flex items-center justify-between text-xs text-foreground-muted">
                    <span className="truncate">{item.category}</span>
                    <span className="inline-flex items-center gap-1 font-bold text-primary">
                      <span>পড়ুন</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  </div>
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
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />

      <main className="flex-1 py-6 sm:py-8">
        <Suspense
          fallback={
            <Container className="max-w-4xl py-8">
              <div className="h-72 animate-pulse rounded-2xl border border-border bg-surface/70" />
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
