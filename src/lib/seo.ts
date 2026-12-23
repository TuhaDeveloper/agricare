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

export function buildOrganizationSchema() {
  const url = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_CONFIG.brandName,
    alternateName: "ChashGhor",
    url,
    logo: `${url}/images/chashghorlogo.png`,
    description: SITE_CONFIG.brandTagline,
    email: SITE_CONFIG.contact.email,
    telephone: SITE_CONFIG.contact.phoneRaw,
    address: {
      "@type": "PostalAddress",
      addressLocality: SITE_CONFIG.contact.locationEn,
      addressCountry: "BD",
    },
    areaServed: {
      "@type": "Country",
      name: "Bangladesh",
    },
    contactPoint: {
      "@type": "ContactPoint",
      telephone: SITE_CONFIG.contact.phoneRaw,
      email: SITE_CONFIG.contact.email,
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
    headline: guide.title,
    description: guide.summary,
    image: [absoluteUrl(guide.imageUrl)],
    datePublished: guide.publishedAt,
    dateModified: guide.publishedAt,
    inLanguage: "bn-BD",
    articleSection: guide.category,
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
