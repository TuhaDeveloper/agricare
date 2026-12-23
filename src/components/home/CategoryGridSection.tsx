import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Container } from "@/components/ui/Container";
import type { ProductCategory } from "@/types/content";

interface CategoryGridSectionProps {
  categories: ProductCategory[];
}

/**
 * Circular organic category row matching the ChashGhor storefront design.
 * Mobile-first 3-column grid expanding to a single 6-column row on desktop.
 */
export function CategoryGridSection({ categories }: CategoryGridSectionProps) {
  return (
    <section
      aria-labelledby="categories-heading"
      className="bg-surface/65 py-10 sm:py-12 lg:py-14"
    >
      <Container>
        <div className="mb-7 flex items-end justify-between gap-4 sm:mb-8">
          <div className="space-y-0.5">
            <p className="text-xs font-semibold text-accent-warm sm:text-[13px]">
              চাষঘরের সংগ্রহ
            </p>
            <h2
              id="categories-heading"
              className="text-2xl font-extrabold tracking-tight text-foreground sm:text-[1.75rem]"
            >
              ক্যাটাগরি অনুযায়ী খুঁজুন
            </h2>
          </div>

          <Link
            href="/categories"
            className="group inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-primary hover:underline underline-offset-4 sm:text-sm"
          >
            <span>সব দেখুন</span>
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1"
              aria-hidden="true"
            />
          </Link>
        </div>

        <div className="grid grid-cols-3 gap-4 sm:gap-6 lg:grid-cols-6">
          {categories.slice(0, 6).map((category) => (
            <Link
              key={category.id}
              href={`/shop?category=${category.slug}`}
              className="group flex flex-col items-center gap-2.5 text-center sm:gap-3"
            >
              <div className="relative aspect-square w-full max-w-[132px] overflow-hidden rounded-full border border-border/80 bg-surface shadow-xs transition-all duration-300 group-hover:-translate-y-1 group-hover:border-primary/50 group-hover:shadow-md sm:max-w-[152px]">
                <Image
                  src={category.imageUrl}
                  alt={category.imageAlt}
                  fill
                  sizes="(max-width: 639px) 100px, (max-width: 1023px) 140px, 160px"
                  className="object-cover transition-transform duration-300 group-hover:scale-108"
                />
              </div>
              <span className="text-xs font-semibold text-foreground transition-colors group-hover:text-primary sm:text-sm">
                {category.name}
              </span>
            </Link>
          ))}
        </div>
      </Container>
    </section>
  );
}
