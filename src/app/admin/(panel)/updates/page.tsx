import { Suspense } from "react";
import AdminPanelLoading from "@/app/admin/(panel)/loading";
import {
  UpdatesManagerClient,
  type AdminUpdateRow,
} from "@/features/admin/UpdatesManagerClient";
import { fetchAdminJson } from "@/lib/admin-server";

async function UpdatesLoader() {
  const data = await fetchAdminJson<{ data: AdminUpdateRow[] }>("updates");
  return <UpdatesManagerClient initialUpdates={data?.data ?? []} />;
}

export default function AdminUpdatesPage() {
  return (
    <Suspense fallback={<AdminPanelLoading />}>
      <UpdatesLoader />
    </Suspense>
  );
}
