import Link from "next/link";
import { Camera, Headphones, ShieldCheck, Truck } from "lucide-react";
import { Container } from "@/components/ui/Container";

const VALUE_ITEMS = [
  {
    icon: Camera,
    title: "তাৎক্ষণিক পাতার স্ক্যান",
    description: "ছবি দিয়ে সম্ভাব্য কারণ জানুন",
    href: "/#plant-check",
  },
  {
    icon: ShieldCheck,
    title: "পরীক্ষিত বাগান পণ্য",
    description: "মানসম্মত টব, মাটি ও সার",
    href: "/shop",
  },
  {
    icon: Truck,
    title: "অর্ডার ট্র্যাক ও COD",
    description: "অর্ডারের অবস্থান ও হাতে পেয়ে টাকা দিন",
    href: "/track-order",
  },
  {
    icon: Headphones,
    title: "সহজ রিটার্ন ও সহায়তা",
    description: "৭ দিনের সহজ রিটার্ন সুবিধা",
    href: "/track-order",
  },
] as const;

/**
 * Clean borderless 4-column value strip directly under the hero (Field & Fork style).
 */
export function TrustStrip() {
  return (
    <section aria-label="সেবা ও সুবিধা" className="py-5 sm:py-6">
      <Container>
        <div className="grid grid-cols-2 gap-3 border-y border-border py-4 sm:gap-4 sm:py-5 lg:grid-cols-4 lg:gap-6">
          {VALUE_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.title}
                href={item.href}
                className="group flex items-start gap-2.5 rounded-lg p-1.5 transition-colors hover:bg-surface-muted/50 sm:items-center sm:gap-3"
              >
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-surface-muted text-primary transition-transform duration-200 group-hover:scale-105 sm:h-10 sm:w-10">
                  <Icon className="h-4.5 w-4.5 sm:h-5 sm:w-5" strokeWidth={1.8} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <h2 className="text-xs font-bold text-foreground sm:text-sm">
                    {item.title}
                  </h2>
                  <p className="text-[11px] text-foreground-muted sm:text-xs">
                    {item.description}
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
