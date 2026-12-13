import { Suspense } from "react";
import AdminPanelLoading from "@/app/admin/(panel)/loading";
import {
  DashboardOverviewClient,
  type DashboardPayload,
} from "@/features/admin/DashboardOverviewClient";
import { fetchAdminJson } from "@/lib/admin-server";

const EMPTY_DASHBOARD: DashboardPayload = {
  date: new Date().toISOString().slice(0, 10),
  metrics: {
    dailySalesBdt: 0,
    dailyOrdersCount: 0,
    dailyDeliveredCount: 0,
    dailyReturnsCount: 0,
    dailyScansCount: 0,
    totalOrders: 0,
    pendingOrders: 0,
    totalProducts: 0,
    lowStockProducts: 0,
    publishedGuides: 0,
    draftGuides: 0,
    openReturns: 0,
  },
  recentOrders: [],
  lowStockList: [],
  recentMovements: [],
};

async function DashboardLoader() {
  const data = await fetchAdminJson<DashboardPayload>("dashboard");
  return <DashboardOverviewClient initialData={data ?? EMPTY_DASHBOARD} />;
}

export default function AdminPage() {
  return (
    <Suspense fallback={<AdminPanelLoading />}>
      <DashboardLoader />
    </Suspense>
  );
}
