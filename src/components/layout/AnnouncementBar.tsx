import Link from "next/link";
import { Truck } from "lucide-react";
import { Container } from "@/components/ui/Container";

interface AnnouncementBarProps {
  text?: string;
}

/**
 * Subtle top announcement bar driven by site_settings.announcement_text when available.
 */
export function AnnouncementBar({ text }: AnnouncementBarProps) {
  const announcement =
    text?.trim() || "ঢাকায় ২৪–৪৮ ঘণ্টায় ক্যাশ অন ডেলিভারি (COD) · ৭ দিনের সহজ রিটার্ন";

  return (
    <div className="border-b border-on-primary/15 bg-primary text-on-primary">
      <Container>
        <div className="flex min-h-8 flex-wrap items-center justify-center gap-x-4 gap-y-1 py-1 text-center text-[11px] font-medium sm:justify-between sm:text-xs">
          <p className="flex items-center gap-1.5">
            <Truck className="h-3.5 w-3.5 shrink-0 text-on-primary/90" aria-hidden="true" />
            <span>{announcement}</span>
          </p>
          <Link
            href="/shop"
            className="hidden font-semibold underline-offset-4 hover:underline sm:inline"
          >
            বাগানের পণ্য দেখুন →
          </Link>
        </div>
      </Container>
    </div>
  );
}
