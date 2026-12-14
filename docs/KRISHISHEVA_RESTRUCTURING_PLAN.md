# KrishiSheva — Restructuring Plan (P0 & P1)

**Plan Date:** 2026-12-14  
**Strategic Target:** 70% Gardening E-Commerce · 20% AI Gardening Assistance · 10% Practical Gardening Guides  
**Brand Positioning:** *"আপনার শখের বাগানের যত্নে, সবকিছু এক জায়গায়।"*

---

## 1. Proposed Information Architecture

### Primary Navigation (5 Clean Items)
1. **হোম** (`/`)
2. **দোকান** (`/shop`)
3. **ক্যাটাগরি** (`/categories`)
4. **বাগান গাইড** (`/guides`)
5. **অর্ডার ট্র্যাক** (`/track-order`) — replaces low-priority `AI ও কৃষি` in top nav so customers have instant post-purchase utility; `/updates` remains accessible via footer.

### Utility Navigation
- **Product Search** (`/shop?q=...`) — searches products first instead of guides.
- **AI Plant Scan CTA** (optional header icon on mobile/desktop opening `PhotoCheckModal`).
- **Shopping Cart** (`/cart`) with live item count badge.

---

## 2. Updated Homepage Hierarchy

1. **Announcement Bar** (`AnnouncementBar.tsx`) — ঢাকায় ২৪–৪৮ ঘণ্টায় ক্যাশ অন ডেলিভারি · ৭ দিনের সহজ রিটার্ন।
2. **Main Header** (`SiteHeader.tsx`) — Brand + 5 nav items + **Product Search** + Cart pill.
3. **Hero Section** (`HeroSection.tsx`) — Headline: *"আপনার ছাদেই গড়ে উঠুক সবুজের পৃথিবী।"*, Subtitle: *"টব, বীজ, মাটি থেকে শুরু করে গাছের পরিচর্যার প্রয়োজনীয় সবকিছু এখন এক জায়গায়।"*, Primary CTA: **"কেনাকাটা করুন"** (`/shop`), Secondary CTA: **"গাছের সমস্যা জানুন"** (AI Scan modal).
4. **Trust Strip** (`TrustStrip.tsx`) — 4 concise value props (ক্যাশ অন ডেলিভারি, পরীক্ষিত বাগান পণ্য, AI পাতার স্ক্যান, অর্ডার ট্র্যাক ও রিটার্ন).
5. **Shop by Category** (`CategoryGridSection.tsx`) — Dynamic database categories.
6. **Tabbed Products Showcase** (`ProductsPreviewSection.tsx`) — Category tabs + up to 8 in-stock products.
7. **Shop by Garden Type** (`ShopByGardenTypeSection.tsx`) — ছাদবাগান, বারান্দা, ইনডোর প্ল্যান্ট, কিচেন গার্ডেন -> links to `/shop?garden=...`.
8. **AI Plant Assistant & Common Problems** (`CommonProblemsSection.tsx`) — Clear AI-assisted diagnosis entry + honest AI limitation note.
9. **Balcony / Starter Editorial Banner** (`BalconyBannerSection.tsx`).
10. **Gardening Guides** (`GuidesPreviewSection.tsx`) — Focused purely on practical Bangla gardening guides (replacing the `AI ও কৃষি` homepage split).
11. **Verified Customer Reviews** (`TestimonialsSection.tsx`) + **FAQ** (`FaqSection.tsx`) + **Footer** (`SiteFooter.tsx`) + **Global Smart Chat** (`HelpSectionAndChat.tsx`).

---

## 3. Module-Level Implementation Plan (P0 & P1)

### Phase A — P0 Critical Fixes (Positioning, Search, Checkout Safety, AI Transparency)
1. **Navigation & Header Product Search (`SiteHeader.tsx`, `site-config.ts`)**:
   - Update `navItems` to `হোম`, `দোকান`, `ক্যাটাগরি`, `বাগান গাইড`, `অর্ডার ট্র্যাক`.
   - Route header search form to `/shop?q=...` instead of `/guides?q=...`.
   - Remove disconnected `selectedCity` dropdown from header.
   - Add `AnnouncementBar.tsx` above `SiteHeader`.
