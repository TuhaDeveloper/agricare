import type { Metadata } from "next";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { Container } from "@/components/ui/Container";
import { UpdatesCatalog } from "@/features/updates/UpdatesCatalog";
import { getAgriUpdates } from "@/lib/api";

export const metadata: Metadata = {
  title: "AI ও কৃষি আপডেট",
  description:
    "FAO, CGIAR, DAE ও BAMIS-এর সাম্প্রতিক কৃষি ও কৃত্রিম বুদ্ধিমত্তা বিষয়ক বাংলা আপডেট ও করণীয়।",
};

export default async function UpdatesPage() {
  const { items } = await getAgriUpdates();

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1 py-8 sm:py-10">
        <Container className="space-y-6">
          <div className="space-y-1.5">
            <h1 className="hero-heading">AI ও কৃষি আপডেট</h1>
            <p className="text-base text-foreground-muted">
              আধুনিক কৃষি প্রযুক্তি, আবহাওয়া সতর্কতা ও বাগান পরিচর্যার নির্বাচিত বাংলা সারসংক্ষেপ।
            </p>
          </div>
          <UpdatesCatalog updates={items} />
        </Container>
      </main>
      <SiteFooter />
    </div>
  );
}
