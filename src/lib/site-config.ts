export interface NavItem {
  label: string;
  href: string;
}

export const SITE_CONFIG = {
  brandName: "কৃষিসেবা",
  brandTagline: "সবুজ জীবন, সুস্থ সমাজ",
  copyright: "© ২০২৬ কৃষিসেবা। সর্বস্বত্ব সংরক্ষিত।",
  navItems: [
    { label: "হোম", href: "/" },
    { label: "দোকান", href: "/shop" },
    { label: "ক্যাটাগরি", href: "/categories" },
    { label: "কৃষি গাইড", href: "/guides" },
    { label: "AI ও কৃষি", href: "/updates" },
  ] satisfies NavItem[],
  footerShopLinks: [
    { label: "টব ও প্ল্যান্টার", href: "/shop?category=pots" },
    { label: "মাটি ও মিক্স", href: "/shop?category=soil" },
    { label: "বাগানের টুল", href: "/shop?category=tools" },
    { label: "যত্নের কীট", href: "/shop?category=care-kits" },
  ] satisfies NavItem[],
  footerGuideLinks: [
    { label: "রোগবালাই", href: "/guides" },
    { label: "AI ও কৃষি", href: "/updates" },
    { label: "ডেলিভারি ও রিটার্ন", href: "/support#delivery" },
    { label: "গোপনীয়তা নীতি", href: "/privacy" },
  ] satisfies NavItem[],
} as const;
