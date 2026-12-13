import { Suspense } from "react";
import AdminPanelLoading from "@/app/admin/(panel)/loading";
import {
  SettingsManagerClient,
  type AdminSettingRow,
} from "@/features/admin/SettingsManagerClient";
import { fetchAdminJson } from "@/lib/admin-server";

async function SettingsLoader() {
  const data = await fetchAdminJson<{ data: AdminSettingRow[] }>("settings");
  return <SettingsManagerClient initialSettings={data?.data ?? []} />;
}

export default function AdminSettingsPage() {
  return (
    <Suspense fallback={<AdminPanelLoading />}>
      <SettingsLoader />
    </Suspense>
  );
}
