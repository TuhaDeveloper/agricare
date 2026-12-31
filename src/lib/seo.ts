import type { StorefrontFaq } from "@/lib/api";
import { SITE_CONFIG } from "@/lib/site-config";
import type { Guide, Product } from "@/types/content";

export function getSiteUrl(): string {
  return (
    process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "") ||
    "https://chashghor.com"
  );
}

export function absoluteUrl(path = "/"): string {
  const base = getSiteUrl();
  if (path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}

const BN_TO_EN_DIGITS: Record<string, string> = {
  "০": "0",
  "১": "1",
  "২": "2",
  "৩": "3",
  "৪": "4",
  "৫": "5",
  "৬": "6",
  "৭": "7",
  "৮": "8",
  "৯": "9",
};

export function normalizePhoneForTel(phone: string): string {
  const en = phone.replace(/[০-৯]/g, (ch) => BN_TO_EN_DIGITS[ch] ?? ch);
  const cleaned = en.replace(/[^\d+]/g, "");
  return cleaned || SITE_CONFIG.contact.phoneRaw;
}

export function buildOrganizationSchema(settings?: Record<string, string>) {
  const url = getSiteUrl();
  const email = settings?.support_email?.trim() || SITE_CONFIG.contact.email;
  const phoneDisplay = settings?.support_phone?.trim();
  const telephone = phoneDisplay
    ? normalizePhoneForTel(phoneDisplay)
    : SITE_CONFIG.contact.phoneRaw;
  const addressLocality =
    settings?.support_address?.trim() || SITE_CONFIG.contact.locationEn;
  const logoPath = settings?.logo_url?.trim() || "/images/chashghorlogo.png";

  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_CONFIG.brandName,
    alternateName: "ChashGhor",
    url,
    logo: absoluteUrl(logoPath),
    description: SITE_CONFIG.brandTagline,
    email,
    telephone,
    address: {
      "@type": "PostalAddress",
      addressLocality,
      addressCountry: "BD",
    },
    areaServed: {
      "@type": "Country",
      name: "Bangladesh",
    },
    contactPoint: {
      "@type": "ContactPoint",
      telephone,
      email,
      contactType: "customer service",
      areaServed: "BD",
      availableLanguage: ["Bengali", "English"],
    },
  };
}

export function buildWebSiteSchema() {
  const url = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_CONFIG.brandName,
    alternateName: "ChashGhor",
    url,
    inLanguage: "bn-BD",
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${url}/shop?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

export function buildBreadcrumbSchema(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function buildFaqSchema(faqs: StorefrontFaq[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question_bn,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer_bn,
      },
    })),
  };
}

export function buildProductSchema(product: Product) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.shortDescription,
    sku: product.sku,
    brand: {
      "@type": "Brand",
      name: product.brand || SITE_CONFIG.brandName,
    },
    image: [absoluteUrl(product.imageUrl)],
    offers: {
      "@type": "Offer",
      url: absoluteUrl(`/shop/${product.slug}`),
      priceCurrency: "BDT",
      price: product.priceBdt,
      availability:
        product.stockCount > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      seller: {
        "@type": "Organization",
        name: SITE_CONFIG.brandName,
      },
    },
    aggregateRating:
      product.reviewCount > 0
        ? {
            "@type": "AggregateRating",
            ratingValue: product.rating,
            reviewCount: product.reviewCount,
            bestRating: 5,
            worstRating: 1,
          }
        : undefined,
  };
}

export function buildArticleSchema(guide: Guide) {
  const url = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: guide.metaTitle || guide.title,
    description: guide.metaDescription || guide.summary,
    image: [absoluteUrl(guide.imageUrl)],
    datePublished: guide.publishedAt,
    dateModified: guide.publishedAt,
    inLanguage: "bn-BD",
    articleSection: guide.category,
    keywords:
      guide.keywords && guide.keywords.length > 0
        ? guide.keywords.join(", ")
        : undefined,
    author: {
      "@type": "Organization",
      name: SITE_CONFIG.brandName,
      url,
    },
    publisher: {
      "@type": "Organization",
      name: SITE_CONFIG.brandName,
      logo: {
        "@type": "ImageObject",
        url: `${url}/images/chashghorlogo.png`,
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": absoluteUrl(`/guides/${guide.slug}`),
    },
  };
}
