import { Suspense } from "react";
import AdminPanelLoading from "@/app/admin/(panel)/loading";
import {
  StockManagerClient,
  type StockMovementRow,
  type StockProduct,
} from "@/features/admin/StockManagerClient";
import { fetchAdminJson } from "@/lib/admin-server";

async function StockLoader() {
  const data = await fetchAdminJson<{
    products: StockProduct[];
    movements: StockMovementRow[];
  }>("stock");

  return (
    <StockManagerClient
      initialProducts={data?.products ?? []}
      initialMovements={data?.movements ?? []}
    />
  );
}

export default function AdminStockPage() {
  return (
    <Suspense fallback={<AdminPanelLoading />}>
      <StockLoader />
    </Suspense>
  );
}
