import { Quote, Star } from "lucide-react";
import { Container } from "@/components/ui/Container";
import type { StorefrontTestimonial } from "@/lib/api";

const FALLBACK_TESTIMONIALS: StorefrontTestimonial[] = [
  {
    id: 1,
    name_bn: "তানজিনা আক্তার",
    location_bn: "মিরপুর, ঢাকা",
    rating: 5,
    quote_bn:
      "ছাদের মরিচ গাছের পাতায় দাগ দেখে ছবি তুলেছিলাম। প্রাথমিক করণীয়গুলো মেনে চলায় গাছগুলো আবার সুস্থ হয়ে উঠেছে।",
  },
  {
    id: 2,
    name_bn: "মাহমুদুল হাসান",
    location_bn: "হালিশহর, চট্টগ্রাম",
    rating: 5,
    quote_bn:
      "রেডি পটিং মিক্স আর মাটির টব অর্ডার করেছিলাম। প্যাকেজিং খুব ভালো ছিল এবং ৩ দিনের মধ্যেই হাতে পেয়েছি।",
  },
  {
    id: 3,
    name_bn: "নুসরাত জাহান",
    location_bn: "উত্তরা, ঢাকা",
    rating: 5,
    quote_bn:
      "সহজ বাংলায় কৃষি গাইডগুলো পড়ে নতুন বারান্দা বাগান শুরু করেছি। বিশেষ করে মাটি তৈরির নিয়মটা খুব কাজে লেগেছে।",
  },
];

/**
 * Rooftop and balcony gardener testimonials driven by Laravel CMS.
 */
export function TestimonialsSection({
  testimonials,
}: {
  testimonials?: StorefrontTestimonial[];
}) {
  const list =
    testimonials && testimonials.length > 0 ? testimonials : FALLBACK_TESTIMONIALS;

  return (
    <section aria-labelledby="testimonials-heading" className="py-8 sm:py-10">
      <Container>
        <div className="mb-6 space-y-1">
          <h2 id="testimonials-heading" className="section-heading">
            ছাদবাগানীদের অভিজ্ঞতা
          </h2>
          <p className="text-sm text-foreground-muted sm:text-base">
            ঢাকা ও সারা দেশের বাগানপ্রেমীরা কীভাবে কৃষিসেবা ব্যবহার করছেন।
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3 sm:gap-5">
          {list.map((item) => (
            <blockquote
              key={item.id}
              className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-surface p-5 shadow-2xs"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div
                    className="flex items-center gap-0.5 text-amber-500"
                    aria-label={`${item.rating} স্টার রেটিং`}
                  >
                    {Array.from({ length: item.rating }).map((_, idx) => (
                      <Star key={idx} className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                    ))}
                  </div>
                  <Quote className="h-4 w-4 text-border" aria-hidden="true" />
                </div>
                <p className="text-sm leading-relaxed text-foreground">
                  “{item.quote_bn}”
                </p>
              </div>

              <footer className="border-t border-border pt-3 text-xs">
                <p className="font-bold text-foreground">{item.name_bn}</p>
                <p className="text-foreground-muted">{item.location_bn}</p>
              </footer>
            </blockquote>
          ))}
        </div>
      </Container>
    </section>
  );
}
