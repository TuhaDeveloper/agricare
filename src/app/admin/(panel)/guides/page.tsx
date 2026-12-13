import { Suspense } from "react";
import AdminPanelLoading from "@/app/admin/(panel)/loading";
import {
  GuidesManagerClient,
  type AdminGuideRow,
} from "@/features/admin/GuidesManagerClient";
import { fetchAdminJson } from "@/lib/admin-server";

async function GuidesLoader() {
  const data = await fetchAdminJson<{ data: AdminGuideRow[] }>("guides");
  return <GuidesManagerClient initialGuides={data?.data ?? []} />;
}

export default function AdminGuidesPage() {
  return (
    <Suspense fallback={<AdminPanelLoading />}>
      <GuidesLoader />
    </Suspense>
  );
}
