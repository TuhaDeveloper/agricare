import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Clock,
  Sparkles,
} from "lucide-react";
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
  buildFaqSchema,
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
  const seoTitle = guide.metaTitle || guide.title;
  const seoDescription = guide.metaDescription || guide.summary;
  return {
    title: seoTitle,
    description: seoDescription,
    keywords: guide.keywords && guide.keywords.length > 0 ? guide.keywords : undefined,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      type: "article",
      url: absoluteUrl(canonicalPath),
      title: `${seoTitle} | চাষঘর`,
      description: seoDescription,
      publishedTime: guide.publishedAt,
      images: [{ url: ogImage, alt: guide.imageAlt }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${seoTitle} | চাষঘর`,
      description: seoDescription,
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
    .slice(0, 3);

  const breadcrumbItems = [
    { name: "হোম", path: "/" },
    { name: "বাগান গাইড", path: "/guides" },
    { name: guide.title, path: `/guides/${guide.slug}` },
  ];

  const faqSchema =
    guide.faqs && guide.faqs.length > 0
      ? buildFaqSchema(
          guide.faqs.map((faq, idx) => ({
            id: idx + 1,
            question_bn: faq.question,
            answer_bn: faq.answer,
          }))
        )
      : null;

  return (
    <div className="space-y-6 sm:space-y-8">
      <JsonLd data={buildArticleSchema(guide)} />
      <JsonLd data={buildBreadcrumbSchema(breadcrumbItems)} />
      {faqSchema ? <JsonLd data={faqSchema} /> : null}

      {/* Clean Top Breadcrumb Bar */}
      <div className="border-b border-border/70 bg-[#FAF8F3] py-3.5">
        <Container>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Link
              href="/guides"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground-muted transition-colors hover:text-primary sm:text-sm"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>সব গাইডে ফিরে যান</span>
            </Link>

            <nav
              aria-label="ব্রেডক্রাম্ব"
              className="hidden items-center gap-1.5 text-xs text-foreground-muted sm:flex"
            >
              <Link href="/" className="transition-colors hover:text-primary">
                হোম
              </Link>
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              <Link href="/guides" className="transition-colors hover:text-primary">
                গাইড
              </Link>
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="max-w-48 truncate font-semibold text-foreground">
                {guide.category}
              </span>
            </nav>
          </div>
        </Container>
      </div>

      {/* Main 2-Column Editorial Layout */}
      <Container>
        <div className="flex flex-col gap-7 lg:flex-row lg:items-start lg:gap-8">
          {/* Article Reading Column */}
          <article className="min-w-0 flex-1 overflow-hidden rounded-2xl border border-border bg-surface shadow-[0_2px_12px_rgba(24,44,34,0.03)]">
            {/* Hero Cover Image */}
            <div className="relative aspect-[16/9] w-full overflow-hidden bg-surface-muted">
              <Image
                src={guide.imageUrl}
                alt={guide.imageAlt}
                fill
                priority
                sizes="(max-width: 1023px) 100vw, 760px"
                className="object-cover"
              />
              <span className="absolute top-4 left-4 rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-primary shadow-xs backdrop-blur-xs">
                {guide.category}
              </span>
            </div>

            <div className="space-y-6 p-5 sm:p-7 lg:p-9">
              {/* Header Meta & Title */}
              <header className="space-y-3 border-b border-border/80 pb-5">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-foreground-muted sm:text-sm">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                    <time dateTime={guide.publishedAt}>
                      {formatBengaliDate(guide.publishedAt)}
                    </time>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                    <span>{toBengaliNumber(guide.readTimeMinutes)} মিনিটের পাঠ</span>
                  </span>
                </div>

                <h1 className="text-2xl font-extrabold leading-[1.3] tracking-tight text-foreground sm:text-3xl lg:text-[2.1rem]">
                  {guide.title}
                </h1>

                <p className="text-sm font-medium leading-relaxed text-foreground-muted sm:text-base">
                  {guide.summary}
                </p>
              </header>

              {/* Key Takeaways Box (AEO / GEO Answer-First Summary) */}
              {guide.keyTakeaways && guide.keyTakeaways.length > 0 ? (
                <section
                  aria-label="এক নজরে মূল সমাধান"
                  className="rounded-2xl border border-primary/20 bg-[#F2F8F3] p-5 sm:p-6"
                >
                  <p className="text-xs font-bold text-primary">এক নজরে সমাধান</p>
                  <h2 className="mt-0.5 mb-3 text-base font-extrabold text-foreground sm:text-lg">
                    মূল পয়েন্টসমূহ
                  </h2>
                  <ul className="space-y-2 text-sm leading-relaxed text-foreground/90 sm:text-[15px]">
                    {guide.keyTakeaways.map((point) => (
                      <li key={point} className="flex items-start gap-2.5">
                        <CheckCircle2
                          className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                          aria-hidden="true"
                        />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              ) : null}

              {/* Comfortable Reading Body (Structured H2 Sections or Paragraphs) */}
              {guide.sections && guide.sections.length > 0 ? (
                <div className="space-y-6 text-[15px] leading-[1.9] text-foreground/90 sm:text-base">
                  {guide.sections.map((section) => (
                    <section key={section.heading} className="space-y-2">
                      <h2 className="text-lg font-extrabold text-foreground sm:text-xl">
                        {section.heading}
                      </h2>
                      <p className="whitespace-pre-line">{section.body}</p>
                    </section>
                  ))}
                </div>
              ) : (
                <div className="space-y-4.5 text-[15px] leading-[1.9] text-foreground/90 sm:text-base">
                  {guide.contentParagraphs.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
              )}

              {/* Warm Quick Tips Callout Box */}
              {guide.tips.length > 0 ? (
                <section
                  aria-label="দ্রুত করণীয়"
                  className="rounded-2xl border border-[#EDE3CE] bg-[#FBF7EE] p-5 sm:p-6"
                >
                  <p className="text-xs font-bold text-[#9A6A1F]">দ্রুত টিপস</p>
                  <h2 className="mt-0.5 mb-3.5 text-lg font-extrabold text-foreground">
                    মনে রাখার মতো সহজ নিয়ম
                  </h2>
                  <ul className="space-y-2.5 text-sm leading-relaxed text-foreground/90 sm:text-[15px]">
                    {guide.tips.map((tip) => (
                      <li key={tip} className="flex items-start gap-2.5">
                        <CheckCircle2
                          className="mt-1 h-4.5 w-4.5 shrink-0 text-[#B88424]"
                          aria-hidden="true"
                        />
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              ) : null}

              {/* AEO FAQ Section */}
              {guide.faqs && guide.faqs.length > 0 ? (
                <section aria-label="সাধারণ প্রশ্নোত্তর" className="space-y-3 pt-1">
                  <div>
                    <p className="text-xs font-bold text-primary">প্রশ্নোত্তর</p>
                    <h2 className="mt-0.5 text-lg font-extrabold text-foreground sm:text-xl">
                      সাধারণ জিজ্ঞাসা (FAQ)
                    </h2>
                  </div>
                  <div className="space-y-2.5">
                    {guide.faqs.map((faq) => (
                      <details
                        key={faq.question}
                        className="group rounded-xl border border-border bg-surface-tint px-4 py-3 open:border-primary/30 open:bg-surface"
                      >
                        <summary className="cursor-pointer list-none font-bold text-foreground sm:text-[15px]">
                          {faq.question}
                        </summary>
                        <p className="mt-2 text-sm leading-relaxed text-foreground-muted">
                          {faq.answer}
                        </p>
                      </details>
                    ))}
                  </div>
                </section>
              ) : null}

              {/* Semantic Keywords */}
              {guide.keywords && guide.keywords.length > 0 ? (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {guide.keywords.map((kw) => (
                    <span
                      key={kw}
                      className="rounded-full border border-border bg-surface-tint px-3 py-1 text-[11px] font-medium text-foreground-muted"
                    >
                      #{kw}
                    </span>
                  ))}
                </div>
              ) : null}

              {/* Article Footer Navigation */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/80 pt-5">
                <Link
                  href="/guides"
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:underline underline-offset-4"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  <span>সব গাইড দেখুন</span>
                </Link>

                <Link
                  href="/shop"
                  className="inline-flex items-center gap-1.5 rounded-full bg-primary px-5 py-2 text-xs font-bold text-on-primary transition-colors hover:bg-primary-hover sm:text-sm"
                >
                  <span>প্রয়োজনীয় বাগান পণ্য</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </article>

          {/* Sticky Right Editorial Sidebar */}
          <aside className="w-full space-y-5 lg:sticky lg:top-24 lg:w-80 lg:shrink-0">
            {/* AI Plant Disease Check CTA Card */}
            <div className="space-y-3 rounded-2xl bg-[#163829] p-5 text-white shadow-sm">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/12 px-3 py-1 text-[11px] font-semibold text-[#A8E6A3]">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>ফ্রি AI সহায়তা</span>
              </span>
              <h2 className="text-lg font-extrabold leading-snug text-white">
                গাছের পাতায় কোনো দাগ বা সমস্যা?
              </h2>
              <p className="text-xs leading-relaxed text-white/80">
                পাতার ছবি তুলেই কয়েক সেকেন্ডে সম্ভাব্য রোগ ও ঘরোয়া সমাধান জেনে নিন।
              </p>
              <Link
                href="/#plant-check-banner"
                className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-full bg-[#FAF7F2] px-4 py-2 text-xs font-bold text-primary transition-all hover:bg-white sm:text-sm"
              >
                <span>ফ্রি রোগ নির্ণয় করুন</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            {/* Compact Related Guides List */}
            {relatedGuides.length > 0 ? (
              <div className="rounded-2xl border border-border bg-surface p-5 shadow-[0_2px_10px_rgba(24,44,34,0.03)]">
                <p className="text-xs font-semibold text-accent-warm">বাগান নির্দেশিকা</p>
                <h2 className="mt-0.5 mb-4 text-lg font-extrabold text-foreground">
                  আরও পড়ুন
                </h2>
                <ul className="space-y-3.5">
                  {relatedGuides.map((item) => (
                    <li key={item.id}>
                      <Link
                        href={`/guides/${item.slug}`}
                        className="group flex items-start gap-3"
                      >
                        <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded-xl border border-border/70 bg-surface-muted">
                          <Image
                            src={item.imageUrl}
                            alt={item.imageAlt}
                            fill
                            sizes="80px"
                            className="object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                        </div>
                        <div className="min-w-0 flex-1 space-y-1">
                          <p className="line-clamp-2 text-sm font-bold leading-snug text-foreground transition-colors group-hover:text-primary">
                            {item.title}
                          </p>
                          <p className="text-[11px] text-foreground-muted">
                            {item.category} · {toBengaliNumber(item.readTimeMinutes)} মিনিট
                          </p>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </aside>
        </div>
      </Container>
    </div>
  );
}

export default function GuideDetailPage({ params }: GuideDetailPageProps) {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />

      <main className="flex-1 pb-12">
        <Suspense
          fallback={
            <Container className="py-8">
              <div className="h-96 animate-pulse rounded-2xl border border-border bg-surface/70" />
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
