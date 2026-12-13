import { Suspense } from "react";
import AdminPanelLoading from "@/app/admin/(panel)/loading";
import {
  ReturnsManagerClient,
  type ReturnRow,
  type SimpleOrderOption,
} from "@/features/admin/ReturnsManagerClient";
import { fetchAdminJson } from "@/lib/admin-server";

async function ReturnsLoader() {
  const data = await fetchAdminJson<{
    data: ReturnRow[];
    orders: SimpleOrderOption[];
  }>("returns");

  return (
    <ReturnsManagerClient
      initialReturns={data?.data ?? []}
      orderOptions={data?.orders ?? []}
    />
  );
}

export default function AdminReturnsPage() {
  return (
    <Suspense fallback={<AdminPanelLoading />}>
      <ReturnsLoader />
    </Suspense>
  );
}
