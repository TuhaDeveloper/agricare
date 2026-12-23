export interface NavItem {
  label: string;
  href: string;
}

export const SITE_CONFIG = {
  brandName: "চাষঘর",
  brandTagline: "আপনার শখের বাগানের যত্নে, সবকিছু এক জায়গায়।",
  copyright: "© ২০২৬ চাষঘর। সর্বস্বত্ব সংরক্ষিত।",
  contact: {
    email: "jahid2005tuha@gmail.com",
    phoneRaw: "+8801986934584",
    phoneDisplay: "০১৯৮৬-৯৩৪৫৮৪",
    phoneIntl: "+880 1986-934584",
    locationBn: "মহাখালী, ঢাকা",
    locationEn: "Mohakhali, Dhaka",
  },
  navItems: [
    { label: "হোম", href: "/" },
    { label: "শপ", href: "/shop" },
    { label: "রোগ নির্ণয়", href: "/#plant-check-banner" },
    { label: "গাইড", href: "/guides" },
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
