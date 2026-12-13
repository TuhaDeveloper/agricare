import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { Container } from "@/components/ui/Container";
import { getCategories, getProducts } from "@/lib/api";
import { toBengaliNumber } from "@/lib/format";

export const metadata: Metadata = {
  title: "সকল ক্যাটাগরি",
  description: "টব, জৈব পটিং মিক্স, বাগানের টুলস ও গাছের যত্নের কীট — সব ক্যাটাগরি এক জায়গায়।",
};

export default async function CategoriesPage() {
  const [{ items: categories }, { items: products }] = await Promise.all([
    getCategories(),
    getProducts(),
  ]);

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      <main className="flex-1 py-8 sm:py-10">
        <Container className="space-y-8">
          <div className="flex flex-col justify-between gap-3 border-b border-border pb-5 sm:flex-row sm:items-end">
            <div className="space-y-1.5">
              <h1 className="hero-heading">বাগানের সকল ক্যাটাগরি</h1>
              <p className="text-sm text-foreground-muted sm:text-base">
                আপনার বাগানের প্রয়োজন অনুযায়ী ক্যাটাগরি বেছে নিয়ে সরাসরি পণ্য দেখুন।
              </p>
            </div>
            <Link
              href="/shop"
              className="group inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-primary hover:underline underline-offset-4"
            >
              <span>সব পণ্য একসাথে দেখুন</span>
              <ArrowRight
                className="h-4 w-4 transition-transform group-hover:translate-x-1"
                aria-hidden="true"
              />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            {categories.map((category) => {
              const catProducts = products.filter(
                (p) => p.categorySlug === category.slug
              );
              const description =
                category.description ||
                "বাগানের প্রয়োজনীয় ও পরীক্ষিত পণ্যের সংগ্রহ।";

              return (
                <Link
                  key={category.id}
                  href={`/shop?category=${category.slug}`}
                  className="group flex flex-col overflow-hidden rounded-xl border border-border bg-surface transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-sm sm:flex-row"
                >
                  <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden bg-surface-muted sm:aspect-square sm:w-44">
                    <Image
                      src={category.imageUrl}
                      alt={category.imageAlt}
                      fill
                      sizes="(max-width: 639px) 100vw, 176px"
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>

                  <div className="flex flex-1 flex-col justify-between gap-3 p-5">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <h2 className="text-xl font-bold text-foreground group-hover:text-primary">
                          {category.name}
                        </h2>
                        <span className="rounded-full bg-surface-muted px-2.5 py-0.5 text-xs font-semibold text-primary">
                          {toBengaliNumber(catProducts.length)}টি পণ্য
                        </span>
                      </div>
                      <p className="text-sm text-foreground-muted">{description}</p>
                    </div>

                    <div className="flex items-center gap-1.5 text-sm font-semibold text-primary">
                      <span>পণ্যগুলো দেখুন</span>
                      <ArrowRight
                        className="h-4 w-4 transition-transform group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </Container>
      </main>

      <SiteFooter />
    </div>
  );
}
