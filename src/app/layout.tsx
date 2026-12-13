import type { Metadata } from "next";
import { Baloo_Da_2 } from "next/font/google";
import { CartProvider } from "@/features/cart/CartProvider";
import { HelpSectionAndChat } from "@/features/help/HelpSectionAndChat";
import { PhotoScanProvider } from "@/features/plant-check/PhotoScanProvider";
import "./globals.css";

const balooDa2 = Baloo_Da_2({
  variable: "--font-baloo-da-2",
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "কৃষিসেবা — গাছের সমস্যা বুঝুন ও বাগানের যত্ন নিন",
    template: "%s | কৃষিসেবা",
  },
  description:
    "পাতার ছবি দিয়ে গাছের সম্ভাব্য সমস্যা, কারণ ও করণীয় জানুন। সাথে বাগানের প্রয়োজনীয় পণ্য ও সহজ কৃষি গাইড।",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="bn" className={`${balooDa2.variable} h-full`}>
      <body className="min-h-full flex flex-col bg-background text-foreground">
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
