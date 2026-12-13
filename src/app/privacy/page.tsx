import type { Metadata } from "next";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { Container } from "@/components/ui/Container";

export const metadata: Metadata = {
  title: "গোপনীয়তা নীতি",
  description: "কৃষিসেবা প্ল্যাটফর্মে পাতার ছবি ও ব্যবহারকারীর তথ্যের গোপনীয়তা নীতি।",
};

export default function PrivacyPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1 py-8 sm:py-12">
        <Container className="space-y-4">
          <h1 className="hero-heading">গোপনীয়তা নীতি</h1>
          <div className="space-y-3 rounded-xl border border-border bg-surface p-5 sm:p-6 text-base text-foreground-muted">
            <p>
              আপনি যে পাতার ছবি আপলোড করেন তা কেবল গাছের সম্ভাব্য সমস্যা শনাক্তকরণ এবং পরামর্শ প্রদানের জন্য ব্যবহৃত হয়।
            </p>
            <p>
              আপনার ব্যক্তিগত তথ্য ও কার্টের তথ্য তৃতীয় পক্ষের সাথে বিনিময় করা হয় না।
            </p>
          </div>
        </Container>
      </main>
      <SiteFooter />
    </div>
  );
}
