import Link from "next/link";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { Container } from "@/components/ui/Container";
import { SITE_CONFIG } from "@/lib/site-config";
import type { ProductCategory } from "@/types/content";

interface SiteFooterProps {
  categories?: ProductCategory[];
  settings?: Record<string, string>;
}

/**
 * Multi-column forest-green footer using dynamic categories & site settings when provided.
 */
export function SiteFooter({ categories, settings }: SiteFooterProps) {
  const shopLinks =
    categories && categories.length > 0
      ? categories.slice(0, 5).map((c) => ({
          label: c.name,
          href: `/shop?category=${c.slug}`,
        }))
      : SITE_CONFIG.footerShopLinks;

  const address = settings?.support_address || "মিরপুর-২, ঢাকা-১২১৬";
  const email = settings?.support_email || "support@krishisheva.example";
  const phone = settings?.support_phone || "+৮৮০ ১৭০০-০০০০০০";

  return (
    <footer className="mt-auto bg-primary text-on-primary">
      <Container className="py-12 sm:py-14">
        <div className="grid grid-cols-1 gap-8 border-b border-on-primary/15 pb-10 sm:grid-cols-2 lg:grid-cols-12">
          {/* Brand & Mission */}
          <div className="space-y-3 lg:col-span-4">
            <Link href="/" className="inline-block rounded-lg">
              <BrandLogo inverted />
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-on-primary/80">
              বাংলাদেশের ছাদবাগান, বারান্দার বাগান ও ঘরোয়া চাষের জন্য AI-সহায়ক রোগ শনাক্তকরণ, বাংলা গাইড ও নির্ভরযোগ্য বাগান পণ্যের বিশ্বস্ত ঠিকানা।
            </p>
            <div className="flex items-center gap-2.5 pt-1">
              <Link
                href="/support#contact"
                aria-label="ফেসবুক"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-on-primary/10 text-on-primary transition-colors hover:bg-on-primary/20"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5h1.7V4.9c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1V11H8v3h2.4v8h3.1Z" />
                </svg>
              </Link>
              <Link
                href="/support#contact"
                aria-label="ইউটিউব"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-on-primary/10 text-on-primary transition-colors hover:bg-on-primary/20"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M21.6 7.2a2.7 2.7 0 0 0-1.9-1.9C18 4.8 12 4.8 12 4.8s-6 0-7.7.5A2.7 2.7 0 0 0 2.4 7.2 28.4 28.4 0 0 0 2 12a28.4 28.4 0 0 0 .4 4.8 2.7 2.7 0 0 0 1.9 1.9c1.7.5 7.7.5 7.7.5s6 0 7.7-.5a2.7 2.7 0 0 0 1.9-1.9A28.4 28.4 0 0 0 22 12a28.4 28.4 0 0 0-.4-4.8ZM10 15.2V8.8l5.5 3.2-5.5 3.2Z" />
                </svg>
              </Link>
              <Link
                href="/support#contact"
                aria-label="ইনস্টাগ্রাম"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-on-primary/10 text-on-primary transition-colors hover:bg-on-primary/20"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <rect x="3" y="3" width="18" height="18" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                </svg>
              </Link>
            </div>
          </div>

          {/* Dynamic Shop & Categories */}
          <div className="space-y-3 lg:col-span-2">
            <h2 className="text-sm font-bold text-on-primary">দোকান</h2>
            <ul className="space-y-2 text-sm text-on-primary/80">
              <li>
                <Link
                  href="/categories"
                  className="transition-colors hover:text-on-primary hover:underline underline-offset-4"
                >
                  সকল ক্যাটাগরি
                </Link>
              </li>
              {shopLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="transition-colors hover:text-on-primary hover:underline underline-offset-4"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Guides & AI */}
          <div className="space-y-3 lg:col-span-3">
            <h2 className="text-sm font-bold text-on-primary">কৃষি ও সহায়তা</h2>
            <ul className="space-y-2 text-sm text-on-primary/80">
              <li>
                <Link
                  href="/#plant-check"
                  className="transition-colors hover:text-on-primary hover:underline underline-offset-4"
                >
                  পাতার ছবি স্ক্যান
                </Link>
              </li>
              {SITE_CONFIG.footerGuideLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="transition-colors hover:text-on-primary hover:underline underline-offset-4"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Dynamic Contact & Delivery */}
          <div className="space-y-3 lg:col-span-3">
            <h2 className="text-sm font-bold text-on-primary">যোগাযোগ ও ডেলিভারি</h2>
            <div className="space-y-1.5 text-sm text-on-primary/80">
              <p>{address}</p>
              <p>{email}</p>
              <p>হেল্পলাইন: {phone}</p>
              <p className="pt-1 text-xs text-on-primary/70">
                পেমেন্ট: ক্যাশ অন ডেলিভারি (COD)
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-3 pt-6 text-xs text-on-primary/75 sm:flex-row sm:text-sm">
          <p>{SITE_CONFIG.copyright}</p>
          <div className="flex items-center gap-4">
            <Link href="/track-order" className="hover:text-on-primary hover:underline">
              অর্ডার ট্র্যাক করুন
            </Link>
            <Link href="/support#delivery" className="hover:text-on-primary hover:underline">
              ডেলিভারি তথ্য
            </Link>
            <Link href="/support#returns" className="hover:text-on-primary hover:underline">
              রিটার্ন নীতি
            </Link>
            <Link href="/privacy" className="hover:text-on-primary hover:underline">
              গোপনীয়তা
            </Link>
          </div>
        </div>
      </Container>
    </footer>
  );
}
