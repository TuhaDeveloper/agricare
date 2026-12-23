import { Star } from "lucide-react";
import { Container } from "@/components/ui/Container";
import type { StorefrontTestimonial } from "@/lib/api";

const FALLBACK_TESTIMONIALS: StorefrontTestimonial[] = [
  {
    id: 1,
    name_bn: "তানজিনা আক্তার",
    location_bn: "মিরপুর, ঢাকা",
    rating: 5,
    quote_bn:
      "চাষঘর থেকে মাটির টব ও জৈব সার নিয়েছি। প্যাকেজিং খুবই সুন্দর ছিল এবং গাছগুলো এখন দারুণ সতেজ আছে।",
  },
  {
    id: 2,
    name_bn: "কামরুল হাসান",
    location_bn: "হালিশহর, চট্টগ্রাম",
    rating: 5,
    quote_bn:
      "গাছের পাতায় দাগ দেখে ফ্রি রোগ নির্ণয় টুল ব্যবহার করেছিলাম। সঠিক পরামর্শ মেনে চলায় গাছগুলো আবার সুস্থ হয়ে উঠেছে।",
  },
  {
    id: 3,
    name_bn: "নুসরাত জাহান",
    location_bn: "উত্তরা, ঢাকা",
    rating: 5,
    quote_bn:
      "নতুন ছাদ বাগানীদের জন্য চাষঘর সেরা। গাইডগুলো সহজ বাংলায় লেখা এবং অর্ডারের ৩ দিনের মধ্যেই হাতে পেয়েছি।",
  },
];

/**
 * 3-column customer testimonials matching the ChashGhor storefront design.
 */
export function TestimonialsSection({
  testimonials,
}: {
  testimonials?: StorefrontTestimonial[];
}) {
  const list =
    testimonials && testimonials.length > 0 ? testimonials : FALLBACK_TESTIMONIALS;

  return (
    <section
      aria-labelledby="testimonials-heading"
      className="bg-background py-10 sm:py-12 lg:py-14"
    >
      <Container>
        <div className="mb-6 space-y-0.5 sm:mb-7">
          <p className="text-xs font-semibold text-accent-warm sm:text-[13px]">
            গ্রাহকদের মতামত
          </p>
          <h2
            id="testimonials-heading"
            className="text-2xl font-extrabold tracking-tight text-foreground sm:text-[1.75rem]"
          >
            বাগানপ্রেমীদের অভিজ্ঞতা
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3 sm:gap-5">
          {list.slice(0, 3).map((item) => {
            const initial = item.name_bn.trim().charAt(0) || "চ";
            return (
              <blockquote
                key={item.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-surface p-5 shadow-[0_2px_10px_rgba(24,44,34,0.03)]"
              >
                <div className="space-y-3">
                  <div
                    className="flex items-center gap-0.5 text-amber-400"
                    aria-label={`${item.rating} স্টার রেটিং`}
                  >
                    {Array.from({ length: item.rating }).map((_, idx) => (
                      <Star
                        key={idx}
                        className="h-4 w-4 fill-current"
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                  <p className="text-sm leading-relaxed text-foreground/90">
                    “{item.quote_bn}”
                  </p>
                </div>

                <footer className="flex items-center gap-3 pt-1">
                  <span
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-surface-muted text-sm font-bold text-primary"
                    aria-hidden="true"
                  >
                    {initial}
                  </span>
                  <div className="min-w-0 text-xs sm:text-sm">
                    <p className="truncate font-bold text-foreground">
                      {item.name_bn}
                    </p>
                    <p className="truncate text-[11px] text-foreground-muted">
                      {item.location_bn}
                    </p>
                  </div>
                </footer>
              </blockquote>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
