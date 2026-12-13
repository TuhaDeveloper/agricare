import type { Metadata } from "next";
import { Suspense } from "react";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { Container } from "@/components/ui/Container";
import { GuidesCatalog } from "@/features/guides/GuidesCatalog";
import { getPublishedGuides } from "@/lib/api";

export const metadata: Metadata = {
  title: "কৃষি গাইড ও ব্লগ",
  description: "ছাদবাগান, টবের গাছ ও রোগবালাই দমনের সহজ বাংলা কৃষি গাইড ও ব্লগ।",
};

interface GuidesPageProps {
  searchParams: Promise<{ q?: string }>;
}

async function GuidesCatalogLoader({ searchParams }: GuidesPageProps) {
  const [{ q }, { items }] = await Promise.all([searchParams, getPublishedGuides()]);
  return <GuidesCatalog guides={items} initialQuery={q ?? ""} />;
}

export default function GuidesPage({ searchParams }: GuidesPageProps) {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1 py-8 sm:py-10">
        <Container>
          <div className="mb-6 space-y-1.5">
            <h1 className="hero-heading">কৃষি গাইড ও ব্লগ</h1>
            <p className="text-base text-foreground-muted">
              ছাদবাগান, মাটি তৈরি ও গাছের সাধারণ সমস্যার ব্যবহারিক বাংলা সমাধান।
            </p>
          </div>
          <Suspense
            fallback={
              <div className="h-64 animate-pulse rounded-2xl bg-surface-muted" />
            }
          >
            <GuidesCatalogLoader searchParams={searchParams} />
          </Suspense>
        </Container>
      </main>
      <SiteFooter />
    </div>
  );
}
