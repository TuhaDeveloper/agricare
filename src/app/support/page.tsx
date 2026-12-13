import type { Metadata } from "next";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { Container } from "@/components/ui/Container";

export const metadata: Metadata = {
  title: "সহায়তা ও যোগাযোগ",
  description: "ডেলিভারি, রিটার্ন নীতি এবং কৃষিসেবা সহায়তা ও যোগাযোগের তথ্য।",
};

export default function SupportPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1 py-8 sm:py-12">
        <Container className="space-y-8">
          <h1 className="hero-heading">সহায়তা ও যোগাযোগ</h1>

          <section id="delivery" className="rounded-xl border border-border bg-surface p-5 sm:p-6">
            <h2 className="text-xl font-bold text-foreground">ডেলিভারি তথ্য</h2>
            <p className="mt-2 text-base text-foreground-muted">
              ঢাকা শহরের ভেতরে ২–৩ কার্যদিবস এবং সারাদেশে ৩–৫ কার্যদিবসের মধ্যে বাগানের পণ্য পৌঁছে দেওয়া হয়।
            </p>
          </section>

          <section id="returns" className="rounded-xl border border-border bg-surface p-5 sm:p-6">
            <h2 className="text-xl font-bold text-foreground">রিটার্ন নীতি</h2>
            <p className="mt-2 text-base text-foreground-muted">
              পণ্য ডেলিভারির সময় ক্ষতিগ্রস্ত বা ভুল পণ্য পাওয়া গেলে ২৪ ঘণ্টার মধ্যে ছবি সহ আমাদের জানালে পরিবর্তন করে দেওয়া হবে।
            </p>
          </section>

          <section id="contact" className="rounded-xl border border-border bg-surface p-5 sm:p-6">
            <h2 className="text-xl font-bold text-foreground">যোগাযোগ</h2>
            <p className="mt-2 text-base text-foreground-muted">
              সহায়তা ও অর্ডার সংক্রান্ত প্রশ্নের জন্য ইমেইল করুন: support@krishisheva.example
            </p>
          </section>
        </Container>
      </main>
      <SiteFooter />
    </div>
  );
}
