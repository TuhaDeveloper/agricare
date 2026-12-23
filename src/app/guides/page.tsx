import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Suspense } from "react";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { Container } from "@/components/ui/Container";
import { GuidesCatalog } from "@/features/guides/GuidesCatalog";
import { getPublishedGuides } from "@/lib/api";

export const metadata: Metadata = {
  title: "বাগান গাইড — চাষঘর",
  description: "ছাদবাগান, টবের গাছ ও রোগবালাই দমনের সহজ বাংলা কৃষি গাইড ও টিপস।",
};

interface GuidesPageProps {
  searchParams: Promise<{ q?: string }>;
}

async function GuidesCatalogLoader({ searchParams }: GuidesPageProps) {
  const [{ q }, { items }] = await Promise.all([searchParams, getPublishedGuides()]);
  return <GuidesCatalog key={q ?? ""} guides={items} initialQuery={q ?? ""} />;
}

export default function GuidesPage({ searchParams }: GuidesPageProps) {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />

      <main className="flex-1">
        {/* Compact Clean Header */}
        <section className="border-b border-border/70 bg-[#FAF8F3] py-3.5 sm:py-5">
          <Container>
            <div className="flex items-center justify-between gap-4">
              <h1 className="text-xl font-extrabold tracking-tight text-foreground sm:text-2xl lg:text-[1.75rem]">
                বাগান গাইড ও টিপস
              </h1>

              <nav
                aria-label="ব্রেডক্রাম্ব"
                className="hidden items-center gap-1.5 text-xs text-foreground-muted sm:flex"
              >
                <Link href="/" className="transition-colors hover:text-primary">
                  হোম
                </Link>
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="font-semibold text-foreground">গাইড</span>
              </nav>
            </div>
          </Container>
        </section>

        <section className="py-5 sm:py-7 lg:py-9">
          <Container>
            <Suspense
              fallback={
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {Array.from({ length: 3 }).map((_, idx) => (
                    <div
                      key={idx}
                      className="h-80 animate-pulse rounded-2xl border border-border bg-surface/70"
                    />
                  ))}
                </div>
              }
            >
              <GuidesCatalogLoader searchParams={searchParams} />
            </Suspense>
          </Container>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
