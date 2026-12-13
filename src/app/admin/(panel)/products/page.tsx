import { Suspense } from "react";
import AdminPanelLoading from "@/app/admin/(panel)/loading";
import {
  ProductsManagerClient,
  type AdminCategory,
  type AdminProduct,
} from "@/features/admin/ProductsManagerClient";
import { fetchAdminJson } from "@/lib/admin-server";

async function ProductsLoader() {
  const data = await fetchAdminJson<{
    products: AdminProduct[];
    categories: AdminCategory[];
  }>("products");

  return (
    <ProductsManagerClient
      initialProducts={data?.products ?? []}
      categories={data?.categories ?? []}
    />
  );
}

export default function AdminProductsPage() {
  return (
    <Suspense fallback={<AdminPanelLoading />}>
      <ProductsLoader />
    </Suspense>
  );
}
