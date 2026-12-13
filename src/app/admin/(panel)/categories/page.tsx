import { Suspense } from "react";
import AdminPanelLoading from "@/app/admin/(panel)/loading";
import {
  CategoriesManagerClient,
  type AdminCategoryRow,
} from "@/features/admin/CategoriesManagerClient";
import { fetchAdminJson } from "@/lib/admin-server";

async function CategoriesLoader() {
  const data = await fetchAdminJson<{ data: AdminCategoryRow[] }>("categories");
  return <CategoriesManagerClient initialCategories={data?.data ?? []} />;
}

export default function AdminCategoriesPage() {
  return (
    <Suspense fallback={<AdminPanelLoading />}>
      <CategoriesLoader />
    </Suspense>
  );
}
