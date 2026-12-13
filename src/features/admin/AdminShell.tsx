"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowLeftRight,
  BookOpen,
  Boxes,
  Camera,
  ExternalLink,
  FolderTree,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Newspaper,
  Package,
  Settings,
  ShoppingCart,
  Sprout,
  Truck,
  X,
} from "lucide-react";
import { useState, type ReactNode } from "react";

interface NavGroup {
  title: string;
  items: Array<{
    label: string;
    href: string;
    icon: typeof LayoutDashboard;
  }>;
}

const ADMIN_NAV_GROUPS: NavGroup[] = [
  {
    title: "Main",
    items: [{ label: "Dashboard", href: "/admin", icon: LayoutDashboard }],
  },
  {
    title: "Catalog & Inventory",
    items: [
      { label: "Categories", href: "/admin/categories", icon: FolderTree },
      { label: "Products", href: "/admin/products", icon: Package },
      { label: "Stock & Batches", href: "/admin/stock", icon: Boxes },
    ],
  },
  {
    title: "Sales & Operations",
    items: [
      { label: "Sales & Orders", href: "/admin/sales", icon: ShoppingCart },
      { label: "Returns & Exchanges", href: "/admin/returns", icon: ArrowLeftRight },
      { label: "Shipping & Coupons", href: "/admin/shipping", icon: Truck },
    ],
  },
  {
    title: "Content & AI",
    items: [
      { label: "Banners & CMS", href: "/admin/banners", icon: ImageIcon },
      { label: "Product Reviews", href: "/admin/reviews", icon: MessageSquare },
      { label: "Guides & Blog", href: "/admin/guides", icon: BookOpen },
      { label: "AI & Agri Updates", href: "/admin/updates", icon: Newspaper },
      { label: "Plant Scans & Leads", href: "/admin/scans", icon: Camera },
    ],
  },
  {
    title: "System",
    items: [{ label: "Settings", href: "/admin/settings", icon: Settings }],
  },
];

const ROUTE_TITLES: Record<string, { title: string; subtitle: string }> = {
  "/admin": {
    title: "Dashboard Overview",
    subtitle: "Daily sales, orders, stock alerts, returns, and AI scan activity",
  },
  "/admin/categories": {
    title: "Categories Management",
    subtitle: "Create, edit, sort, and deactivate storefront product categories",
  },
  "/admin/products": {
    title: "Products Management",
    subtitle: "Create, edit, price, and sync catalog items with the live storefront",
  },
  "/admin/stock": {
    title: "Stock & Batch Ledger",
    subtitle: "Restock entries, batch codes, expiry tracking, and stock audit trail",
  },
  "/admin/sales": {
    title: "Sales & Orders",
    subtitle: "Manage COD orders, courier tracking, and delivery status updates",
  },
  "/admin/returns": {
    title: "Returns & Exchanges",
    subtitle: "Process customer returns, exchanges, and approved inventory restocks",
  },
  "/admin/shipping": {
    title: "Shipping & Coupons",
    subtitle: "Control delivery fees, free-shipping thresholds, and promo codes",
  },
  "/admin/banners": {
    title: "Banners, Testimonials & FAQs",
    subtitle: "Edit homepage hero, promo banners, customer reviews, and FAQs",
  },
  "/admin/reviews": {
    title: "Product Reviews Moderation",
    subtitle: "Approve or hide customer product reviews",
  },
  "/admin/guides": {
    title: "Guides & Blog",
    subtitle: "Write articles and review or publish AI-generated guide drafts",
  },
  "/admin/updates": {
    title: "AI & Agri Updates",
    subtitle: "Manage FAO, CGIAR, DAE, and BAMIS daily digest entries",
  },
  "/admin/scans": {
    title: "Plant Scans & Leads",
    subtitle: "Review AI leaf scan results, support leads, and unmet product demand",
  },
  "/admin/settings": {
    title: "Store Settings",
    subtitle: "Configure helpline, COD rules, and daily digest schedule",
  },
};

/**
 * Persistent Admin Panel Shell with English left sidebar (desktop) and mobile drawer.
 */
export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const meta = ROUTE_TITLES[pathname] ?? {
    title: "Admin Panel",
    subtitle: "KrishiSheva Operations",
  };

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
  }

  const sidebarContent = (
    <div className="flex h-full flex-col bg-surface">
      <div className="flex h-16 items-center justify-between border-b border-border px-4">
        <Link href="/admin" className="flex items-center gap-2.5">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-on-primary">
            <Sprout className="h-4.5 w-4.5" aria-hidden="true" />
          </span>
          <span className="text-base font-bold tracking-tight text-foreground">
            KrishiSheva
          </span>
        </Link>
        <span className="rounded-full bg-surface-muted px-2 py-0.5 text-[11px] font-bold text-primary">
          Admin
        </span>
      </div>

      <nav aria-label="Admin Navigation" className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
        {ADMIN_NAV_GROUPS.map((group) => (
          <div key={group.title} className="space-y-1">
            <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-foreground-muted">
              {group.title}
            </p>
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active =
                  item.href === "/admin"
                    ? pathname === "/admin"
                    : pathname.startsWith(item.href);

                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setSidebarOpen(false)}
                      className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                        active
                          ? "bg-primary text-on-primary shadow-2xs"
                          : "text-foreground hover:bg-surface-muted hover:text-primary"
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="space-y-1.5 border-t border-border p-3">
        <Link
          href="/"
          target="_blank"
          className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs font-medium text-foreground-muted hover:bg-surface-muted hover:text-foreground"
        >
          <span>View Live Store</span>
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-danger hover:bg-danger/10"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-background">
      {/* Persistent Desktop Left Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-border lg:sticky lg:top-0 lg:block lg:h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {sidebarOpen ? (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSidebarOpen(false);
          }}
        >
          <div className="fixed inset-0 bg-foreground/45" aria-hidden="true" />
          <aside className="relative z-10 h-full w-68 max-w-[82vw] border-r border-border bg-surface shadow-xl">
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close menu"
              className="absolute top-4 right-3 inline-flex h-8 w-8 items-center justify-center rounded-lg text-foreground-muted hover:bg-surface-muted lg:hidden"
            >
              <X className="h-5 w-5" />
            </button>
            {sidebarContent}
          </aside>
        </div>
      ) : null}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-border bg-surface/95 px-4 backdrop-blur-xs sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin menu"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border text-foreground hover:bg-surface-muted lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate text-lg font-bold text-foreground sm:text-xl">
                {meta.title}
              </h1>
              <p className="hidden truncate text-xs text-foreground-muted sm:block">
                {meta.subtitle}
              </p>
            </div>
          </div>

          <Link
            href="/"
            target="_blank"
            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-border bg-background px-3 text-xs font-medium text-foreground hover:bg-surface-muted"
          >
            <span className="hidden sm:inline">Live Store</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </header>

        <main className="flex-1 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
