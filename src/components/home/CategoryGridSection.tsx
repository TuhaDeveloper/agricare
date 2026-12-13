import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Container } from "@/components/ui/Container";
import type { ProductCategory } from "@/types/content";

interface CategoryGridSectionProps {
  categories: ProductCategory[];
}

/**
 * Circular organic category showcase inspired by Field & Fork.
 */
export function CategoryGridSection({ categories }: CategoryGridSectionProps) {
  return (
    <section aria-labelledby="categories-heading" className="py-8 sm:py-10">
      <Container>
        <div className="mb-7 flex items-baseline justify-between gap-4">
          <h2 id="categories-heading" className="section-heading">
            ক্যাটাগরি থেকে কিনুন
          </h2>
          <Link
            href="/categories"
            className="group inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-primary hover:underline underline-offset-4 sm:text-base"
          >
            <span>সব ক্যাটাগরি</span>
            <ArrowRight
              className="h-4 w-4 transition-transform group-hover:translate-x-1"
              aria-hidden="true"
            />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-5 sm:grid-cols-4 sm:gap-6">
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/shop?category=${category.slug}`}
              className="group flex flex-col items-center gap-3 text-center"
            >
              <div className="relative aspect-square w-28 overflow-hidden rounded-full border-2 border-border bg-surface p-1 shadow-xs transition-all duration-300 group-hover:-translate-y-1 group-hover:border-primary group-hover:shadow-md sm:w-36 lg:w-40">
                <div className="relative h-full w-full overflow-hidden rounded-full">
                  <Image
                    src={category.imageUrl}
                    alt={category.imageAlt}
                    fill
                    sizes="(max-width: 639px) 112px, 160px"
                    className="object-cover transition-transform duration-300 group-hover:scale-110"
                  />
                </div>
              </div>
              <span className="text-sm font-semibold text-foreground transition-colors group-hover:text-primary sm:text-base">
                {category.name}
              </span>
            </Link>
          ))}
        </div>
      </Container>
    </section>
  );
}
