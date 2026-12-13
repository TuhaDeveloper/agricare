import { Suspense } from "react";
import AdminPanelLoading from "@/app/admin/(panel)/loading";
import {
  BannersManagerClient,
  type AdminBannerRow,
  type AdminFaqRow,
  type AdminTestimonialRow,
} from "@/features/admin/BannersManagerClient";
import { fetchAdminJson } from "@/lib/admin-server";

async function BannersLoader() {
  const data = await fetchAdminJson<{
    banners: AdminBannerRow[];
    testimonials: AdminTestimonialRow[];
    faqs: AdminFaqRow[];
  }>("cms");

  return (
    <BannersManagerClient
      initialBanners={data?.banners ?? []}
      initialTestimonials={data?.testimonials ?? []}
      initialFaqs={data?.faqs ?? []}
    />
  );
}

export default function AdminBannersPage() {
  return (
    <Suspense fallback={<AdminPanelLoading />}>
      <BannersLoader />
    </Suspense>
  );
}
