"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, Search, ShoppingBag, X } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { Container } from "@/components/ui/Container";
import { useCart } from "@/features/cart/CartProvider";
import { usePhotoScan } from "@/features/plant-check/PhotoScanProvider";
import { toBengaliNumber } from "@/lib/format";
import { SITE_CONFIG } from "@/lib/site-config";

/**
 * Polished warm-cream sticky header for ChashGhor.
 * - Scroll-aware elevation & subtle backdrop blur
 * - Active soft-green pill indicator on desktop nav
 * - Clearable search bar on desktop + expandable search bar on mobile
 * - Smooth left slide-in mobile drawer
 */
export function SiteHeader({ announcementText }: { announcementText?: string }) {
  void announcementText;
  const pathname = usePathname();
  const router = useRouter();
  const { totalCount } = useCart();
  const { openScanModal } = usePhotoScan();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isScrolled, setIsScrolled] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    function handleScroll() {
      setIsScrolled(window.scrollY > 12);
    }
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
        setMobileSearchOpen(false);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen]);

  function handleSearchSubmit(event: FormEvent) {
    event.preventDefault();
    const trimmed = searchQuery.trim();
    setMobileMenuOpen(false);
    setMobileSearchOpen(false);
    router.push(trimmed ? `/shop?q=${encodeURIComponent(trimmed)}` : "/shop");
  }

  return (
    <>
      <header
        className={`sticky top-0 z-50 border-b transition-all duration-200 ${
          mobileMenuOpen || mobileSearchOpen
            ? "border-border bg-[#FAF8F3]"
            : isScrolled
            ? "border-border bg-[#FAF8F3]/98 shadow-[0_2px_12px_rgba(24,44,34,0.06)] backdrop-blur-md"
            : "border-border/70 bg-[#FAF8F3]/95 backdrop-blur-md"
        }`}
      >
        <Container>
          <div className="flex h-16 items-center justify-between gap-3 sm:h-[68px]">
            {/* Left: Mobile hamburger + Brand Logo */}
            <div className="flex items-center gap-2">
              <button
                ref={menuButtonRef}
                type="button"
                onClick={() => {
                  setMobileSearchOpen(false);
                  setMobileMenuOpen((prev) => !prev);
                }}
                aria-expanded={mobileMenuOpen}
                aria-controls="mobile-nav-drawer"
                aria-label={mobileMenuOpen ? "মেনু বন্ধ করুন" : "মেনু খুলুন"}
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-foreground transition-colors hover:bg-surface-muted lg:hidden"
              >
                {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>

              <Link href="/" className="shrink-0 rounded-lg py-1">
                <BrandLogo />
              </Link>
            </div>

            {/* Center: Floating Glass Pill Navigation Dock */}
            <nav
              aria-label="মূল নেভিগেশন"
              className="hidden h-10 items-center gap-0.5 rounded-full border border-border/90 bg-surface/90 p-1 shadow-[0_1px_4px_rgba(24,44,34,0.04)] lg:flex"
            >
              {SITE_CONFIG.navItems.map((item) => {
                if (item.href === "/#plant-check-banner") {
                  return (
                    <button
                      key={item.href}
                      type="button"
                      onClick={(e) => openScanModal(e.currentTarget)}
                      className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full px-4 text-sm font-medium whitespace-nowrap text-foreground/85 transition-all duration-150 hover:bg-surface-tint hover:text-primary"
                    >
                      <span
                        className="h-1.5 w-1.5 rounded-full bg-[#D89B2B]"
                        aria-hidden="true"
                      />
                      <span>{item.label}</span>
                    </button>
                  );
                }
                const isActive =
                  item.href === "/"
                    ? pathname === "/"
                    : !item.href.includes("#") && pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`inline-flex h-8 items-center rounded-full px-4 text-sm whitespace-nowrap transition-all duration-150 ${
                      isActive
                        ? "bg-primary font-semibold text-on-primary shadow-2xs"
                        : "font-medium text-foreground/85 hover:bg-surface-tint hover:text-primary"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            {/* Right: Mobile Search Icon + Icon-only Cart | Desktop Clearable Search + Cart Pill */}
            <div className="flex items-center gap-2 sm:gap-2.5">
              {/* Mobile Search Toggle Icon */}
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setMobileSearchOpen((prev) => !prev);
                }}
                aria-expanded={mobileSearchOpen}
                aria-label="পণ্য খুঁজুন"
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-border bg-surface text-foreground transition-colors hover:border-primary/40 hover:text-primary md:hidden"
              >
                {mobileSearchOpen ? (
                  <X className="h-4.5 w-4.5" aria-hidden="true" />
                ) : (
                  <Search className="h-4.5 w-4.5" aria-hidden="true" />
                )}
              </button>

              {/* Desktop Inline Clearable Search Bar (exact h-10 alignment) */}
              <form
                onSubmit={handleSearchSubmit}
                role="search"
                className="relative hidden md:block"
              >
                <label htmlFor="header-search-input" className="sr-only">
                  কী খুঁজছেন?
                </label>
                <Search
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-foreground-muted"
                  aria-hidden="true"
                />
                <input
                  id="header-search-input"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="কী খুঁজছেন?..."
                  className="h-10 w-48 rounded-full border border-border/90 bg-surface pr-8 pl-9.5 text-sm text-foreground shadow-[0_1px_4px_rgba(24,44,34,0.03)] placeholder:text-foreground-muted/80 transition-all focus:w-60 focus:border-primary/50 focus:outline-none lg:w-52 lg:focus:w-64"
                />
                {searchQuery ? (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="সার্চ মুছুন"
                    className="absolute top-1/2 right-2.5 inline-flex h-5 w-5 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-foreground-muted transition-colors hover:bg-surface-muted hover:text-foreground"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                ) : null}
              </form>

              {/* Cart: Icon-only circular button on mobile, exact h-10 pill with count chip on sm+ */}
              <Link
                href="/cart"
                aria-label={`কার্ট (${toBengaliNumber(totalCount)}টি পণ্য)`}
                className="group relative inline-flex h-10 w-10 items-center justify-center rounded-full bg-primary text-on-primary shadow-[0_2px_8px_rgba(27,67,50,0.2)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-primary-hover active:scale-95 sm:w-auto sm:gap-2 sm:pr-2.5 sm:pl-4"
              >
                <ShoppingBag
                  className="h-4 w-4 transition-transform group-hover:scale-110"
                  aria-hidden="true"
                />
                <span className="hidden text-sm font-semibold whitespace-nowrap sm:inline">
                  কার্ট
                </span>
                <span className="hidden h-5.5 min-w-5.5 items-center justify-center rounded-full bg-white/18 px-1.5 text-xs font-bold text-white sm:inline-flex">
                  {toBengaliNumber(totalCount)}
                </span>
                {totalCount > 0 ? (
                  <span className="absolute -top-1 -right-1 inline-flex h-4.5 min-w-4.5 items-center justify-center rounded-full border border-[#FAF8F3] bg-[#D89B2B] px-1 text-[10px] font-bold text-white sm:hidden">
                    {toBengaliNumber(totalCount)}
                  </span>
                ) : null}
              </Link>
            </div>
          </div>
        </Container>

        {/* Expandable Mobile Search Bar directly under header */}
        {mobileSearchOpen ? (
          <div className="border-t border-border/70 bg-surface px-4 py-3 md:hidden">
            <form onSubmit={handleSearchSubmit} role="search">
              <label htmlFor="mobile-header-search-input" className="sr-only">
                কী খুঁজছেন?
              </label>
              <div className="relative">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-foreground-muted"
                  aria-hidden="true"
                />
                <input
                  id="mobile-header-search-input"
                  type="search"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="টব, মাটি, সার বা পণ্য খুঁজুন..."
                  className="h-10.5 w-full rounded-full border border-border bg-surface-tint pr-9 pl-10 text-sm text-foreground placeholder:text-foreground-muted focus:border-primary/50 focus:outline-none"
                />
                {searchQuery ? (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="সার্চ মুছুন"
                    className="absolute top-1/2 right-3 inline-flex h-6 w-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-foreground-muted hover:bg-surface-muted hover:text-foreground"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                ) : null}
              </div>
            </form>
          </div>
        ) : null}
      </header>

      {/* Smooth Left Slide-In Mobile Drawer (native app feel) */}
      <div
        className={`fixed inset-0 z-50 flex transition-opacity duration-300 ease-out lg:hidden ${
          mobileMenuOpen
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0"
        }`}
        role="presentation"
        aria-hidden={!mobileMenuOpen}
      >
        {/* Backdrop */}
        <div
          className="fixed inset-0 bg-foreground/45 backdrop-blur-[2px]"
          aria-hidden="true"
          onClick={() => setMobileMenuOpen(false)}
        />

        {/* Slide-in Panel from Left */}
        <aside
          id="mobile-nav-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="মোবাইল নেভিগেশন"
          className={`relative z-10 flex h-full w-72 max-w-[82vw] flex-col bg-surface shadow-2xl transition-transform duration-300 ease-out ${
            mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          {/* Drawer Header */}
          <div className="flex h-16 items-center justify-between border-b border-border bg-[#FAF8F3] px-4">
            <Link
              href="/"
              onClick={() => setMobileMenuOpen(false)}
              className="shrink-0"
            >
              <BrandLogo />
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="মেনু বন্ধ করুন"
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-foreground-muted transition-colors hover:bg-surface-muted hover:text-foreground"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Nav Links */}
          <nav aria-label="মোবাইল নেভিগেশন" className="flex-1 overflow-y-auto px-3 py-4">
            <ul className="flex flex-col gap-1">
              {SITE_CONFIG.navItems.map((item) => {
                if (item.href === "/#plant-check-banner") {
                  return (
                    <li key={item.href}>
                      <button
                        type="button"
                        onClick={(e) => {
                          setMobileMenuOpen(false);
                          openScanModal(e.currentTarget);
                        }}
                        className="block w-full cursor-pointer rounded-xl px-4 py-2.5 text-left text-[15px] font-semibold text-foreground transition-colors hover:bg-surface-muted"
                      >
                        {item.label}
                      </button>
                    </li>
                  );
                }
                const isActive =
                  item.href === "/"
                    ? pathname === "/"
                    : !item.href.includes("#") && pathname.startsWith(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`block rounded-xl px-4 py-2.5 text-[15px] font-semibold transition-colors ${
                        isActive
                          ? "bg-primary text-on-primary shadow-2xs"
                          : "text-foreground hover:bg-surface-muted"
                      }`}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
              <li>
                <Link
                  href="/categories"
                  onClick={() => setMobileMenuOpen(false)}
                  className={`block rounded-xl px-4 py-2.5 text-[15px] font-semibold transition-colors ${
                    pathname.startsWith("/categories")
                      ? "bg-primary text-on-primary shadow-2xs"
                      : "text-foreground hover:bg-surface-muted"
                  }`}
                >
                  ক্যাটাগরি
                </Link>
              </li>
              <li>
                <Link
                  href="/track-order"
                  onClick={() => setMobileMenuOpen(false)}
                  className={`block rounded-xl px-4 py-2.5 text-[15px] font-semibold transition-colors ${
                    pathname.startsWith("/track-order")
                      ? "bg-primary text-on-primary shadow-2xs"
                      : "text-foreground hover:bg-surface-muted"
                  }`}
                >
                  অর্ডার ট্র্যাক
                </Link>
              </li>
            </ul>
          </nav>

          {/* Subtle Drawer Footer */}
          <div className="border-t border-border bg-[#FAF8F3] p-4">
            <Link
              href="/support"
              onClick={() => setMobileMenuOpen(false)}
              className="block rounded-xl border border-border bg-surface px-4 py-2.5 text-center text-xs font-bold text-primary transition-colors hover:border-primary/40"
            >
              সাহায্য ও যোগাযোগ
            </Link>
          </div>
        </aside>
      </div>
    </>
  );
}
