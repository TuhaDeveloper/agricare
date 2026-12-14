# KrishiSheva — Complete Product & Technical Audit

**Audit Date:** 2026-12-14  
**Repositories Inspected:**
- Frontend: `c:\Users\IMBD-WEB-TOHA\Desktop\agricare` (Next.js 16.5.1 App Router, TypeScript, Tailwind CSS v4)
- Backend: `c:\Users\IMBD-WEB-TOHA\Desktop\agricare-api` (Laravel 12 REST API, MySQL `agricare_db`, Sanctum)

---

## A. Current Product Understanding

### What KrishiSheva Currently Appears To Be
KrishiSheva currently presents itself as an **AI-first plant diagnosis & agriculture portal with an attached gardening shop**:
- The homepage hero (`src/features/plant-check/HeroSection.tsx`) leads with *"কৃত্রিম বুদ্ধিমত্তা ও ছাদবাগান সহায়তা"* and a primary CTA **"ছবি দিয়ে দেখুন"** (AI leaf scan), while **"দোকান দেখুন"** is secondary.
- Top-level navigation (`src/lib/site-config.ts`) includes **AI ও কৃষি** (`/updates` — FAO/CGIAR/DAE/BAMIS global AI agriculture news), and the homepage split (`src/features/guides/GuidesAndUpdatesSplit.tsx`) gives equal visual weight to agricultural AI news alongside gardening guides.
- Header search (`src/components/layout/SiteHeader.tsx`) routes to `/guides?q=...` (article search) rather than `/shop?q=...` (product search).

### Core Capabilities Already Built
1. **E-Commerce Core:** Categories, faceted `/shop` catalog (`ShopCatalog.tsx`), product detail pages with image gallery & variants (`ProductDetailActions.tsx`), persistent guest cart (`CartProvider.tsx`), COD checkout (`CheckoutForm.tsx`), transactional order & variant stock deduction (`OrderController.php`), public `/track-order` & return/exchange requests (`TrackOrderClient.tsx`).
2. **AI Capabilities:** Multimodal leaf scan (`PhotoCheckModal.tsx`, `PlantCheckController.php`, `/api/plant-check`) + global conversational AI chatbot (`HelpSectionAndChat.tsx`, `ChatController.php`, `/api/chat`) powered by Gemini (`gemini-3.5-flash-lite`) with live catalog & guide grounding.
3. **Content & Automation:** Published Bangla gardening guides (`/guides`, `/guides/[slug]`), unmatched question capture (`GuideQuestion`), AI guide draft generator (`app:generate-guide-drafts`), daily agri-news digest (`app:run-daily-digest`).
4. **Admin Panel (`/admin`):** 12 modules covering Dashboard, Banners/CMS, Categories, Products (variants & gallery), Stock movements, Sales/Orders, Returns, Reviews, Shipping/Coupons, Guides, Updates, Scans & Leads.

### Baseline Verification Results (Observed)
- `php artisan test` (SQLite in-memory): **8 passed (42 assertions)** (`ApiSmokeTest`, `ExampleTest`, `Unit\ExampleTest`).
- `npm run typecheck` (`tsc --noEmit`): **Passed (0 errors)**.
- `npm run lint` (`eslint .`): **Passed (0 errors)**.

---

## B. Business Alignment Score (Baseline — Before Restructuring)

Scoring rubric: `0–39` Critical gap / misaligned, `40–69` Partial / needs restructuring, `70–84` Solid with gaps, `85–100` Launch-aligned.

