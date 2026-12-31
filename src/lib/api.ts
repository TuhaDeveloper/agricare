import {
  DEMO_CATEGORIES,
  DEMO_GUIDES,
  DEMO_PRODUCTS,
  DEMO_UPDATES,
} from "@/lib/demo-data";
import type {
  AgriUpdate,
  DataResult,
  Guide,
  Product,
  ProductCategory,
} from "@/types/content";

function getLaravelBaseUrl(): string | null {
  const url = process.env.LARAVEL_API_BASE_URL?.trim();
  return url ? url.replace(/\/+$/, "") : null;
}

async function fetchFromLaravel<T>(endpoint: string): Promise<T | null> {
  const baseUrl = getLaravelBaseUrl();
  if (!baseUrl) {
    return null;
  }

  try {
    const response = await fetch(`${baseUrl}${endpoint}`, {
      headers: {
        Accept: "application/json",
      },
    });

    if (!response.ok) {
      return null;
    }

    return (await response.json()) as T;
  } catch {
    return null;
  }
}

export interface StorefrontBanner {
  key: string;
  badge_text: string | null;
  title_bn: string;
  subtitle_bn: string | null;
  primary_cta_label: string | null;
  primary_cta_href: string | null;
  secondary_cta_label: string | null;
  secondary_cta_href: string | null;
  image_url: string;
}

export interface StorefrontTestimonial {
  id: number;
  name_bn: string;
  location_bn: string;
  rating: number;
  quote_bn: string;
}

export interface StorefrontFaq {
  id: number;
  question_bn: string;
  answer_bn: string;
}

export interface StorefrontConfig {
  banners: Record<string, StorefrontBanner>;
  testimonials: StorefrontTestimonial[];
  faqs: StorefrontFaq[];
  settings: Record<string, string>;
  categories: ProductCategory[];
}

export interface StorefrontShippingMethod {
  id: number;
  code: string;
  name_bn: string;
  base_fee_bdt: number;
  free_shipping_min_bdt: number | null;
  estimated_days_text: string;
  is_cod_supported: boolean;
  is_active: boolean;
}

/**
 * Fetches active shipping methods from Laravel.
 */
export async function getShippingMethods(): Promise<StorefrontShippingMethod[]> {
  "use cache";
  const remote = await fetchFromLaravel<{ data?: StorefrontShippingMethod[] }>(
    "/shipping-methods"
  );
  if (remote?.data && Array.isArray(remote.data)) {
    return remote.data;
  }
  return [];
}

/**
 * Fetches dynamic homepage banners, testimonials, FAQs, settings, and categories.
 */
export async function getStorefrontConfig(): Promise<StorefrontConfig> {
  "use cache";
  const remote = await fetchFromLaravel<StorefrontConfig>("/storefront");
  if (remote && remote.banners) {
    return remote;
  }

  return {
    banners: {},
    testimonials: [],
    faqs: [],
    settings: {},
    categories: DEMO_CATEGORIES,
  };
}

/**
 * Fetches product categories from Laravel, falling back to preview fixtures.
 */
export async function getCategories(): Promise<DataResult<ProductCategory>> {
  "use cache";
  const remote = await fetchFromLaravel<{ data?: ProductCategory[] }>("/categories");
  if (remote?.data && Array.isArray(remote.data)) {
    return { items: remote.data, isPreviewData: false };
  }

  return { items: DEMO_CATEGORIES, isPreviewData: true };
}

/**
 * Fetches curated products from Laravel, falling back to explicit preview fixtures.
 */
export async function getProducts(): Promise<DataResult<Product>> {
  "use cache";
  const remote = await fetchFromLaravel<{ data?: Product[] }>("/products");
  if (remote?.data && Array.isArray(remote.data)) {
    return { items: remote.data, isPreviewData: false };
  }

  return { items: DEMO_PRODUCTS, isPreviewData: true };
}

/**
 * Fetches a single product by slug.
 */
export async function getProductBySlug(slug: string): Promise<{
  product: Product | null;
  isPreviewData: boolean;
}> {
  const { items, isPreviewData } = await getProducts();
  const product = items.find((item) => item.slug === slug) ?? null;
  return { product, isPreviewData };
}

/**
 * Rechecks live product price and available stock at checkout/cart time.
 */
export async function recheckProductStock(productId: string): Promise<{
  product: Product | null;
  isPreviewData: boolean;
}> {
  const baseUrl = getLaravelBaseUrl();
  if (baseUrl) {
    try {
      const response = await fetch(`${baseUrl}/products/${encodeURIComponent(productId)}`, {
        headers: { Accept: "application/json" },
        cache: "no-store",
      });
      if (response.ok) {
        const json = (await response.json()) as { data?: Product };
        if (json.data) {
          return { product: json.data, isPreviewData: false };
        }
      }
    } catch {
      // Fall back to preview data below when Laravel API is unavailable
    }
  }

  const demo = DEMO_PRODUCTS.find((item) => item.id === productId) ?? null;
  return { product: demo, isPreviewData: true };
}

/**
 * Fetches only reviewed, published agriculture guides. Drafts are excluded.
 */
export async function getPublishedGuides(): Promise<DataResult<Guide>> {
  "use cache";
  const remote = await fetchFromLaravel<{ data?: Guide[] }>("/guides?status=published");
  if (remote?.data && Array.isArray(remote.data)) {
    return {
      items: remote.data.filter((guide) => guide.status === "published"),
      isPreviewData: false,
    };
  }

  return {
    items: DEMO_GUIDES.filter((guide) => guide.status === "published"),
    isPreviewData: true,
  };
}

/**
 * Fetches a single published guide by slug.
 */
export async function getPublishedGuideBySlug(slug: string): Promise<{
  guide: Guide | null;
  isPreviewData: boolean;
}> {
  const { items, isPreviewData } = await getPublishedGuides();
  const guide = items.find((item) => item.slug === slug) ?? null;
  return { guide, isPreviewData };
}

/**
 * Fetches recent AI & agriculture updates.
 */
export async function getAgriUpdates(): Promise<DataResult<AgriUpdate>> {
  "use cache";
  const remote = await fetchFromLaravel<{ data?: AgriUpdate[] }>("/updates");
  if (remote?.data && Array.isArray(remote.data)) {
    return { items: remote.data, isPreviewData: false };
  }

  return { items: DEMO_UPDATES, isPreviewData: true };
}
