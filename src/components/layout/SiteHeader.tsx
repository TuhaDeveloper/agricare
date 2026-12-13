"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Camera, MapPin, Menu, Search, ShoppingBag, X } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { Container } from "@/components/ui/Container";
import { useCart } from "@/features/cart/CartProvider";
import { usePhotoScan } from "@/features/plant-check/PhotoScanProvider";
import { toBengaliNumber } from "@/lib/format";
import { SITE_CONFIG } from "@/lib/site-config";

const CITIES = ["ঢাকা", "চট্টগ্রাম", "রাজশাহী", "খুলনা", "সিলেট", "রংপুর"] as const;

/**
 * Glassmorphic floating-feel header with pill navigation and tactile hover states.
 */
export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { totalCount } = useCart();
  const { openScanModal } = usePhotoScan();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCity, setSelectedCity] = useState("");
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
        setSearchOpen(false);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  function handleSearchSubmit(event: FormEvent) {
    event.preventDefault();
    const trimmed = searchQuery.trim();
    setMobileMenuOpen(false);
    setSearchOpen(false);
    router.push(trimmed ? `/guides?q=${encodeURIComponent(trimmed)}` : "/guides");
  }

  return (
    <header className="sticky top-0 z-30 border-b border-border/70 glass-header transition-all">
      <Container>
        <div className="flex h-16 items-center justify-between gap-3">
          {/* Left: Mobile menu + Brand */}
          <div className="flex items-center gap-2">
            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={mobileMenuOpen ? "মেনু বন্ধ করুন" : "মেনু খুলুন"}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full text-foreground transition-colors hover:bg-surface-muted lg:hidden"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>

            <Link href="/" className="shrink-0 rounded-lg py-1">
              <BrandLogo />
            </Link>
          </div>

          {/* Center: Pill Navigation */}
          <nav
            aria-label="মূল নেভিগেশন"
            className="hidden items-center gap-1 rounded-full border border-border/80 bg-surface/70 px-1.5 py-1 shadow-2xs lg:flex"
          >
            {SITE_CONFIG.navItems.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-full px-3.5 py-1.5 text-sm font-medium whitespace-nowrap transition-all duration-200 ${
                    isActive
                      ? "bg-primary text-on-primary shadow-xs"
                      : "text-foreground hover:bg-surface-muted hover:text-primary"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right: Expandable Search, City Pill, Cart Pill */}
          <div className="flex items-center gap-2">
            {searchOpen ? (
              <form
                onSubmit={handleSearchSubmit}
                role="search"
                className="hidden items-center md:flex"
              >
                <label htmlFor="header-search-input" className="sr-only">
                  গাছ বা সমস্যা খুঁজুন
                </label>
                <input
                  id="header-search-input"
                  type="search"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="গাছ বা সমস্যা খুঁজুন..."
                  className="h-9 w-48 rounded-full border border-border bg-surface px-4 text-xs text-foreground placeholder:text-foreground-muted focus:outline-none"
                />
              </form>
            ) : (
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                aria-label="খুঁজুন"
                className="hidden h-9 w-9 items-center justify-center rounded-full border border-border/80 bg-surface/80 text-foreground transition-all hover:border-primary/40 hover:bg-surface-muted md:inline-flex"
              >
                <Search className="h-4 w-4" aria-hidden="true" />
              </button>
            )}

            <div className="relative hidden sm:flex sm:items-center">
              <MapPin
                className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-primary"
                aria-hidden="true"
              />
              <label htmlFor="header-city-select" className="sr-only">
                শহর নির্বাচন
              </label>
              <select
                id="header-city-select"
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                className="h-9 rounded-full border border-border/80 bg-surface/80 pr-7 pl-8 text-xs font-medium text-foreground transition-colors hover:border-primary/40"
              >
                <option value="">শহর নির্বাচন</option>
                {CITIES.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={(e) => openScanModal(e.currentTarget)}
              aria-label="পাতার ছবি স্ক্যান করুন"
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-primary/30 bg-surface-muted px-3 text-xs font-semibold text-primary transition-all duration-200 hover:-translate-y-0.5 hover:border-primary hover:bg-primary hover:text-on-primary active:scale-95"
            >
              <Camera className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">পাতা স্ক্যান</span>
            </button>

            <Link
              href="/cart"
              aria-label={`কার্ট (${toBengaliNumber(totalCount)}টি পণ্য)`}
              className="group inline-flex h-9 items-center gap-2 rounded-full bg-primary px-3.5 text-xs font-semibold text-on-primary shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:bg-primary-hover active:scale-95 sm:text-sm"
            >
              <ShoppingBag className="h-4 w-4 transition-transform group-hover:scale-110" aria-hidden="true" />
              <span className="hidden sm:inline">কার্ট</span>
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-on-primary/20 px-1 text-xs font-bold">
                {toBengaliNumber(totalCount)}
              </span>
            </Link>
          </div>
        </div>

        {/* Mobile Drawer — solid surface + outside-click backdrop */}
        {mobileMenuOpen ? (
          <>
            <div
              className="fixed inset-0 top-16 z-20 bg-foreground/35 lg:hidden"
              aria-hidden="true"
              onClick={() => setMobileMenuOpen(false)}
            />
            <div
              id="mobile-nav-drawer"
              className="relative z-30 -mx-4 space-y-3 border-t border-border bg-surface px-4 py-4 shadow-lg sm:-mx-6 sm:px-6 lg:hidden"
            >
            <form onSubmit={handleSearchSubmit} role="search">
              <label htmlFor="mobile-search-input" className="sr-only">
                গাছ বা সমস্যা খুঁজুন
              </label>
              <div className="relative">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-foreground-muted"
                  aria-hidden="true"
                />
                <input
                  id="mobile-search-input"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="গাছ বা সমস্যা খুঁজুন..."
                  className="h-10 w-full rounded-full border border-border bg-background pr-4 pl-10 text-sm text-foreground placeholder:text-foreground-muted"
                />
              </div>
            </form>

            <div className="relative sm:hidden">
              <MapPin
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-primary"
                aria-hidden="true"
              />
              <label htmlFor="mobile-city-select" className="sr-only">
                শহর নির্বাচন
              </label>
              <select
                id="mobile-city-select"
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                className="h-10 w-full rounded-full border border-border bg-background pr-4 pl-10 text-sm font-medium text-foreground"
              >
                <option value="">শহর নির্বাচন করুন</option>
                {CITIES.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
            </div>

            <nav aria-label="মোবাইল নেভিগেশন">
              <ul className="flex flex-col gap-1">
                {SITE_CONFIG.navItems.map((item) => {
                  const isActive =
                    item.href === "/"
                      ? pathname === "/"
                      : pathname.startsWith(item.href);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className={`block rounded-xl px-3.5 py-2.5 text-base font-medium transition-colors ${
                          isActive
                            ? "bg-primary text-on-primary"
                            : "text-foreground hover:bg-surface-muted"
                        }`}
                      >
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
            </div>
          </>
        ) : null}
      </Container>
    </header>
  );
}
