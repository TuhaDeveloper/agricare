import { Suspense } from "react";
import AdminPanelLoading from "@/app/admin/(panel)/loading";
import {
  ShippingManagerClient,
  type CouponRow,
  type ShippingMethodRow,
} from "@/features/admin/ShippingManagerClient";
import { fetchAdminJson } from "@/lib/admin-server";

async function ShippingLoader() {
  const data = await fetchAdminJson<{
    shippingMethods: ShippingMethodRow[];
    coupons: CouponRow[];
  }>("shipping");

  return (
    <ShippingManagerClient
      initialShipping={data?.shippingMethods ?? []}
      initialCoupons={data?.coupons ?? []}
    />
  );
}

export default function AdminShippingPage() {
  return (
    <Suspense fallback={<AdminPanelLoading />}>
      <ShippingLoader />
    </Suspense>
  );
}