| Category | Score (/100) | Verified Evidence & Rationale |
|---|---|---|
| Business model alignment | **62** | Core e-commerce exists, but `HeroSection.tsx` & `SiteHeader.tsx` position AI scan & global AI news ahead of shopping (closer to 40/40/20 than 70/20/10). |
| Target audience alignment | **68** | Bangla copy targets rooftop/balcony gardeners, but `/updates` (`UpdatesPreviewSection.tsx`) and `AI ও কৃষি` nav target general agri-tech news readers. |
| E-commerce readiness | **80** | `ShopCatalog.tsx`, `ProductDetailActions.tsx`, `CartProvider.tsx`, `CheckoutForm.tsx`, and `OrderController.php` handle variants, stock, COD, and tracking end-to-end. |
| Product discovery | **58** | Header search (`SiteHeader.tsx`) searches `/guides` instead of `/shop`. No "Shop by Garden Type" (rooftop/balcony/indoor) or combo package discovery. |
| Shopping experience | **74** | Clean `ProductCard.tsx`, PDP gallery, variant pricing. Minor duplication on homepage where `FeaturedCareProductsSection` repeats items from `ProductsPreviewSection`. |
| Checkout readiness | **82** | Guest COD checkout with BD phone validation (`^01[3-9]\d{8}$`), city delivery fee, coupon `KRISHI10`, server-side stock locking. Missing duplicate-submission idempotency key & direct `/track-order` link on confirmation. |
| AI usefulness | **82** | Both `PhotoCheckModal.tsx` and global `HelpSectionAndChat.tsx` connect to Gemini + live catalog/guides. Missing client-side image compression and structured plant-care follow-up fields. |
| AI reliability & transparency | **65** | `PlantCheckController.php` & `/api/plant-check` avoid chemical dosages, but UI needs a clearer, prominent non-specialist AI disclaimer and explicit uncertainty/follow-up prompts. |
| Customer retention | **70** | `/track-order` & return requests exist; guides & chat help retention, but no direct reorder/saved-cart UX or garden-type guidance. |
| UI/UX quality | **80** | Cohesive `#FAFAF6` / `#234D39` palette, `Baloo Da 2` font, clean glassmorphic header & tactile chat drawer. |
| Mobile usability | **76** | Responsive grids & mobile drawer exist; `PhotoCheckModal.tsx` needs client-side image compression for mobile uploads and a cleaner bottom-sheet experience. |
| Content relevance | **64** | Guides (`chadbagane-morich-chash`, `tobe-gacher-mati`) are strong; `AI ও কৃষি` (`UpdatesPreviewSection.tsx`) dilutes urban gardening focus. |
| SEO readiness | **72** | `generateMetadata` & `generateStaticParams` on `/shop/[slug]` and `/guides/[slug]`, `lang="bn"`. Missing `sitemap.ts` / `robots.ts` and JSON-LD product/article metadata. |
| Backend completeness | **86** | 5 normalized migration groups, 24+ Eloquent models, Sanctum auth, transactional stock/orders, 8 passing feature tests. |
| Admin management | **85** | Full `/admin` panel with CRUD for products, variants, images, categories, orders, stock, returns, shipping, coupons, banners, guides, reviews. |
| Performance | **78** | Next.js 16 `cacheComponents: true` with `"use cache"`, `next/image`. Missing client-side image compression before uploading 5–10MB phone photos. |
| Maintainability | **82** | Clean feature-based `src/features/*` + `src/components/*` + `Api\V1\*` separation. |
| Production readiness | **72** | Needs P0/P1 alignment (header product search, AI disclaimer, idempotent checkout, SEO sitemap/robots, deprioritized agri-news). Live MySQL + `.env` runtime in production is **Unverified** in this local audit (tests ran on SQLite `:memory:`). |

---

## C. Feature-by-Feature Gap Analysis

