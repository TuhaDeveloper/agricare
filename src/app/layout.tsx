import type { Metadata } from "next";
import { Baloo_Da_2 } from "next/font/google";
import { JsonLd } from "@/components/seo/JsonLd";
import { CartProvider } from "@/features/cart/CartProvider";
import { HelpSectionAndChat } from "@/features/help/HelpSectionAndChat";
import { PhotoScanProvider } from "@/features/plant-check/PhotoScanProvider";
import { getStorefrontConfig } from "@/lib/api";
import {
  buildOrganizationSchema,
  buildWebSiteSchema,
  getSiteUrl,
} from "@/lib/seo";
import "./globals.css";

const balooDa2 = Baloo_Da_2({
  variable: "--font-baloo-da-2",
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "চাষঘর — গাছের সমস্যা বুঝুন ও বাগানের যত্ন নিন",
    template: "%s | চাষঘর",
  },
  description:
    "পাতার ছবি দিয়ে গাছের সম্ভাব্য সমস্যা, কারণ ও করণীয় জানুন। সাথে ছাদবাগান ও বারান্দার প্রয়োজনীয় পণ্য ও সহজ বাংলা কৃষি গাইড।",
  keywords: [
    "চাষঘর",
    "ChashGhor",
    "ছাদবাগান",
    "বাগান সামগ্রী বাংলাদেশ",
    "মাটির টব",
    "ভার্মিকম্পোস্ট",
    "জৈব সার",
    "গাছের রোগ নির্ণয়",
    "নিম অয়েল স্প্রে",
    "কৃষি গাইড",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "bn_BD",
    url: siteUrl,
    siteName: "চাষঘর",
    title: "চাষঘর — গাছের সমস্যা বুঝুন ও বাগানের যত্ন নিন",
    description:
      "পাতার ছবি দিয়ে গাছের সম্ভাব্য সমস্যা, কারণ ও করণীয় জানুন। সাথে খাঁটি বাগান পণ্য ও সহজ বাংলা কৃষি গাইড।",
    images: [
      {
        url: "/images/hero-rooftop-garden-v2.jpg",
        width: 1200,
        height: 675,
        alt: "চাষঘর — বাংলাদেশের ছাদবাগানের বিশ্বস্ত অনলাইন শপ",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "চাষঘর — গাছের সমস্যা বুঝুন ও বাগানের যত্ন নিন",
    description:
      "পাতার ছবি দিয়ে গাছের সম্ভাব্য সমস্যা ও করণীয় জানুন এবং অর্ডার করুন খাঁটি বাগান পণ্য।",
    images: ["/images/hero-rooftop-garden-v2.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48" },
      { url: "/favicon-48x48.png", type: "image/png", sizes: "48x48" },
      { url: "/favicon-192x192.png", type: "image/png", sizes: "192x192" },
    ],
    shortcut: "/favicon.ico",
    apple: "/favicon-192x192.png",
  },
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const storefront = await getStorefrontConfig();

  return (
    <html lang="bn" className={`${balooDa2.variable} h-full`}>
      <body className="flex min-h-full flex-col bg-background text-foreground">
        <JsonLd data={buildOrganizationSchema(storefront.settings)} />
        <JsonLd data={buildWebSiteSchema()} />
        <CartProvider>
          <PhotoScanProvider>
            {children}
            <HelpSectionAndChat />
          </PhotoScanProvider>
        </CartProvider>
      </body>
    </html>
  );
}
