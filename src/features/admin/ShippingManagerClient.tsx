"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { formatBdtPrice } from "@/lib/format";

export interface ShippingMethodRow {
  id: number;
  code: string;
  name_bn: string;
  base_fee_bdt: number;
  free_shipping_min_bdt: number | null;
  estimated_days_text: string;
  is_active: boolean;
}

export interface CouponRow {
  id: number;
  code: string;
  type: "percent" | "fixed";
  value: number;
  min_order_bdt: number;
  used_count: number;
  is_active: boolean;
}

export function ShippingManagerClient({
  initialShipping,
  initialCoupons,
}: {
  initialShipping: ShippingMethodRow[];
  initialCoupons: CouponRow[];
}) {
  const [methods, setMethods] = useState<ShippingMethodRow[]>(initialShipping);
  const [coupons, setCoupons] = useState<CouponRow[]>(initialCoupons);
  const [notice, setNotice] = useState<string | null>(null);

  const [newCode, setNewCode] = useState("");
  const [newType, setNewType] = useState<"percent" | "fixed">("percent");
  const [newValue, setNewValue] = useState("10");
  const [newMinOrder, setNewMinOrder] = useState("200");

  function flash(msg: string) {
    setNotice(msg);
    window.setTimeout(() => setNotice(null), 3000);
  }

  async function handleSaveMethod(m: ShippingMethodRow) {
    const res = await fetch(`/api/admin/proxy/shipping/${m.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        base_fee_bdt: m.base_fee_bdt,
        free_shipping_min_bdt: m.free_shipping_min_bdt,
        estimated_days_text: m.estimated_days_text,
        is_active: m.is_active,
      }),
    });
    if (res.ok) {
      flash("Shipping method updated.");
    }
  }

  async function handleCreateCoupon(e: FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/proxy/coupons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code: newCode,
        type: newType,
        value: Number(newValue),
        min_order_bdt: Number(newMinOrder),
      }),
    });
    if (res.ok) {
      const json = await res.json();
      setCoupons((prev) => [json.data, ...prev]);
      setNewCode("");
      flash("Coupon created.");
    }
  }

  async function handleToggleCoupon(c: CouponRow) {
    const res = await fetch(`/api/admin/proxy/coupons/${c.id}/toggle`, {
      method: "PUT",
    });
    if (res.ok) {
      const json = await res.json();
      setCoupons((prev) => prev.map((x) => (x.id === c.id ? json.data : x)));
      flash("Coupon status updated.");
    }
  }

  return (
    <div className="space-y-8">
      {notice ? (
        <div className="rounded-xl border border-primary/30 bg-surface-muted px-4 py-3 text-sm font-semibold text-primary">
          {notice}
        </div>
      ) : null}

      {/* Shipping Methods */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-foreground">Shipping Methods</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {methods.map((m, idx) => (
            <div
              key={m.id}
              className="space-y-3 rounded-xl border border-border bg-surface p-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-foreground">{m.name_bn}</h3>
                <span className="text-xs text-foreground-muted">{m.code}</span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold">Base Fee (BDT)</label>
                  <input
                    type="number"
                    value={m.base_fee_bdt}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setMethods((prev) =>
                        prev.map((x, i) => (i === idx ? { ...x, base_fee_bdt: val } : x))
                      );
                    }}
                    className="h-9 w-full rounded-lg border border-border bg-background px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">
                    Free Shipping Min (BDT)
                  </label>
                  <input
                    type="number"
                    value={m.free_shipping_min_bdt ?? ""}
                    onChange={(e) => {
                      const val = e.target.value ? Number(e.target.value) : null;
                      setMethods((prev) =>
                        prev.map((x, i) =>
                          i === idx ? { ...x, free_shipping_min_bdt: val } : x
                        )
                      );
                    }}
                    className="h-9 w-full rounded-lg border border-border bg-background px-3 text-sm"
                  />
                </div>
              </div>
              <Button variant="primary" size="sm" onClick={() => void handleSaveMethod(m)}>
                Save Changes
              </Button>
            </div>
          ))}
        </div>
      </section>

      {/* Coupons */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-foreground">Discount Coupons</h2>

        <form
          onSubmit={handleCreateCoupon}
          className="grid grid-cols-1 gap-3 rounded-xl border border-border bg-surface p-4 sm:grid-cols-5"
        >
          <input
            required
            value={newCode}
            onChange={(e) => setNewCode(e.target.value)}
            placeholder="Code (e.g. GARDEN15)"
            className="h-10 rounded-lg border border-border bg-background px-3 text-sm"
          />
          <select
            value={newType}
            onChange={(e) => setNewType(e.target.value as "percent" | "fixed")}
            className="h-10 rounded-lg border border-border bg-background px-3 text-sm"
          >
            <option value="percent">Percent (%)</option>
            <option value="fixed">Fixed (BDT)</option>
          </select>
          <input
            required
            type="number"
            value={newValue}
            onChange={(e) => setNewValue(e.target.value)}
            placeholder="Value"
            className="h-10 rounded-lg border border-border bg-background px-3 text-sm"
          />
          <input
            type="number"
            value={newMinOrder}
            onChange={(e) => setNewMinOrder(e.target.value)}
            placeholder="Min Order (BDT)"
            className="h-10 rounded-lg border border-border bg-background px-3 text-sm"
          />
          <Button type="submit" variant="primary">
            Add Coupon
          </Button>
        </form>

        <div className="overflow-x-auto rounded-xl border border-border bg-surface">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-background text-xs text-foreground-muted">
              <tr>
                <th className="p-3.5">Code</th>
                <th className="p-3.5">Discount</th>
                <th className="p-3.5">Min Order</th>
                <th className="p-3.5">Used</th>
                <th className="p-3.5 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {coupons.map((c) => (
                <tr key={c.id}>
                  <td className="p-3.5 font-bold text-primary">{c.code}</td>
                  <td className="p-3.5">
                    {c.type === "percent" ? `${c.value}%` : formatBdtPrice(c.value)}
                  </td>
                  <td className="p-3.5">{formatBdtPrice(c.min_order_bdt)}</td>
                  <td className="p-3.5">{c.used_count}</td>
                  <td className="p-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => void handleToggleCoupon(c)}
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        c.is_active
                          ? "bg-surface-muted text-primary"
                          : "bg-danger/10 text-danger"
                      }`}
                    >
                      {c.is_active ? "Active" : "Inactive"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