2. **Shop Query Parameter Support (`src/app/shop/page.tsx`, `src/features/shop/ShopCatalog.tsx`)**:
   - Read `q` and `garden` searchParams in `/shop` and initialize `ShopCatalog` (`searchQuery` and `selectedGarden`).
3. **Checkout Duplicate Prevention & Track Link (`CheckoutForm.tsx`, `src/app/api/orders/route.ts`, `OrderController.php`)**:
   - Add `idempotencyKey` generated per checkout attempt and deduplicate on Laravel (`orders` check or cache lock / `client_reference` check without breaking existing schema) + add `"অর্ডার ট্র্যাক করুন"` CTA on confirmation card (`/track-order?order=...`).
4. **AI Plant Analysis Transparency & Image Compression (`PhotoCheckModal.tsx`, `src/app/api/plant-check/route.ts`, `PlantCheckController.php`)**:
   - Add client-side `<canvas>` compression in `PhotoCheckModal.tsx` (max 1280px, JPEG quality 0.82) before upload.
   - Enforce exact AI transparency disclaimer on results: *"এই বিশ্লেষণ AI-এর মাধ্যমে তৈরি এবং এতে ভুল থাকতে পারে। গুরুতর সমস্যা বা রাসায়নিক ব্যবহারের আগে একজন যোগ্য কৃষিবিদের পরামর্শ নিন।"*
   - Ensure prompt returns `plantIdentification`, `alternativeCauses`, `additionalInfoNeeded` and never claims 100% diagnosis or chemical dosages.

### Phase B — P1 Launch Essentials (Homepage, PDP, SEO, Analytics)
5. **Homepage Restructuring (`HeroSection.tsx`, `ShopByGardenTypeSection.tsx`, `src/app/page.tsx`)**:
   - Update `HeroSection.tsx` fallback copy & CTA hierarchy (Primary: `কেনাকাটা করুন`, Secondary: `গাছের সমস্যা জানুন`).
   - Add `ShopByGardenTypeSection.tsx` and replace `GuidesAndUpdatesSplit` with `GuidesPreviewSection` (keep `/updates` route & `UpdatesPreviewSection` component intact in codebase).
   - Guard `FeaturedCareProductsSection` so it does not duplicate the exact same products when catalog has ≤6 items.
6. **PDP Enhancements (`src/app/shop/[slug]/page.tsx`)**:
   - Display garden suitability badges (`cropTypes`) and link to relevant published gardening guides on PDP.
7. **SEO & Privacy-Safe Analytics (`src/app/sitemap.ts`, `src/app/robots.ts`, `src/lib/analytics.ts`)**:
   - Add dynamic `sitemap.ts` (products, guides, core routes) and `robots.ts` (disallow `/admin` and `/api`).
   - Add lightweight privacy-safe `trackEvent()` helper in `src/lib/analytics.ts` and wire key e-commerce & AI funnel events (`add_to_cart`, `begin_checkout`, `order_placed`, `plant_scan_completed`).

---

## 4. Database, API & Compatibility Impact
- **Database:** Zero destructive migrations. Existing MySQL schema (`categories`, `products`, `product_variants`, `orders`, `guides`, `agri_updates`, `plant_scans`, `chat_sessions`) remains 100% intact.
- **API:** Backwards-compatible enhancements only (`OrderController::store` accepts optional `idempotencyKey`, `PlantCheckController::analyze` returns additional optional fields `plantIdentification`, `alternativeCauses`, `additionalInfoNeeded`).
- **Reversibility:** `/updates` and `app:run-daily-digest` remain intact and can be re-linked anytime.

## 5. Acceptance Criteria
- `npm run typecheck`, `npm run lint`, and `npm run build` pass with exit code 0.
- `php artisan test` passes all feature & unit tests with zero regressions.
- Header search searches `/shop?q=...`; `/shop?garden=...` filters products; `/track-order` is reachable from primary nav and checkout confirmation; AI scan shows honest disclaimer and compresses images client-side.
