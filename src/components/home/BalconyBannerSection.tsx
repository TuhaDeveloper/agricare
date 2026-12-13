import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Sprout, Timer } from "lucide-react";
import { Container } from "@/components/ui/Container";
import type { StorefrontBanner } from "@/lib/api";

interface BalconyBannerSectionProps {
  banner?: StorefrontBanner;
}

/**
 * Dark forest-green editorial feature band driven by dynamic banner config.
 */
export function BalconyBannerSection({ banner }: BalconyBannerSectionProps) {
  const badge = banner?.badge_text ?? "ছাদ ও বারান্দা বাগান";
  const title = banner?.title_bn ?? "ছোট বারান্দা থেকেই সবুজ শুরু";
  const subtitle =
    banner?.subtitle_bn ??
    "অল্প জায়গায়ও ঘরে বসে শাকসবজি ও ফুলের বাগান করা যায়। সঠিক মাটি, টব ও নিয়মিত পরিচর্যার গাইড পড়ুন।";
  const ctaLabel = banner?.primary_cta_label ?? "নতুন গাইড পড়ুন";
  const ctaHref = banner?.primary_cta_href ?? "/guides/chadbagane-morich-chash";
  const imageUrl = banner?.image_url ?? "/images/guide-rooftop-chili.jpg";

  return (
    <section aria-labelledby="balcony-banner-heading" className="py-8 sm:py-10">
      <Container>
        <div className="grid grid-cols-1 items-center gap-6 overflow-hidden rounded-2xl bg-primary p-6 text-on-primary shadow-sm sm:p-8 lg:grid-cols-12 lg:p-10">
          <div className="space-y-4 lg:col-span-5">
            {badge ? (
              <span className="inline-block rounded-full bg-on-primary/15 px-3 py-1 text-xs font-medium text-on-primary">
                {badge}
              </span>
            ) : null}
            <h2
              id="balcony-banner-heading"
              className="text-2xl font-bold leading-snug text-on-primary sm:text-3xl"
            >
              {title}
            </h2>
            <p className="text-sm leading-relaxed text-on-primary/80 sm:text-base">
              {subtitle}
            </p>
            <div className="pt-1">
              <Link
                href={ctaHref}
                className="group inline-flex min-h-10 items-center gap-2 rounded-full bg-surface px-5 py-2 text-sm font-bold text-primary transition-all duration-200 hover:-translate-y-0.5 hover:bg-surface-muted active:scale-95"
              >
                <span>{ctaLabel}</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:col-span-3 lg:grid-cols-1">
            <div className="glass-card-dark flex items-center gap-3 rounded-xl p-3">
              <Sprout className="h-5 w-5 shrink-0 text-on-primary" aria-hidden="true" />
              <div>
                <p className="text-sm font-bold">৩ ধাপে স্ক্যান</p>
                <p className="text-xs text-on-primary/75">ছবি থেকে প্রাথমিক ধারণা</p>
              </div>
            </div>
            <div className="glass-card-dark flex items-center gap-3 rounded-xl p-3">
              <Timer className="h-5 w-5 shrink-0 text-on-primary" aria-hidden="true" />
              <div>
                <p className="text-sm font-bold">২৪–৪৮ ঘণ্টা</p>
                <p className="text-xs text-on-primary/75">ঢাকায় দ্রুত ডেলিভারি</p>
              </div>
            </div>
            <div className="glass-card-dark flex items-center gap-3 rounded-xl p-3">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-on-primary" aria-hidden="true" />
              <div>
                <p className="text-sm font-bold">১০০% জৈব</p>
                <p className="text-xs text-on-primary/75">নিরাপদ ঘরোয়া পরিচর্যা</p>
              </div>
            </div>
          </div>

          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-on-primary/20 lg:col-span-4">
            <Image
              src={imageUrl}
              alt={title}
              fill
              sizes="(max-width: 1023px) 100vw, 33vw"
              className="object-cover"
            />
          </div>
        </div>
      </Container>
    </section>
  );
}
