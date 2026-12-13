import { Suspense } from "react";
import AdminPanelLoading from "@/app/admin/(panel)/loading";
import {
  ReviewsManagerClient,
  type AdminReviewRow,
} from "@/features/admin/ReviewsManagerClient";
import { fetchAdminJson } from "@/lib/admin-server";

async function ReviewsLoader() {
  const data = await fetchAdminJson<{ data: AdminReviewRow[] }>("reviews");
  return <ReviewsManagerClient initialReviews={data?.data ?? []} />;
}

export default function AdminReviewsPage() {
  return (
    <Suspense fallback={<AdminPanelLoading />}>
      <ReviewsLoader />
    </Suspense>
  );
}
