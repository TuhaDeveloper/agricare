import { Suspense } from "react";
import AdminPanelLoading from "@/app/admin/(panel)/loading";
import {
  SalesManagerClient,
  type AdminOrderRow,
} from "@/features/admin/SalesManagerClient";
import { fetchAdminJson } from "@/lib/admin-server";

async function SalesLoader() {
  const data = await fetchAdminJson<{ data: AdminOrderRow[] }>("orders");
  return <SalesManagerClient initialOrders={data?.data ?? []} />;
}

export default function AdminSalesPage() {
  return (
    <Suspense fallback={<AdminPanelLoading />}>
      <SalesLoader />
    </Suspense>
  );
}
