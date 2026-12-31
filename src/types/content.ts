export interface GalleryImage {
  url: string;
  alt: string;
}

export interface ProductReview {
  id: string;
  reviewerName: string;
  rating: number;
  comment: string;
  isVerified?: boolean;
  createdAt: string;
}

export interface ProductVariantItem {
  id: string;
  sku: string;
  attributeType: string;
  label: string;
  priceBdt: number;
  stockCount: number;
}

export interface Product {
  id: string;
  slug: string;
  sku: string;
  brand: string;
  name: string;
  categorySlug: string;
  cropTypes: string[];
  priceBdt: number;
  originalPriceBdt?: number;
  stockCount: number;
  rating: number;
  reviewCount: number;
  imageUrl: string;
  imageAlt: string;
  galleryImages: GalleryImage[];
  variants?: string[];
  variantItems?: ProductVariantItem[];
  reviews?: ProductReview[];
  shortDescription: string;
  details: string[];
  unitLabel: string;
}

export interface ProductCategory {
  id: string;
  slug: string;
  name: string;
  description?: string;
  imageUrl: string;
  imageAlt: string;
}

export interface GuideSection {
  heading: string;
  body: string;
}

export interface GuideFaq {
  question: string;
  answer: string;
}

export interface Guide {
  id: string;
  slug: string;
  title: string;
  summary: string;
  metaTitle?: string | null;
  metaDescription?: string | null;
  focusKeyword?: string | null;
  keywords?: string[];
  keyTakeaways?: string[];
  category: string;
  imageUrl: string;
  imageAlt: string;
  imageProvider?: string | null;
  publishedAt: string;
  readTimeMinutes: number;
  contentParagraphs: string[];
  sections?: GuideSection[];
  tips: string[];
  faqs?: GuideFaq[];
  status: "published" | "draft";
}

export interface AgriUpdate {
  id: string;
  slug: string;
  title: string;
  summary: string;
  whatChanged: string;
  whoItAffects: string;
  practicalTakeaway: string;
  sourceName: string;
  publishedAt: string;
}

export interface RecommendedProductItem {
  id: string;
  slug: string;
  name: string;
  priceBdt: number;
  imageUrl: string;
}

export interface RecommendedGuideItem {
  slug: string;
  title: string;
  category: string;
}

export interface PlantAnalysisResult {
  mode: "live" | "gemini" | "pending";
  message: string;
  plantIdentification?: string;
  tags?: string[];
  observedSymptoms?: string;
  possibleCauses?: string[];
  alternativeCauses?: string[];
  additionalInfoNeeded?: string[];
  uncertaintyNote?: string;
  actionSteps?: string[];
  relatedGuideCategory?: string;
  recommendedGuides?: RecommendedGuideItem[];
  recommendedProducts?: RecommendedProductItem[];
}

export interface DataResult<T> {
  items: T[];
  isPreviewData: boolean;
}
