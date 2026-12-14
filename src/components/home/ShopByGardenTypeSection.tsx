import Link from "next/link";
import { ArrowRight, Flower2, Home, Sprout, Sun } from "lucide-react";
import { Container } from "@/components/ui/Container";

const GARDEN_TYPES = [
  {
    key: "rooftop",
    title: "ছাদবাগান",
    subtitle: "বড় টব, মাটি ও সবজি-ফলের সরঞ্জাম",
    href: "/shop?garden=rooftop",
    icon: Sun,
  },
  {
    key: "balcony",
    title: "বারান্দার বাগান",
    subtitle: "হালকা টব, পটিং মিক্স ও হ্যাঙ্গিং প্ল্যান্টার",
    href: "/shop?garden=balcony",
    icon: Flower2,
  },
  {
    key: "indoor",
    title: "ইনডোর প্ল্যান্ট",
    subtitle: "ঘরের ভেতরের গাছের মাটি ও যত্নের কীট",
    href: "/shop?garden=indoor",
    icon: Home,
  },
  {
    key: "kitchen",
    title: "সবজি ও কিচেন গার্ডেন",
    subtitle: "মরিচ, টমেটো, লেবু ও শাকসবজির যত্ন",
    href: "/shop?garden=kitchen",
    icon: Sprout,
  },
] as const;

/**
 * Urban gardening discovery strip by garden space / environment.
 */
export function ShopByGardenTypeSection() {
  return (
    <section aria-labelledby="garden-type-heading" className="py-8 sm:py-10">
      <Container>
        <div className="mb-5 flex items-baseline justify-between gap-4">
          <div>
            <h2 id="garden-type-heading" className="section-heading">
              বাগানের ধরন অনুযায়ী কেনাকাটা
            </h2>
            <p className="mt-1 text-sm text-foreground-muted">
              আপনার জায়গা ও রোদের পরিমাণ অনুযায়ী সঠিক পণ্য বেছে নিন
            </p>
          </div>
          <Link
            href="/shop"
            className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-primary hover:underline underline-offset-4"
          >
            <span>সব পণ্য</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:gap-4">
          {GARDEN_TYPES.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.key}
                href={item.href}
                className="group flex items-start gap-3.5 rounded-2xl border border-border bg-surface p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-sm"
              >
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface-muted text-primary transition-colors group-hover:bg-primary group-hover:text-on-primary">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-foreground group-hover:text-primary sm:text-base">
                    {item.title}
                  </h3>
                  <p className="mt-0.5 text-xs leading-relaxed text-foreground-muted">
                    {item.subtitle}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