| Module | Current Implementation | Business Requirement | Current Status | Gap | Recommended Action | Business Value | Priority | Relevant Files |
|---|---|---|---|---|---|---|---|---|
| **Header & Navigation** | `হোম, দোকান, ক্যাটাগরি, কৃষি গাইড, AI ও কৃষি`; search goes to `/guides?q=` | Commerce-first nav + product search + Order Tracking access | Partial | Search targets guides instead of products; `AI ও কৃষি` takes primary slot; no `/track-order` utility link | **IMPROVE / REPOSITION** | Immediate product discovery & higher conversion | **P0** | `src/lib/site-config.ts`, `src/components/layout/SiteHeader.tsx` |
| **Announcement Bar** | None | Delivery info & genuine offers at top | Missing | No top bar communicating Dhaka 24–48h COD & 7-day return | **ADD** | Immediate trust & shipping clarity | **P1** | `src/components/layout/AnnouncementBar.tsx`, `src/components/layout/SiteHeader.tsx` |
| **Homepage Hero** | AI-scan primary CTA, shopping secondary CTA | Shopping primary CTA (`কেনাকাটা করুন`), AI secondary (`গাছের সমস্যা জানুন`), urban rooftop headline | Misaligned | Positioned as AI tool first instead of gardening store | **REPOSITION** | Aligns 70/20/10 commercial positioning | **P0** | `src/features/plant-check/HeroSection.tsx` |
| **Shop by Garden Type** | `CategoryGridSection` + `ProductsPreviewSection` | Shop by rooftop, balcony, indoor, kitchen garden | Missing | No garden-type discovery strip or `?garden=` filter | **ADD** | Helps beginner urban gardeners find right items | **P1** | `src/components/home/ShopByGardenTypeSection.tsx`, `src/features/shop/ShopCatalog.tsx` |
| **Homepage Product Sections** | `ProductsPreviewSection` + `FeaturedCareProductsSection` | Non-repetitive discovery | Partial | With 6 products, both sections repeat the same items | **SIMPLIFY / IMPROVE** | Avoids redundant scrolling | **P1** | `src/app/page.tsx`, `src/components/home/FeaturedCareProductsSection.tsx` |
| **Shop Catalog** | Category, crop, price, stock, search, sort | Support `?q=` from header search and `?garden=` filter | Partial | Ignores `?q=` and `?garden=` query params | **FIX** | Connects header search & garden-type links | **P0** | `src/app/shop/page.tsx`, `src/features/shop/ShopCatalog.tsx` |
| **Product Details (PDP)** | Gallery, variants, price, stock, reviews, related products | Suitable garden type, usage info, related guides | Partial | Related guides & garden suitability not surfaced on PDP | **IMPROVE** | Builds buyer confidence & cross-sells | **P1** | `src/app/shop/[slug]/page.tsx` |
| **Checkout & Orders** | Guest COD, phone validation, delivery fee, variant stock | Duplicate order prevention, direct track link | Partial | No idempotency key on `POST /api/orders`; confirmation lacks direct `/track-order` button | **FIX / IMPROVE** | Prevents duplicate orders & improves post-purchase UX | **P0** | `src/features/checkout/CheckoutForm.tsx`, `agricare-api/.../OrderController.php` |
| **AI Plant Analysis** | Multimodal Gemini scan + catalog/guide matching | Transparent AI disclaimer, uncertainty handling, image compression | Partial | Needs prominent non-specialist disclaimer, structured alternative causes, and client image compression | **IMPROVE / FIX** | Legal/ethical safety, lower mobile data & API cost | **P0** | `src/features/plant-check/PhotoCheckModal.tsx`, `src/app/api/plant-check/route.ts`, `PlantCheckController.php` |
| **AI Chatbot** | Global Gemini chat with live catalog & guides | Natural Bangla/Banglish, no fake prompts, product links | Working | Add privacy-safe analytics hooks & concise product-budget guidance | **KEEP / IMPROVE** | High engagement & guided product discovery | **P1** | `src/features/help/HelpSectionAndChat.tsx`, `src/app/api/chat/route.ts`, `ChatController.php` |
| **AI & Agriculture News (`/updates`)** | Top nav item, homepage split, daily digest command | Low-priority / deprioritized | Over-emphasized | Dominates nav & homepage over gardening e-commerce | **DEFER / REPOSITION** | Keeps site focused on urban gardening customers | **P1** | `src/lib/site-config.ts`, `src/features/guides/GuidesAndUpdatesSplit.tsx` |
| **SEO & Analytics** | Per-page metadata | `sitemap.ts`, `robots.ts`, privacy-safe funnel events | Missing | No sitemap/robots or structured funnel event helper | **ADD** | Search traffic & data-driven growth | **P1** | `src/app/sitemap.ts`, `src/app/robots.ts`, `src/lib/analytics.ts` |

---

## D. Over-Engineering Identified
1. **Daily Global AI Agriculture News (`RunDailyDigest.php` + `/updates` in primary nav):** Fetching/generating daily FAO/CGIAR/DAE news consumes Gemini quota and editorial attention without directly helping Dhaka rooftop/balcony shoppers buy pots, soil, or seeds. **Action:** Keep backend command & `/updates` route intact (reversible), remove from primary nav and homepage split.
2. **Header City Selector (`SiteHeader.tsx`):** `selectedCity` state in `SiteHeader` has no persistence or connection to `CheckoutForm`. **Action:** Remove or replace with a clean `/track-order` utility link to reduce header clutter.
