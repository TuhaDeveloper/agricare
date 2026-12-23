import type { Metadata } from "next";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { Container } from "@/components/ui/Container";
import { CheckoutForm } from "@/features/checkout/CheckoutForm";

export const metadata: Metadata = {
  title: "চেকআউট",
  description: "ক্যাশ অন ডেলিভারি (COD) অর্ডার সম্পন্ন করুন।",
  robots: {
    index: false,
    follow: false,
  },
};

export default function CheckoutPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1 py-6 sm:py-8">
        <Container>
          <h1 className="mb-4 text-2xl font-bold text-foreground sm:text-3xl">
            চেকআউট
          </h1>
          <CheckoutForm />
        </Container>
      </main>
      <SiteFooter />
    </div>
  );
}
